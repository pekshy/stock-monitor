import React from 'react'
import { TradeRecord } from '../types'
import { Pencil, Trash2, TrendingUp, TrendingDown, ArrowDownRight } from 'lucide-react'

interface TradeRecordItemProps {
  record: TradeRecord
  onEdit: (record: TradeRecord) => void
  onDelete: (id: number) => void
  onSell?: (record: TradeRecord) => void
  currentPrice?: number
  allRecords?: TradeRecord[]
}

export const TradeRecordItem: React.FC<TradeRecordItemProps> = ({
  record,
  onEdit,
  onDelete,
  onSell,
  currentPrice,
  allRecords = []
}) => {
  const isBuy = record.direction === 'buy'
  const isOpen = record.status === 'open'

  const amount = Number(record.amount) || 0

  // 与这笔买入关联的卖出记录（支持多笔部分卖出）。只认 linked_id，
  // 不再按日期兜底猜测——多笔部分卖出时按日期找「未被链接的 sell」会认错对象
  const pairedSells = isBuy
    ? allRecords.filter(r => r.direction === 'sell' && r.linked_id === record.id)
    : []
  const soldAmount = pairedSells.reduce((s, r) => s + (Number(r.amount) || 0), 0)
  const remaining = Math.max(0, amount - soldAmount)
  const soldPct = amount > 0 ? Math.min(100, (soldAmount / amount) * 100) : 0
  // 卖出记录的 amount 是成本口径（份额 × 买入价），回款要用成交价另算，
  // 否则卡片上的「已卖 ¥X」会比券商里的成交金额大，看着像记错账
  const buyUnit = record.buy_price && record.buy_price > 0 ? record.buy_price : 0
  const soldQty = buyUnit > 0 ? soldAmount / buyUnit : 0
  const soldProceeds = buyUnit > 0
    ? pairedSells.reduce((s, r) => s + ((Number(r.amount) || 0) / buyUnit) * (r.buy_price || 0), 0)
    : soldAmount
  const linkedBuy = !isBuy && record.linked_id
    ? allRecords.find(r => r.id === record.linked_id)
    : undefined
  const sellProceeds = !isBuy
    ? (linkedBuy?.buy_price && linkedBuy.buy_price > 0
        ? (amount / linkedBuy.buy_price) * (record.buy_price || 0)
        : amount)
    : 0
  // 累计卖出覆盖全部买入金额才算清仓，否则仍是部分持仓
  const isPaid = isBuy && soldAmount > 0 && soldAmount >= amount - 0.005
  const isPartial = isBuy && soldAmount > 0 && !isPaid
  const effectiveIsOpen = isOpen && !isPaid

  // 卖出均价（按金额加权）与最近一次卖出
  const avgSellPrice = soldAmount > 0
    ? pairedSells.reduce((s, r) => s + (r.buy_price || 0) * (Number(r.amount) || 0), 0) / soldAmount
    : 0
  const lastSell = pairedSells.length > 0
    ? [...pairedSells].sort((a, b) => b.trade_date.localeCompare(a.trade_date))[0]
    : undefined

  // 已实现损益：每笔卖出金额 / 买入价 = 该笔卖出份额
  const realizedPL = isBuy && record.buy_price && record.buy_price > 0 && soldAmount > 0
    ? pairedSells.reduce((s, r) => {
        if (!r.buy_price) return s
        const shares = (Number(r.amount) || 0) / record.buy_price!
        return s + shares * (r.buy_price - record.buy_price!)
      }, 0)
    : 0

  // 计算收益率
  const getReturnDisplay = () => {
    // 卖出的记录：如果有 buy_price（卖出时的价格），计算总收益
    if (!isBuy && record.buy_price) {
      // 尝试找到对应的买入记录来获取买入价格
      let buyPriceForCalc: number | null = null

      if (record.linked_id) {
        const linkedBuy = allRecords.find(r => r.id === record.linked_id)
        if (linkedBuy?.buy_price) {
          buyPriceForCalc = linkedBuy.buy_price
        }
      }

      // 如果没有 linked_id，直接用 record.buy_price 作为卖出价，找到对应的买入价
      if (!buyPriceForCalc && isOpen === false) {
        // 对于已卖出的记录，buy_price 是卖出价，需要找到买入价
        // 简单策略：找同一标的的更早的买入记录
        const symbolBuys = allRecords
          .filter(r => r.symbol === record.symbol && r.direction === 'buy' && r.trade_date < record.trade_date)
          .sort((a, b) => b.trade_date.localeCompare(a.trade_date))
        if (symbolBuys.length > 0 && symbolBuys[0].buy_price) {
          buyPriceForCalc = symbolBuys[0].buy_price
        }
      }

      if (buyPriceForCalc) {
        const returnPct = ((record.buy_price! - buyPriceForCalc) / buyPriceForCalc) * 100
        const isPositive = returnPct >= 0
        return {
          label: '总收益',
          value: `${isPositive ? '+' : ''}${returnPct.toFixed(2)}%`,
          isPositive,
          className: isPositive ? 'text-red-600' : 'text-green-600'
        }
      }
    }

    // 买入记录 + 已全部卖出：按加权卖出均价展示总收益
    if (isBuy && isPaid && record.buy_price && avgSellPrice > 0) {
      const returnPct = ((avgSellPrice - record.buy_price) / record.buy_price) * 100
      const isPositive = returnPct >= 0
      return {
        label: '总收益',
        value: `${isPositive ? '+' : ''}${returnPct.toFixed(2)}%`,
        isPositive,
        className: isPositive ? 'text-red-600' : 'text-green-600'
      }
    }

    // 买入记录（含部分卖出）：未卖完的部分按现价算当前收益率
    if (isBuy && record.buy_price && currentPrice && currentPrice > 0) {
      const returnPct = ((currentPrice - record.buy_price) / record.buy_price) * 100
      const isPositive = returnPct >= 0
      return {
        label: '当前收益',
        value: `${isPositive ? '+' : ''}${returnPct.toFixed(2)}%`,
        isPositive,
        className: isPositive ? 'text-red-600' : 'text-green-600'
      }
    }

    return null
  }

  const returnInfo = getReturnDisplay()

  return (
    <div className="flex items-start gap-2 md:gap-3 p-2.5 md:p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <div className={`flex-shrink-0 w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center ${
        isBuy ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
      }`}>
        {isBuy ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded ${isBuy ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
            {isBuy ? '买入' : '卖出'}
          </span>
          <span className="text-sm font-semibold text-gray-900">{record.name || record.symbol}</span>
          <span className="text-xs text-gray-500">{record.symbol}</span>
          <span className="text-xs text-gray-400">{record.trade_date}</span>
          {isBuy && isPaid && (
            <span className="text-xs bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded">已清仓</span>
          )}
          {isBuy && effectiveIsOpen && (
            <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">
              {isPartial ? `持仓中 · 已卖 ${soldPct.toFixed(0)}%` : '持仓中'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-x-3 gap-y-0.5 mt-1 text-sm flex-wrap">
          <span className="text-gray-700 whitespace-nowrap">
            {isBuy && !isPaid ? '持仓' : isBuy ? '总额' : '回款'}：<span className="font-semibold">¥{(isBuy && !isPaid ? remaining : isBuy ? amount : sellProceeds).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            {isBuy && soldAmount > 0 && !isPaid && (
              <span className="text-gray-400 text-xs whitespace-nowrap"> / 买入 ¥{amount.toLocaleString()}</span>
            )}
          </span>
          {record.buy_price && (
            <span className="text-gray-600 text-xs whitespace-nowrap">
              {isBuy ? `成本 ¥${record.buy_price.toFixed(3)}` : `卖出价 ¥${record.buy_price.toFixed(3)}`}
            </span>
          )}
          {isBuy && soldAmount > 0 && avgSellPrice > 0 && (
            <span className="text-gray-600 text-xs whitespace-nowrap">
              卖出均价 ¥{avgSellPrice.toFixed(3)}{lastSell ? ` · ${lastSell.trade_date}` : ''}
            </span>
          )}
          {record.stop_loss_pct && (
            <span className="text-green-600 text-xs">止损：-{record.stop_loss_pct}%</span>
          )}
          {record.take_profit_pct && (
            <span className="text-red-600 text-xs">止盈：+{record.take_profit_pct}%</span>
          )}
        </div>

        {returnInfo && (
          <div className={`flex items-center gap-1 mt-1 text-sm font-semibold ${returnInfo.className}`}>
            <span>{returnInfo.label}：</span>
            <span>{returnInfo.value}</span>
          </div>
        )}

        {isPartial && (
          <div className="mt-1 text-xs text-gray-500 flex flex-wrap items-center gap-x-1.5">
            <span className="whitespace-nowrap">已卖 {soldQty.toLocaleString(undefined, { maximumFractionDigits: 0 })} 份 · 回款 ¥{soldProceeds.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            <span className="whitespace-nowrap">
              已实现
              <span className={`ml-1 font-semibold ${realizedPL >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {realizedPL >= 0 ? '+' : ''}¥{realizedPL.toFixed(2)}
              </span>
            </span>
          </div>
        )}

        {record.notes && (
          <p className="text-xs text-gray-500 mt-1">{record.notes}</p>
        )}
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        {isBuy && effectiveIsOpen && onSell && (
          <button
            onClick={() => onSell(record)}
            className="flex items-center gap-1 px-2 py-1.5 text-sm font-semibold text-white hover:text-green-600 bg-green-500 hover:bg-green-50 border border-green-200 rounded whitespace-nowrap transition-colors"
            title="卖出"
          >
            <ArrowDownRight className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">卖出</span>
          </button>
        )}
        <button
          onClick={() => onEdit(record)}
          className="p-1.5 text-gray-500 hover:text-blue-600 bg-white hover:bg-blue-50 border border-gray-200 rounded transition-colors"
          title="编辑"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => onDelete(record.id)}
          className="p-1.5 text-gray-500 hover:text-red-600 bg-white hover:bg-red-50 border border-gray-200 rounded transition-colors"
          title="删除"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
