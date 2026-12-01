import React, { useState, useEffect, useMemo, useRef, Component } from 'react'
import { X } from 'lucide-react'
import { TradeRecord, EtfDailyData } from '../types'

interface SellConfirmModalProps {
  isOpen: boolean
  record: TradeRecord | null
  currentPrice?: number
  dailyData?: EtfDailyData[]
  priceMap?: Map<string, number>  // date string → close price
  /** 剩余可卖金额（买入金额 - 已卖出金额）；未传时按全额可卖处理 */
  availableAmount?: number
  /** 已卖出金额，用于显示进度 */
  soldAmount?: number
  onConfirm: (sellPrice: number, sellDate: string, sellAmount: number) => void | Promise<void>
  onClose: () => void
}

// ErrorBoundary 防止组件崩溃导致白板
class SellModalErrorBoundary extends Component<
  { children: React.ReactNode; onClose: () => void },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('SellConfirmModal 渲染错误:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-sm p-6 text-center max-h-[92vh] overflow-y-auto">
            <p className="text-red-600 mb-2">弹窗加载出错</p>
            <p className="text-sm text-gray-500 mb-4">{this.state.error?.message || '未知错误'}</p>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); this.props.onClose() }}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              关闭
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export const SellConfirmModal: React.FC<SellConfirmModalProps> = ({
  isOpen,
  record,
  currentPrice,
  dailyData = [],
  priceMap,
  availableAmount,
  soldAmount,
  onConfirm,
  onClose
}) => {
  if (!isOpen || !record) return null

  return (
    <SellModalErrorBoundary onClose={onClose}>
      <SellConfirmModalContent
        record={record}
        currentPrice={currentPrice}
        dailyData={dailyData}
        priceMap={priceMap}
        availableAmount={availableAmount}
        soldAmount={soldAmount}
        onConfirm={onConfirm}
        onClose={onClose}
      />
    </SellModalErrorBoundary>
  )
}

const round4 = (v: number) => Math.round(v * 10000) / 10000

const SellConfirmModalContent: React.FC<{
  record: TradeRecord
  currentPrice?: number
  dailyData: EtfDailyData[]
  priceMap?: Map<string, number>
  availableAmount?: number
  soldAmount?: number
  onConfirm: (sellPrice: number, sellDate: string, sellAmount: number) => void | Promise<void>
  onClose: () => void
}> = ({ record, currentPrice, dailyData, priceMap, availableAmount, soldAmount, onConfirm, onClose }) => {
  const today = new Date().toISOString().split('T')[0]
  const [sellDate, setSellDate] = useState(today)
  const [sellPrice, setSellPrice] = useState('')
  // 提交锁：卖出是「读旧余额 → 插新记录」的非原子流程，
  // 按钮若不置灰，连点几次就会按同一份旧余额各插一条，累计卖出超出持仓，
  // 剩余额被算成负数后整笔直接显示「已清仓」。
  const [submitting, setSubmitting] = useState(false)
  // 同一帧内的两次点击读到的是同一份 state，必须用 ref 才能真正拦住第二次
  const submittingRef = useRef(false)

  const buyPrice = record.buy_price || 0
  const amount = record.amount || 0
  const sold = soldAmount ?? 0
  // 可卖成本额优先用外部传入（含历史部分卖出），否则按买入金额全额
  const maxAmount = Math.max(0, availableAmount ?? (amount - sold))
  // 份额由金额 ÷ 买入单价折算：总份额 / 已卖份额 / 可卖份额
  const totalQty = buyPrice > 0 ? round4(amount / buyPrice) : 0
  const soldQty = buyPrice > 0 ? round4(sold / buyPrice) : 0
  const maxQty = buyPrice > 0 ? round4(maxAmount / buyPrice) : 0
  const qtyEditable = buyPrice > 0 && maxQty > 0
  const [sellQty, setSellQty] = useState(() => (qtyEditable ? String(maxQty) : ''))

  // 当弹窗打开时，重置日期和价格
  useEffect(() => {
    setSellDate(today)
    setSellPrice('')
  }, [today])

  // 切换记录（或可卖额度变化）时重置卖出份额
  useEffect(() => {
    setSellQty(qtyEditable ? String(maxQty) : '')
  }, [record.id, maxQty, qtyEditable])

  // 当选择日期变化时，自动填充该日期的收盘价（优先从 dailyData，其次从 priceMap）
  useEffect(() => {
    if (!sellDate) return
    try {
      const dayData = dailyData?.find(d => d?.trade_date === sellDate)
      if (dayData?.close) {
        setSellPrice(dayData.close.toFixed(3))
      } else if (priceMap && typeof priceMap.get === 'function') {
        const close = priceMap.get(sellDate)
        if (close != null) {
          setSellPrice(close.toFixed(3))
        }
      }
    } catch (err) {
      console.error('自动填充收盘价失败:', err)
    }
  }, [sellDate, dailyData, priceMap])

  const priceToUse = sellPrice ? parseFloat(sellPrice) : (currentPrice || buyPrice || 0)
  const profitLossPct = buyPrice > 0 ? ((priceToUse - buyPrice) / buyPrice) * 100 : 0
  const isProfit = profitLossPct >= 0

  const qtyNum = parseFloat(sellQty) || 0
  const qtyOver = qtyNum > maxQty + 0.001
  const qtyValid = qtyNum > 0 && !qtyOver && qtyEditable
  const sellRatio = maxQty > 0 ? (qtyNum / maxQty) * 100 : 0
  // 本次成本（记账口径）与回款（现金口径）分开算
  const costAmount = qtyNum * buyPrice
  const proceeds = qtyNum * priceToUse
  const profitAmount = qtyNum * (priceToUse - buyPrice)
  const isFullClose = maxQty > 0 && qtyNum >= maxQty - 0.001
  const fmtQty = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 2 })

  const setQtyRatio = (r: number) => {
    if (!qtyEditable) return
    const v = r >= 1 ? maxQty : round4(maxQty * r)
    setSellQty(String(v))
  }

  const handleConfirm = async () => {
    if (submittingRef.current) return
    if (!sellPrice.trim() || !sellDate.trim() || !qtyValid) return
    submittingRef.current = true
    setSubmitting(true)
    try {
      // 全额卖出直接记剩余成本额，避免 qty × 单价 与 remaining 留下分位残差；
      // 部分卖出按「份额 × 买入单价」折算成本额入库，下游仍走金额口径
      await onConfirm(parseFloat(sellPrice), sellDate, isFullClose ? maxAmount : costAmount)
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const safeDailyData = Array.isArray(dailyData) ? dailyData : []

  // 获取可用的交易日期（从历史数据中，或从 priceMap）
  const availableDates = useMemo(() => {
    try {
      const dates = new Set<string>()
      safeDailyData.filter(d => d && d.close != null && d.trade_date).forEach(d => dates.add(d.trade_date))
      if (priceMap && typeof priceMap.forEach === 'function') {
        priceMap.forEach((_v, k) => {
          if (k) dates.add(k)
        })
      }
      return Array.from(dates).sort((a, b) => b.localeCompare(a))
    } catch (err) {
      console.error('计算可用日期失败:', err)
      return []
    }
  }, [safeDailyData, priceMap])

  // 判断是否有该日期的收盘价
  const hasCloseForDate = () => {
    try {
      const fromDaily = safeDailyData.find(d => d.trade_date === sellDate)?.close
      if (fromDaily != null) return true
      if (priceMap && typeof priceMap.get === 'function' && priceMap.get(sellDate) != null) return true
      return false
    } catch {
      return false
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-sm max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">确认卖出</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* 标的信息 */}
          <div className="text-center">
            <div className="text-xl font-bold text-gray-900">{record.name || record.symbol}</div>
            <div className="text-sm text-gray-500">{record.symbol}</div>
          </div>

          {/* 买入信息 */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-gray-500 text-xs">买入日期</div>
              <div className="font-medium">{record.trade_date}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-gray-500 text-xs">可卖份额</div>
              <div className="font-medium text-green-600">
                {qtyEditable ? `${fmtQty(maxQty)} 份` : '—'}
              </div>
              {qtyEditable && (
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {soldQty > 0 ? `已卖 ${fmtQty(soldQty)} / 共 ${fmtQty(totalQty)} 份` : `共 ${fmtQty(totalQty)} 份`}
                </div>
              )}
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-gray-500 text-xs">买入单价</div>
              <div className="font-medium">¥{buyPrice.toFixed(3)}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-gray-500 text-xs">当前价格</div>
              <div className="font-medium">¥{(currentPrice || 0).toFixed(3)}</div>
            </div>
          </div>

          {/* 卖出日期选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">卖出日期</label>
            <input
              type="date"
              value={sellDate}
              onChange={e => setSellDate(e.target.value)}
              max={today}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            {availableDates.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {availableDates.slice(0, 5).map(date => (
                  <button
                    key={date}
                    type="button"
                    onClick={() => setSellDate(date)}
                    className={`text-xs px-2 py-1 rounded ${
                      date === sellDate
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {date.slice(5)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 卖出价格输入 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">卖出价格（元）</label>
            <input
              type="number"
              value={sellPrice}
              onChange={e => setSellPrice(e.target.value)}
              placeholder={currentPrice ? currentPrice.toFixed(3) : buyPrice.toFixed(3)}
              step="0.001"
              min="0"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            {!hasCloseForDate() && (
              <p className="text-xs text-orange-500 mt-1">该日期无收盘价，请手工输入</p>
            )}
          </div>

          {/* 卖出份额输入 */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">卖出份额（份）</label>
              <span className="text-xs text-gray-400">占持仓 {sellRatio.toFixed(0)}%</span>
            </div>
            <input
              type="number"
              value={sellQty}
              onChange={e => setSellQty(e.target.value)}
              step="1"
              min="0"
              max={maxQty}
              disabled={!qtyEditable}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 disabled:bg-gray-50 disabled:text-gray-400 ${
                qtyOver
                  ? 'border-red-300 focus:ring-red-400'
                  : 'border-gray-200 focus:ring-green-400'
              }`}
            />
            <div className="mt-2 grid grid-cols-4 gap-1">
              {[
                { label: '1/4', r: 0.25 },
                { label: '1/2', r: 0.5 },
                { label: '3/4', r: 0.75 },
                { label: '全部', r: 1 }
              ].map(({ label, r }) => {
                const active = r >= 1
                  ? isFullClose
                  : Math.abs(qtyNum / (maxQty || 1) - r) < 0.005
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setQtyRatio(r)}
                    disabled={!qtyEditable}
                    className={`text-xs py-1.5 rounded transition-colors ${
                      active ? 'bg-green-100 text-green-700 font-medium' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    } disabled:opacity-40`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            {qtyOver && (
              <p className="text-xs text-red-500 mt-1">
                超出可卖份额，最多 {fmtQty(maxQty)} 份
              </p>
            )}
            {!qtyEditable && (
              <p className="text-xs text-orange-500 mt-1">该记录缺少买入单价，无法按份额卖出</p>
            )}
          </div>

          {/* 预估收益 */}
          {sellPrice && buyPrice > 0 && qtyValid && (
            <div className={`text-center py-3 rounded-lg ${isProfit ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
              <div className="text-sm">本次预估收益</div>
              <div className="text-2xl font-bold">
                {isProfit ? '+' : ''}{profitLossPct.toFixed(2)}%
              </div>
              <div className="text-xs mt-0.5">
                {profitAmount >= 0 ? '+' : ''}¥{profitAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                {' · '}回款 ¥{proceeds.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-gray-400 mt-1">
                {fmtQty(qtyNum)} 份 × ¥{priceToUse.toFixed(3)} · 成本 ¥{costAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 p-4 border-t border-gray-100">
          <button
            onClick={onClose}
            disabled={submitting}
            className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting || !sellPrice.trim() || !sellDate.trim() || !qtyValid}
            className="flex-1 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 transition-colors"
          >
            {submitting ? '提交中…' : isFullClose ? '全部卖出' : '部分卖出'}
          </button>
        </div>
      </div>
    </div>
  )
}
