import React, { useMemo, memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Target, ChevronDown, ChevronUp, Search, TrendingUp, Star } from 'lucide-react'
import { useEtfContext } from '../context/EtfContext'
import { usePersistentState } from '../hooks/usePersistentState'
import type { EtfWithData } from '../types'
import { formatPercent, getChangeColor, resolveTechDirection, formatTechDirection, type TechDirection } from '../utils/formatters'

const EtfListOnly: React.FC = memo(() => {
  const navigate = useNavigate()
  const {
    etfs,
    priceByDateMap,
    momentumSignals,
    loading,
    error,
    refresh,
    toggleFocus
  } = useEtfContext()

  /** 趋势信号（字符串字段）转方向，如 BUY / SELL / WATCH */
  const trendDirection = (v: string | null | undefined): TechDirection => {
    const t = (v ?? '').toUpperCase()
    if (t.includes('BUY') || t.includes('买')) return 'buy'
    if (t.includes('SELL') || t.includes('卖')) return 'sell'
    return 'neutral'
  }

  /**
   * 关注列表排序优先级：
   * 「趋势信号」或「技术指标建议」任一为买入 → 1（最前），任一为卖出 → 2，其余 → 3。
   * 两者冲突时买入优先（避免漏掉一个买点提示）。
   */
  const getActionPriority = (etf: EtfWithData): number => {
    const dirs = [resolveTechDirection(etf.latest_signal), trendDirection(etf.latest_trend_signal)]
    if (dirs.includes('buy')) return 1
    if (dirs.includes('sell')) return 2
    return 3
  }

  const [showAll, setShowAll] = usePersistentState('etf_filter_showAll', false)
  const [searchText, setSearchText] = usePersistentState('etf_filter_searchText', '')
  const [focusFilter, setFocusFilter] = usePersistentState<'all' | 'focused'>('etf_filter_focusFilter', 'all')
  const [signalFilter, setSignalFilter] = usePersistentState<'all' | 'sell' | 'buy' | 'watch'>('etf_filter_signalFilter', 'all')
  const [categoryFilter, setCategoryFilter] = usePersistentState<string>('etf_filter_categoryFilter', 'all')

  const categories = useMemo(() => {
    const cats = [...new Set(etfs.map(e => e.strategy_type).filter((c): c is string => c !== null && c !== undefined))].sort()
    return ['all', ...cats]
  }, [etfs])

  const { sellEtfs, buyEtfs, watchEtfs } = useMemo(() => {
    const sorted = [...etfs].sort((a, b) => {
      const priorityA = getActionPriority(a)
      const priorityB = getActionPriority(b)
      return priorityA - priorityB
    })
    return {
      sellEtfs: sorted.filter(e => getActionPriority(e) === 2),
      buyEtfs: sorted.filter(e => getActionPriority(e) === 1),
      watchEtfs: sorted.filter(e => getActionPriority(e) === 3)
    }
  }, [etfs])

  const filteredSellEtfs = useMemo(() => {
    if (signalFilter !== 'all' && signalFilter !== 'sell') return []
    let list = sellEtfs
    if (focusFilter === 'focused') {
      list = list.filter(e => e.is_focused)
    }
    if (categoryFilter !== 'all') {
      list = list.filter(e => e.strategy_type === categoryFilter)
    }
    if (!searchText.trim()) return list
    const kw = searchText.toLowerCase()
    return list.filter(e =>
      (e.name && e.name.toLowerCase().includes(kw)) ||
      (e.symbol && e.symbol.toLowerCase().includes(kw))
    )
  }, [sellEtfs, searchText, focusFilter, signalFilter, categoryFilter])

  const filteredBuyEtfs = useMemo(() => {
    if (signalFilter !== 'all' && signalFilter !== 'buy') return []
    let list = buyEtfs
    if (focusFilter === 'focused') {
      list = list.filter(e => e.is_focused)
    }
    if (categoryFilter !== 'all') {
      list = list.filter(e => e.strategy_type === categoryFilter)
    }
    if (!searchText.trim()) return list
    const kw = searchText.toLowerCase()
    return list.filter(e =>
      (e.name && e.name.toLowerCase().includes(kw)) ||
      (e.symbol && e.symbol.toLowerCase().includes(kw))
    )
  }, [buyEtfs, searchText, focusFilter, signalFilter, categoryFilter])

  const filteredWatchEtfs = useMemo(() => {
    if (signalFilter !== 'all' && signalFilter !== 'watch') return []
    let list = watchEtfs
    if (focusFilter === 'focused') {
      list = list.filter(e => e.is_focused)
    }
    if (categoryFilter !== 'all') {
      list = list.filter(e => e.strategy_type === categoryFilter)
    }
    if (!searchText.trim()) return list
    const kw = searchText.toLowerCase()
    return list.filter(e =>
      (e.name && e.name.toLowerCase().includes(kw)) ||
      (e.symbol && e.symbol.toLowerCase().includes(kw))
    )
  }, [watchEtfs, searchText, focusFilter, signalFilter, categoryFilter])

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
  }

  const getActionColor = (sig: any): string => {
    const dir: TechDirection = resolveTechDirection(sig)
    if (dir === 'buy') return 'bg-red-100 text-red-600'
    if (dir === 'sell') return 'bg-green-100 text-green-600'
    return 'bg-blue-100 text-blue-600'
  }

  const momentumData = useMemo(() => {
    if (!momentumSignals || momentumSignals.length === 0) return null
    const latestDate = momentumSignals[0]?.trade_date
    const latestSignals = momentumSignals.filter(s => s.trade_date === latestDate)
    const selectedSignals = latestSignals.filter(s => s.selected === true)
    const sorted = [...selectedSignals].sort((a, b) => (a.rank || 999) - (b.rank || 999))
    return {
      date: latestDate,
      signals: sorted,
      totalSelected: selectedSignals.length
    }
  }, [momentumSignals])

  const momentumBySymbol = useMemo(() => {
    const map = new Map<string, { final_score: number | null; rank: number | null; prev_score: number | null }>()
    if (!momentumSignals || momentumSignals.length === 0) return map
    // 取最近 5 个唯一交易日（倒序），作为 prev 对比基期
    const uniqueDates = Array.from(new Set(momentumSignals.map(s => s.trade_date))).sort((a, b) => (a < b ? 1 : -1))
    const latestDate = uniqueDates[0]
    const compareDate = uniqueDates[Math.min(4, uniqueDates.length - 1)] || null
    momentumSignals
      .filter(s => s.trade_date === latestDate)
      .forEach(s => {
        const prev = compareDate ? momentumSignals.find(p => p.symbol === s.symbol && p.trade_date === compareDate) : undefined
        map.set(s.symbol, { final_score: s.final_score, rank: s.rank, prev_score: prev?.final_score ?? null })
      })
    return map
  }, [momentumSignals])

  /**
   * 近 30 个交易日最低收盘价。
   * 数据来自 context 的 priceByDateMap（symbol → date → close），窗口是近 60 个自然日，
   * 约 40 个交易日，足够覆盖 30 个交易日；不足 30 天时按实际天数计算，不补零不插值。
   * 每天只在 priceByDateMap 变化时重算一次，不在 render 里逐行排序。
   */
  const low30Map = useMemo(() => {
    const m = new Map<string, { low: number; days: number; date: string }>()
    priceByDateMap.forEach((history, symbol) => {
      if (!history || history.size === 0) return
      const dates = Array.from(history.keys()).sort()
      const recent = dates.slice(-30)
      let low = Infinity
      let lowDate = ''
      for (const d of recent) {
        const v = history.get(d)
        if (v != null && Number.isFinite(v) && v > 0 && v < low) {
          low = v
          lowDate = d
        }
      }
      if (low !== Infinity) m.set(symbol, { low, days: recent.length, date: lowDate })
    })
    return m
  }, [priceByDateMap])

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-gray-500 text-lg">加载中...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <div className="text-red-500 text-lg">错误: {error}</div>
        <button
          onClick={refresh}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-800 transition-colors"
        >
          重试
        </button>
      </div>
    )
  }

  // 移动端卡片与桌面表格共用同一份列表，避免两套筛选逻辑出现分歧
  const displayEtfs = signalFilter !== 'all' || showAll
    ? [...filteredBuyEtfs, ...filteredSellEtfs, ...filteredWatchEtfs]
    : [...filteredBuyEtfs, ...filteredSellEtfs]

  /**
   * 最新价下方的一行小字：近 30 个交易日最低收盘价 + 当前收盘价相对该低点的增幅。
   * 低点取自窗口内含当日的最小收盘，所以增幅恒 ≥ 0；当天即最低点时为 +0.0%。
   */
  const low30Line = (symbol: string, className: string, close?: number | null) => {
    const v = low30Map.get(symbol)
    if (!v) return null
    const gain = close != null && v.low > 0 ? ((close - v.low) / v.low) * 100 : null
    return (
      <div
        className={`${className} tnum leading-none whitespace-nowrap flex items-baseline justify-end gap-1`}
        title={`近 ${v.days} 个交易日最低收盘 ${v.low.toFixed(3)}（${v.date}）${
          gain != null ? `，当前收盘较该低点 +${gain.toFixed(2)}%` : ''
        }`}
      >
        <span>{v.low.toFixed(3)}</span>
        {gain != null && (
          <span className={`font-semibold ${getChangeColor(gain)}`}>
            {gain >= 0 ? '+' : ''}{gain.toFixed(1)}%
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 动量评分策略选出的ETF */}
      {/*
        动量评分策略：10 列评分表在 390px 下无法成立，移动端整体隐藏（< md）。
        评分信息在移动端通过「关注ETF」卡片上的动量评分体现。
      */}
      {momentumData && momentumData.signals.length > 0 && (
        <div className="hidden md:block bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              动量评分策略
              <span className="text-sm font-normal text-gray-500">
                （{momentumData.date} · 共{momentumData.totalSelected}只入选）
              </span>
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">排名</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">ETF名称</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">类别</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">最终评分</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">回归评分</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">多周期评分</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">风险调整评分</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">技术评分</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">目标权重</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">风险提示</th>
                </tr>
              </thead>
              <tbody>
                {momentumData.signals.map((signal) => {
                  const etf = etfs.find(e => e.symbol === signal.symbol)
                  return (
                    <tr
                      key={signal.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/etf/${signal.symbol}`)}
                    >
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                          signal.rank === 1 ? 'bg-yellow-100 text-yellow-700' :
                          signal.rank === 2 ? 'bg-gray-100 text-gray-600' :
                          signal.rank === 3 ? 'bg-orange-100 text-orange-600' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {signal.rank}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-gray-900">{etf?.name || signal.symbol}</div>
                        <div className="text-sm text-gray-500">{signal.symbol}</div>
                      </td>
                      <td className="text-right py-4 px-4 text-gray-600">
                        {signal.category || '--'}
                      </td>
                      <td className={`text-right py-4 px-4 font-semibold ${
                        signal.final_score != null && signal.final_score >= 0 ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {signal.final_score != null ? signal.final_score.toFixed(3) : '--'}
                      </td>
                      <td className="text-right py-4 px-4 text-gray-600">
                        {signal.regression_score != null ? signal.regression_score.toFixed(3) : '--'}
                      </td>
                      <td className="text-right py-4 px-4 text-gray-600">
                        {signal.multi_period_score != null ? signal.multi_period_score.toFixed(3) : '--'}
                      </td>
                      <td className="text-right py-4 px-4 text-gray-600">
                        {signal.risk_adjusted_score != null ? signal.risk_adjusted_score.toFixed(3) : '--'}
                      </td>
                      <td className="text-right py-4 px-4 text-gray-600">
                        {signal.technical_score != null ? signal.technical_score.toFixed(3) : '--'}
                      </td>
                      <td className="text-right py-4 px-4 font-medium text-gray-700">
                        {signal.target_weight != null ? `${(signal.target_weight * 100).toFixed(1)}%` : '--'}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {signal.risk_level && signal.risk_level !== '' && (
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              signal.risk_level === 'HIGH' ? 'bg-red-100 text-red-700' :
                              signal.risk_level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                              signal.risk_level === 'LOW' ? 'bg-green-100 text-green-700' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {signal.risk_level}
                            </span>
                          )}
                          {signal.risk_description && signal.risk_description !== '' && (
                            <span className="text-xs text-gray-500">{signal.risk_description}</span>
                          )}
                        </div>
                        {signal.risk_r_squared != null && signal.risk_r_squared && (
                          <div className="text-xs text-gray-400 mt-1">
                            R²={signal.r_squared?.toFixed(4)}
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ETF列表 */}
      <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 flex-wrap">
            <Target className="h-5 w-5 text-green-500" />
            关注ETF列表
            <span className="text-sm font-normal text-gray-500">
              （{[[filteredBuyEtfs.length, '买入'], [filteredSellEtfs.length, '卖出'], [filteredWatchEtfs.length, '观望']].filter(([n]) => Number(n) > 0).map(([n, label]) => `${n}${label}`).join('、')}{searchText.trim() && ` · 共${filteredBuyEtfs.length + filteredSellEtfs.length + filteredWatchEtfs.length}条`}）
            </span>
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden shrink-0">
              <button
                onClick={() => setSignalFilter('all')}
                className={`px-3 py-1.5 text-sm transition-colors ${
                  signalFilter === 'all'
                    ? 'bg-gray-700 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                全部
              </button>
              <button
                onClick={() => setSignalFilter('sell')}
                className={`px-3 py-1.5 text-sm transition-colors border-l border-gray-200 ${
                  signalFilter === 'sell'
                    ? 'bg-green-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                减仓
              </button>
              <button
                onClick={() => setSignalFilter('buy')}
                className={`px-3 py-1.5 text-sm transition-colors border-l border-gray-200 ${
                  signalFilter === 'buy'
                    ? 'bg-red-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                加仓
              </button>
              <button
                onClick={() => setSignalFilter('watch')}
                className={`px-3 py-1.5 text-sm transition-colors border-l border-gray-200 ${
                  signalFilter === 'watch'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                观望
              </button>
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent cursor-pointer"
            >
              <option value="all">全部大类</option>
              {categories.filter(c => c !== 'all').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button
              onClick={() => setFocusFilter(focusFilter === 'all' ? 'focused' : 'all')}
              className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-sm transition-colors ${
                focusFilter === 'focused'
                  ? 'bg-yellow-50 border-yellow-300 text-yellow-700'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${focusFilter === 'focused' ? 'fill-current' : ''}`} />
              重点跟踪
            </button>
            <div className="relative flex-1 md:flex-none min-w-[130px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                placeholder="搜索名称或代码"
                className="pl-9 pr-3 py-1.5 w-full md:w-48 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              />
            </div>
          </div>
        </div>
        {etfs.length > 0 ? (
          <>
            {/* ===== 移动端：卡片列表（< md）。11 列表格在 390px 下必然溢出 ===== */}
            <div className="md:hidden space-y-2">
              {displayEtfs.map((etf) => {
                const d = etf.latest_daily
                const mom = momentumBySymbol.get(etf.symbol)
                const dir = etf.latest_signal ? resolveTechDirection(etf.latest_signal) : null
                return (
                  <div
                    key={etf.symbol}
                    onClick={() => navigate(`/etf/${etf.symbol}`)}
                    className="rounded-xl border border-gray-200 p-3 active:bg-gray-50"
                  >
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="font-semibold text-gray-900 text-[15px] truncate">
                            {etf.name || etf.symbol}
                          </span>
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleFocus(etf.symbol) }}
                            className={`shrink-0 p-1 -my-1 ${
                              etf.is_focused ? 'text-yellow-500' : 'text-gray-300'
                            }`}
                            aria-label={etf.is_focused ? '取消重点跟踪' : '设为重点跟踪'}
                          >
                            <Star className={`h-3.5 w-3.5 ${etf.is_focused ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                        <div className="mt-0.5 text-[11px] text-gray-500 truncate">
                          {etf.symbol}
                          {etf.tracking_index_name && ` · ${etf.tracking_index_name}`}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[17px] font-semibold text-gray-900 tnum leading-tight">
                          {d?.close != null ? d.close.toFixed(3) : '--'}
                        </div>
                        <div className={`mt-0.5 text-[12px] font-semibold tnum ${getChangeColor(d?.change_pct)}`}>
                          {formatPercent(d?.change_pct)}
                        </div>
                        {low30Line(etf.symbol, 'mt-1 text-[10px] text-gray-400', d?.close)}
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-3 gap-1">
                      <div>
                        <div className="text-[10px] text-gray-400 leading-none">5日涨跌</div>
                        <div className={`mt-1 text-[12px] font-medium tnum leading-none ${getChangeColor(d?.change_5d)}`}>
                          {formatPercent(d?.change_5d)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-400 leading-none">价格分位</div>
                        <div className="mt-1 text-[12px] font-medium text-gray-700 tnum leading-none">
                          {d?.close_percentile_6m != null ? `${(d.close_percentile_6m * 100).toFixed(1)}%` : '--'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-400 leading-none">量能分位</div>
                        <div className="mt-1 text-[12px] font-medium text-gray-700 tnum leading-none">
                          {d?.volume_percentile_6m != null ? `${(d.volume_percentile_6m * 100).toFixed(1)}%` : '--'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center gap-1.5 flex-wrap">
                      {etf.latest_trend_signal && (
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          etf.latest_trend_signal.toUpperCase() === 'BUY' ? 'bg-red-100 text-red-600' :
                          etf.latest_trend_signal.toUpperCase() === 'SELL' ? 'bg-green-100 text-green-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {etf.latest_trend_signal.toUpperCase() === 'BUY' ? '买入' :
                           etf.latest_trend_signal.toUpperCase() === 'SELL' ? '卖出' : '观望'}
                        </span>
                      )}
                      {dir && (
                        <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold ${getActionColor(etf.latest_signal)}`}>
                          <Target className="h-2.5 w-2.5" />
                          {formatTechDirection(dir)}
                        </span>
                      )}
                      <span className="ml-auto text-[11px] text-gray-500">
                        动量{' '}
                        {mom?.final_score != null ? (
                          <b className={`font-semibold tnum ${mom.final_score >= 0 ? 'text-red-600' : 'text-gray-700'}`}>
                            {mom.final_score.toFixed(2)}
                          </b>
                        ) : '--'}
                        {mom?.final_score != null && mom.prev_score != null && Math.abs(mom.final_score - mom.prev_score) >= 0.001 && (
                          <b className={`ml-1 font-medium tnum ${mom.final_score - mom.prev_score > 0 ? 'text-red-500' : 'text-green-500'}`}>
                            {mom.final_score - mom.prev_score > 0 ? '+' : ''}{(mom.final_score - mom.prev_score).toFixed(2)}
                          </b>
                        )}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* ===== 桌面端：11 列表格（≥ md） ===== */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">ETF名称</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap min-w-[80px]">最新价</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">涨跌</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">5日涨跌</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">价格分位</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">量能分位</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">PE</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">PB</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">趋势信号</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700 whitespace-nowrap min-w-[95px]">技术指标建议</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">动量模型评分</th>
                </tr>
              </thead>
              <tbody>
                {(signalFilter !== 'all' || showAll
                  ? [...filteredBuyEtfs, ...filteredSellEtfs, ...filteredWatchEtfs]
                  : [...filteredBuyEtfs, ...filteredSellEtfs]).map((etf) => (
                  <tr
                    key={etf.symbol}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/etf/${etf.symbol}`)}
                  >
                    <td className="py-4 px-4">
                      <div className="font-semibold text-gray-900 flex items-center gap-1">
                        {etf.name || etf.symbol}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleFocus(etf.symbol)
                          }}
                          className={`p-0.5 rounded transition-colors ${
                            etf.is_focused
                              ? 'text-yellow-500 hover:text-yellow-600'
                              : 'text-gray-300 hover:text-yellow-400'
                          }`}
                          title={etf.is_focused ? '取消重点跟踪' : '设为重点跟踪'}
                        >
                          <Star className={`h-3.5 w-3.5 ${etf.is_focused ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <div className="text-sm text-gray-500">
                        {etf.symbol}
                        {etf.tracking_index_name && ` · ${etf.tracking_index_name}`}
                        {etf.strategy_type && ` [${etf.strategy_type}]`}
                        {etf.latest_daily?.trade_date && ` · ${formatDate(etf.latest_daily.trade_date)}`}
                      </div>
                    </td>
                    <td className="text-right py-4 px-4 text-gray-900">
                      <div className="tnum">
                        {etf.latest_daily?.close !== null && etf.latest_daily?.close !== undefined
                          ? etf.latest_daily.close.toFixed(3)
                          : '--'}
                      </div>
                      {low30Line(etf.symbol, 'mt-0.5 text-[11px] text-gray-400', etf.latest_daily?.close)}
                    </td>
                    <td className={`text-right py-4 px-4 font-semibold ${getChangeColor(etf.latest_daily?.change_pct)}`}>
                      {formatPercent(etf.latest_daily?.change_pct)}
                    </td>
                    <td className={`text-right py-4 px-4 font-semibold ${getChangeColor(etf.latest_daily?.change_5d)}`}>
                      {formatPercent(etf.latest_daily?.change_5d)}
                    </td>
                    <td className="text-right py-4 px-4 text-gray-700">
                      {etf.latest_daily?.close_percentile_6m !== null && etf.latest_daily?.close_percentile_6m !== undefined
                        ? (etf.latest_daily.close_percentile_6m * 100).toFixed(1) + '%'
                        : '--'}
                    </td>
                    <td className="text-right py-4 px-4 text-gray-700">
                      {etf.latest_daily?.volume_percentile_6m !== null && etf.latest_daily?.volume_percentile_6m !== undefined
                        ? (etf.latest_daily.volume_percentile_6m * 100).toFixed(1) + '%'
                        : '--'}
                    </td>
                    <td className="text-right py-4 px-4">
                      <div className="text-gray-700">
                        {etf.latest_index_valuation?.pe !== null && etf.latest_index_valuation?.pe !== undefined
                          ? etf.latest_index_valuation.pe.toFixed(2)
                          : '--'}
                      </div>
                      {(etf.latest_index_valuation?.pe_percent !== null && etf.latest_index_valuation?.pe_percent !== undefined) && (
                        <div className={`text-xs mt-0.5 ${
                          etf.latest_index_valuation.pe_percent <= 30 ? 'text-green-600' :
                          etf.latest_index_valuation.pe_percent >= 70 ? 'text-red-600' :
                          'text-gray-500'
                        }`}>
                          {etf.latest_index_valuation.pe_percent.toFixed(1)}%
                        </div>
                      )}
                    </td>
                    <td className="text-right py-4 px-4">
                      <div className="text-gray-700">
                        {etf.latest_index_valuation?.pb !== null && etf.latest_index_valuation?.pb !== undefined
                          ? etf.latest_index_valuation.pb.toFixed(2)
                          : '--'}
                      </div>
                      {(etf.latest_index_valuation?.pb_percent !== null && etf.latest_index_valuation?.pb_percent !== undefined) && (
                        <div className={`text-xs mt-0.5 ${
                          etf.latest_index_valuation.pb_percent <= 30 ? 'text-green-600' :
                          etf.latest_index_valuation.pb_percent >= 70 ? 'text-red-600' :
                          'text-gray-500'
                        }`}>
                          {etf.latest_index_valuation.pb_percent.toFixed(1)}%
                        </div>
                      )}
                    </td>
                    <td className="text-center py-4 px-4">
                      {etf.latest_trend_signal ? (
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold ${
                          etf.latest_trend_signal.toUpperCase() === 'BUY' ? 'bg-red-100 text-red-600' :
                          etf.latest_trend_signal.toUpperCase() === 'SELL' ? 'bg-green-100 text-green-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {etf.latest_trend_signal.toUpperCase() === 'BUY' ? '买入' :
                           etf.latest_trend_signal.toUpperCase() === 'SELL' ? '卖出' :
                           '观望'}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">--</span>
                      )}
                    </td>
                    <td className="text-center py-4 px-4">
                      {etf.latest_signal ? (() => {
                        const dir: TechDirection = resolveTechDirection(etf.latest_signal)
                        const display = formatTechDirection(dir)
                        return (
                          <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold ${getActionColor(etf.latest_signal)}`}>
                            <Target className="h-3 w-3" />
                            {display}
                          </div>
                        )
                      })() : (
                        <span className="text-gray-400 text-sm">--</span>
                      )}
                    </td>
                    <td className="text-right py-4 px-4">
                      {momentumBySymbol.has(etf.symbol) ? (
                        <div className="flex flex-col items-end">
                          <span className="font-semibold text-gray-900">
                            {momentumBySymbol.get(etf.symbol)!.final_score != null
                              ? momentumBySymbol.get(etf.symbol)!.final_score!.toFixed(2)
                              : '--'}
                          </span>
                          {(() => {
                            const data = momentumBySymbol.get(etf.symbol)!
                            if (data.final_score != null && data.prev_score != null) {
                              const change = data.final_score - data.prev_score
                              if (Math.abs(change) < 0.001) return null
                              return (
                                <span className={`text-xs ${change > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                  {change > 0 ? '+' : ''}{change.toFixed(2)}
                                </span>
                              )
                            }
                            return null
                          })()}
                          {momentumBySymbol.get(etf.symbol)!.rank != null && (
                            <span className="text-xs text-gray-500">
                              #{momentumBySymbol.get(etf.symbol)!.rank}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">--</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
            {filteredWatchEtfs.length > 0 && signalFilter === 'all' && (
              <div className="flex justify-center mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => setShowAll(prev => !prev)}
                  className="flex items-center justify-center w-10 h-10 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors"
                  title={showAll ? '收起观望' : `展开观望(${filteredWatchEtfs.length})`}
                >
                  {showAll ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-gray-500 text-center py-8">暂无ETF数据，请先在Supabase的etf_info表中添加关注的ETF</div>
        )}
      </div>
    </div>
  )
})

export default EtfListOnly
