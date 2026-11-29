import React, { useMemo, useState } from 'react'
import { Globe2, Landmark } from 'lucide-react'
import { LineChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import {
  GLOBAL_CATEGORIES,
  buildIndicatorCategories
} from '../hooks/useEtfData'
import { IndicatorSeries, IndicatorCategory, FearGreedSeries } from '../types'

const formatShortDate = (dateStr: string) => {
  const date = new Date(dateStr)
  const year = date.getFullYear().toString().slice(-2)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}/${month}/${day}`
}

const formatValue = (value: number | null, indicatorId: string): string => {
  if (value === null || value === undefined) return '--'
  const u = indicatorId.toUpperCase()
  if (u.startsWith('DGS') || u.includes('TREASURY')) {
    return value.toFixed(2) + '%'
  }
  // 中债国债收益率与期限利差：本身就是百分数，直接保留两位
  if (u.includes('CN_BOND') || u.includes('CN_TERM_SPREAD')) {
    return value.toFixed(2) + '%'
  }
  if (u === 'DXY' || u.startsWith('DTWEX') || u === 'DOLLAR_INDEX') {
    return value.toFixed(2)
  }
  // 铜价与两个比价：比价量级只有 0.0074，走 OIL 的 toFixed(2) 会显示成「$0.01」
  if (u === 'COPPER') {
    return '$' + value.toLocaleString(undefined, { maximumFractionDigits: 0 })
  }
  if (u === 'COPPER_GOLD_RATIO') {
    return value.toFixed(2)
  }
  if (u === 'OIL_COPPER_RATIO') {
    return value.toFixed(4)
  }
  if (u === 'GOLD' || u === 'XAU') {
    return '$' + value.toLocaleString(undefined, { maximumFractionDigits: 2 })
  }
  if (u === 'SILVER' || u === 'XAG') {
    return '$' + value.toFixed(2)
  }
  if (u.includes('BTC') || u.includes('BITCOIN')) {
    return '$' + value.toLocaleString(undefined, { maximumFractionDigits: 2 })
  }
  if (u.includes('CRUDE') || u.includes('BRENT') || u.includes('WTI') || u.includes('OIL')) {
    return '$' + value.toFixed(2)
  }
  if (u.includes('CNY') || u.includes('EXCHANGE') || u.includes('RMB')) {
    return value.toFixed(4)
  }
  if (u.includes('STOCK_MARKET_VOLUME') || u.includes('VOLUME') || u.includes('A股')) {
    if (value >= 1000000000000) return (value / 1000000000000).toFixed(2) + '万亿'
    if (value >= 100000000) return (value / 100000000).toFixed(2) + '亿'
    if (value >= 10000) return (value / 10000).toFixed(2) + '万'
    return value.toLocaleString()
  }
  if (u === 'VIX' || u === 'VIXCLS') {
    return value.toFixed(2)
  }
  if (u.includes('NORTHBOUND') || u.includes('SOUTHBOUND')) {
    const sign = value >= 0 ? '+' : ''
    if (Math.abs(value) >= 100000000) return sign + (value / 100000000).toFixed(2) + '亿'
    if (Math.abs(value) >= 10000) return sign + (value / 10000).toFixed(2) + '万'
    return sign + value.toFixed(2)
  }
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

/**
 * 当前值在近 N 个自然日样本中的分位（0–100）。
 *
 * 用「自然日窗口」而不是「近 N 个点」，是因为不同指标的频率不同（日频/月频/周频），
 * 按点取会把窗口拉成不同的时间跨度，分位就不可比了。
 * 样本不足 20 个时返回 null——数据刚接入时给出的分位没有统计意义。
 */
const percentileInWindow = (
  series: IndicatorSeries,
  days = 180,
): { pct: number; n: number; median: number; min: number; max: number } | null => {
  const pts = series.history.filter(p => p.value !== null && p.value !== undefined)
  if (pts.length < 20) return null

  const latest = pts[pts.length - 1]
  const cutoff = new Date(latest.date)
  cutoff.setDate(cutoff.getDate() - days)
  const cutStr = cutoff.toISOString().slice(0, 10)

  const win = pts.filter(p => p.date >= cutStr).map(p => p.value)
  if (win.length < 20) return null

  const vals = [...win].sort((a, b) => a - b)
  const cur = latest.value
  const below = vals.filter(v => v < cur).length
  const equal = vals.filter(v => v === cur).length
  const mid = Math.floor(vals.length / 2)
  const median = vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2

  return {
    // 并列值取半，避免同一数值批量出现时分位跳变
    pct: ((below + equal / 2) / vals.length) * 100,
    n: vals.length,
    median,
    min: vals[0],
    max: vals[vals.length - 1],
  }
}

const getIndicatorLabel = (id: string): string => {
  const map: Record<string, string> = {
    'DXY': '美元指数',
    'DTWEXBGS': '美元指数',
    'DTWEXM': '美元指数',
    'DTWEXO': '美元指数',
    'dollar_index': '美元指数',
    'DGS1MO': '1个月',
    'DGS3MO': '3个月',
    'DGS6MO': '6个月',
    'DGS1': '1年',
    'DGS2': '2年',
    'DGS5': '5年',
    'DGS7': '7年',
    'DGS10': '10年',
    'DGS20': '20年',
    'DGS30': '30年',
    'treasury_1m': '1个月',
    'treasury_3m': '3个月',
    'treasury_6m': '6个月',
    'treasury_1y': '1年',
    'treasury_2y': '2年',
    'treasury_5y': '5年',
    'treasury_7y': '7年',
    'treasury_10y': '10年',
    'treasury_20y': '20年',
    'treasury_30y': '30年',
    'cn_bond_2y': '2年',
    'cn_bond_5y': '5年',
    'cn_bond_10y': '10年',
    'cn_bond_30y': '30年',
    'cn_term_spread_10y2y': '10Y-2Y',
    'GOLD': '黄金',
    'XAU': '黄金',
    'SILVER': '白银',
    'XAG': '白银',
    'copper': '铜价',
    'COPPER': '铜价',
    'copper_gold_ratio': '铜金比',
    'COPPER_GOLD_RATIO': '铜金比',
    'oil_copper_ratio': '油铜比',
    'OIL_COPPER_RATIO': '油铜比',
    'BITCOIN': 'BTC',
    'BTC': 'BTC',
    'BTCUSD': 'BTC',
    'BRENT.CRUDE': '布油',
    'BRENT_CRUDE': '布油',
    'brent_crude': '布油',
    'CRUDE.OIL': 'WTI',
    'CRUDE_OIL': 'WTI',
    'crude_oil': 'WTI',
    'cny_exchange_rate': '人民币',
    'CNY_USD': '人民币',
    'stock_market_volume': '成交量',
    'SHIBOR': 'SHIBOR',
    'LPR': 'LPR',
    'MONEY.SUPPLY': '货币',
    'MONEY_SUPPLY': '货币',
    'CPI': 'CPI',
    'CORE.CPI': '核心CPI',
    'PPI': 'PPI',
    'PMI': 'PMI',
    'GDP': 'GDP',
    'DURABLE.ORDERS': '耐用品',
    'CAPACITY.UTILIZATION': '产能',
    'TRADE.BALANCE': '贸易',
    'SOCIAL.FINANCING': '社融',
    'VIX': 'VIX',
    'VIXCLS': 'VIX',
    'northbound_net': '北向资金',
    'southbound_net': '南向资金'
  }
  return map[id] || id
}

function calculateGoldSilverRatio(seriesList: IndicatorSeries[]): number | null {
  var gold = null
  var silver = null
  
  for (var i = 0; i < seriesList.length; i++) {
    var s = seriesList[i]
    var upperId = s.indicator_id.toUpperCase()
    if (upperId.indexOf('GOLD') >= 0 || upperId === 'XAU') {
      gold = s
    }
    if (upperId.indexOf('SILVER') >= 0 || upperId === 'XAG') {
      silver = s
    }
  }
  
  if (!gold || !gold.latest_value || !silver || !silver.latest_value || silver.latest_value === 0) {
    return null
  }
  
  return gold.latest_value / silver.latest_value
}

const SERIES_COLORS = ['#2563eb', '#dc2626', '#16a34a', '#f59e0b', '#7c3aed', '#ec4899']

// 只给需要解释「怎么读」的指标加脚注，其余卡片保持干净
const CATEGORY_NOTES: Record<string, string> = {
  copper: 'LME 铜价（美元/吨）。全球制造业需求与供给扰动的合成，对电网、地产、新能源需求最敏感。',
  copper_gold_ratio: '铜价 ÷ 金价。顺周期相对避险的强弱，历史上与美债 10Y 同向；比值抬升通常对应增长预期改善。',
  oil_copper_ratio: '布油 ÷ 铜价。上行偏成本推动（滞胀），下行偏需求扩张（复苏）；与铜金比同看可区分「谁在驱动」。',
}

interface MultiChartProps {
  seriesList: IndicatorSeries[]
  baseColor: string
  days?: number
  showZeroLine?: boolean
}

const MultiChart: React.FC<MultiChartProps> = ({ seriesList, baseColor, days = 90, showZeroLine = false }) => {
  const mergedData = useMemo(() => {
    const allDates = new Set<string>()
    seriesList.forEach(s => s.history.forEach(h => allDates.add(h.date)))
    const sortedDates = Array.from(allDates).sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    
    return sortedDates.slice(-days).map(date => {
      const result: Record<string, number | null | string> = { date: formatShortDate(date) }
      seriesList.forEach((s, idx) => {
        const point = s.history.find(h => h.date === date)
        result[`value_${idx}`] = point?.value ?? null
      })
      return result
    })
  }, [seriesList, days])

  return (
    <div className="h-16 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={mergedData} margin={{ top: 2, right: 4, left: 0, bottom: 2 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="date"
            tick={false}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={false}
            axisLine={false}
            tickLine={false}
            domain={['auto', 'auto']}
            width={0}
          />
          {showZeroLine && (
            <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth={1} />
          )}
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px',
              padding: '6px 10px'
            }}
            formatter={(value: number, name: string) => {
              const idx = parseInt(name.split('_')[1])
              const series = seriesList[idx]
              return [formatValue(value, series?.indicator_id || ''), getIndicatorLabel(series?.indicator_id || '')]
            }}
          />
          {seriesList.map((series, idx) => (
            <Line
              key={series.indicator_id}
              type="monotone"
              dataKey={`value_${idx}`}
              stroke={SERIES_COLORS[idx] || baseColor}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, stroke: SERIES_COLORS[idx] || baseColor, strokeWidth: 1, fill: '#fff' }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

const FearGreedCard: React.FC<{ series: FearGreedSeries }> = ({ series }) => {
  const latestValue = series.latest_value ?? 0
  const classification = series.latest_classification || ''
  const upperClassification = classification.toUpperCase()

  let color = '#6b7280'
  if (upperClassification.includes('EXTREME') && upperClassification.includes('GREED')) {
    color = '#dc2626'
  } else if (upperClassification.includes('GREED') && !upperClassification.includes('FEAR')) {
    color = '#ea580c'
  } else if (upperClassification.includes('NEUTRAL') || classification === '中性') {
    color = '#059669'
  } else if (upperClassification.includes('EXTREME') && upperClassification.includes('FEAR')) {
    color = '#2563eb'
  } else if (upperClassification.includes('FEAR')) {
    color = '#7c3aed'
  } else if (latestValue >= 75) {
    color = '#dc2626'
  } else if (latestValue >= 55) {
    color = '#ea580c'
  } else if (latestValue >= 45) {
    color = '#059669'
  } else if (latestValue >= 25) {
    color = '#7c3aed'
  } else {
    color = '#2563eb'
  }

  const chartData = series.history.slice(-60).map(h => ({
    date: formatShortDate(h.date),
    value: h.value,
    classification: h.classification || ''
  }))

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow"
      style={{ borderTop: `3px solid ${color}` }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="font-bold" style={{ color }}>
          A股恐贪指数
        </div>
      </div>

      <div className="flex items-start justify-between mb-2">
        <div
          className="text-4xl font-bold"
          style={{ color }}
        >
          {latestValue.toFixed(0)}
        </div>
        <div
          className="text-sm font-semibold px-2 py-1 rounded-md"
          style={{ backgroundColor: `${color}15`, color }}
        >
          {classification || (latestValue >= 75 ? '极度贪婪' : latestValue >= 55 ? '贪婪' : latestValue >= 45 ? '中性' : latestValue >= 25 ? '恐惧' : '极度恐惧')}
        </div>
      </div>

      <div className="relative mb-3 mt-1">
        <div className="h-2 rounded-full overflow-hidden" style={{
          background: 'linear-gradient(to right, #2563eb, #7c3aed, #059669, #ea580c, #dc2626)'
        }} />
        <div
          className="absolute top-0 h-2 w-0.5 bg-black transform -translate-x-1/2"
          style={{ left: `${latestValue}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-400 mb-3">
        <span>极度恐惧</span>
        <span>恐惧</span>
        <span>中性</span>
        <span>贪婪</span>
        <span>极度贪婪</span>
      </div>

      <ResponsiveContainer width="100%" height={80}>
        <LineChart data={chartData} margin={{ top: 2, right: 4, left: 0, bottom: 2 }}>
          <defs>
            <linearGradient id="fearGreedGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="date"
            tick={false}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={false}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
            width={0}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px',
              padding: '6px 10px'
            }}
            formatter={(value: number) => [
              `${value.toFixed(0)}`,
              'A股恐贪指数'
            ]}
            labelFormatter={(label) => {
              const point = chartData.find((d: any) => d.date === label)
              return point && point.classification ? `${label} · ${point.classification}` : label
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill="url(#fearGreedGradient)"
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 4, stroke: color, strokeWidth: 1, fill: '#fff' }}
          />
        </LineChart>
      </ResponsiveContainer>

      {series.latest_date && (
        <div className="text-xs text-gray-400 mt-1 text-right">
          更新于 {series.latest_date}
        </div>
      )}
    </div>
  )
}

interface CategoryCardProps {
  category: IndicatorCategory
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    const defaultId = category.default_indicator_id || category.members[0]?.indicator_id
    return defaultId ? [defaultId] : []
  })

  const selectedSeries = useMemo(
    () => category.members.filter(m => selectedIds.includes(m.indicator_id)),
    [category, selectedIds]
  )

  if (selectedSeries.length === 0) return null

  const toggleIndicator = (id: string) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev
        return prev.filter(i => i !== id)
      }
      return [...prev, id]
    })
  }

  const goldSilverRatio = category.id === 'precious_metals' ? calculateGoldSilverRatio(selectedSeries) : null

  // A 股成交量额外给一个 6 个月分位：绝对值（1.97 万亿）看不出是地量还是放量，分位能。
  // 只对成交量启用，其他指标暂不展示，避免所有卡片都堆一行统计信息。
  const volumeStats = category.id === 'a_stock_volume'
    ? (() => {
        const s = selectedSeries.find(x => x.indicator_id === 'stock_market_volume')
        return s ? percentileInWindow(s, 180) : null
      })()
    : null

  const volumeBand = !volumeStats
    ? null
    : volumeStats.pct <= 30
      ? { color: '#16a34a', label: '地量' }
      : volumeStats.pct >= 70
        ? { color: '#dc2626', label: '放量' }
        : { color: '#4b5563', label: '中性' }

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow"
      style={{ borderTop: `3px solid ${category.color}` }}
    >
      {/* 成员超过 4 个时（如国债 2Y/5Y/10Y/30Y/利差），按钮换到下一行，避免把标题挤成两行 */}
      <div className={category.members.length > 4 ? 'mb-3' : 'flex items-center justify-between mb-3'}>
        <div className="text-sm font-bold text-gray-800 shrink-0 whitespace-nowrap" style={{ color: category.color }}>
          {category.label}
        </div>
        {category.members.length > 1 && (
          <div className={`flex flex-wrap gap-1 ${category.members.length > 4 ? 'mt-1.5' : ''}`}>
            {category.members.map((m) => (
              <button
                key={m.indicator_id}
                onClick={() => toggleIndicator(m.indicator_id)}
                className={`px-2 py-0.5 text-xs rounded-md transition-colors ${
                  selectedIds.includes(m.indicator_id)
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {getIndicatorLabel(m.indicator_id)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-1 mb-2">
        {selectedSeries.map((series, idx) => {
          const changeInfo = (() => {
            if (series.history.length < 2) return { change: 0, changePct: 0 }
            const latest = series.history[series.history.length - 1].value
            const prev = series.history[series.history.length - 2].value
            const change = latest - prev
            const changePct = prev !== 0 ? (change / prev) * 100 : 0
            return { change, changePct }
          })()
          const changeClass = changeInfo.changePct > 0
            ? 'text-red-600'
            : changeInfo.changePct < 0
            ? 'text-green-600'
            : 'text-gray-600'

          return (
            <div key={series.indicator_id} className="flex items-start justify-between">
              <div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  {series.indicator_id}
                </div>
                <div className="text-xs text-gray-600">
                  {getIndicatorLabel(series.indicator_id)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-gray-900" style={{ color: SERIES_COLORS[idx] || category.color }}>
                  {formatValue(series.latest_value, series.indicator_id)}
                </div>
                {changeInfo.changePct !== 0 && (
                  <div className={`text-xs font-medium ${changeClass}`}>
                    {changeInfo.changePct > 0 ? '+' : ''}{changeInfo.changePct.toFixed(2)}%
                  </div>
                )}
              </div>
            </div>
          )
        })}
        
        {goldSilverRatio !== null && (
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-2">
            <div>
              <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">GOLD/SILVER RATIO</div>
              <div className="text-xs text-gray-600">金银价格比值</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-purple-600">
                {goldSilverRatio.toFixed(2)}
              </div>
              <div className="text-xs text-gray-500">
                1盎司黄金 = {goldSilverRatio.toFixed(1)}盎司白银
              </div>
            </div>
          </div>
        )}

        {volumeStats && volumeBand && (
          <div className="pt-2 border-t border-gray-100 mt-2">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  6M PERCENTILE
                </div>
                <div className="text-xs text-gray-600">
                  近 6 个月分位 · {volumeStats.n} 个交易日
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold" style={{ color: volumeBand.color }}>
                  {volumeStats.pct.toFixed(0)}%
                  <span className="ml-1 text-xs font-normal">{volumeBand.label}</span>
                </div>
                <div className="text-xs text-gray-500">
                  中位 {formatValue(volumeStats.median, 'stock_market_volume')}
                </div>
              </div>
            </div>
            {/* 分位刻度：左低右高，中点 50% 处加一道刻线 */}
            <div className="relative h-1.5 bg-gray-100 rounded-full mt-2">
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all"
                style={{ width: `${Math.min(Math.max(volumeStats.pct, 2), 100)}%`, background: volumeBand.color }}
              />
              <div className="absolute top-1/2 -translate-y-1/2 h-3 w-px bg-gray-300" style={{ left: '50%' }} />
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>低 {formatValue(volumeStats.min, 'stock_market_volume')}</span>
              <span>高 {formatValue(volumeStats.max, 'stock_market_volume')}</span>
            </div>
          </div>
        )}
      </div>

      <MultiChart seriesList={selectedSeries} baseColor={category.color} showZeroLine={category.id === 'hk_connect_capital'} />

      {selectedSeries[0]?.latest_date && (
        <div className="text-xs text-gray-400 mt-1 text-right">
          更新于 {selectedSeries[0].latest_date}
        </div>
      )}

      {category.id === 'hk_connect_capital' && (
        <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-400 leading-relaxed">
          北向：外资经沪深股通净买A股｜南向：内资经港股通净买港股
        </div>
      )}

      {CATEGORY_NOTES[category.id] && (
        <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-400 leading-relaxed">
          {CATEGORY_NOTES[category.id]}
        </div>
      )}
    </div>
  )
}

/**
 * 指标分层：海外市场 / 中国市场。
 * 分组只决定展示位置，数据来源与取数逻辑不变（仍由 GLOBAL_CATEGORIES 匹配）。
 */
const OVERSEAS_CATEGORY_IDS = [
  'dollar_index', 'treasury_yield_curve', 'inflation_us', 'fear_index', 'sox_index',
  'precious_metals', 'copper', 'copper_gold_ratio', 'oil_copper_ratio', 'commodities', 'crypto',
]
const CHINA_CATEGORY_IDS = [
  'cny_exchange', 'interest_rate', 'cn_bond_yield', 'cn_macro', 'cn_index', 'a_stock_volume',
  'margin_balance', 'hk_connect_capital',
]

/** 分层卡片外壳：统一标题与栅格，避免两段各写一套样式 */
const IndicatorSection: React.FC<{
  title: string
  hint: string
  icon: React.ReactNode
  children: React.ReactNode
}> = ({ title, hint, icon, children }) => (
  <section className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl shadow-sm p-5">
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-4">
      <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
        {icon}
        {title}
      </h2>
      <span className="text-xs text-gray-400">{hint}</span>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {children}
    </div>
  </section>
)

interface MarketIndicatorsProps {
  globalIndicatorSeries: IndicatorSeries[]
  chinaIndicatorSeries: IndicatorSeries[]
  fearGreedSeries: FearGreedSeries | null
}

export const MarketIndicators: React.FC<MarketIndicatorsProps> = ({
  globalIndicatorSeries,
  chinaIndicatorSeries,
  fearGreedSeries
}) => {
  const globalCategories = useMemo(
    () => {
      // 从 chinaIndicatorSeries 构建的分类（中国宏观指标表中的数据）
      const chinaRuleIds = ['cn_macro', 'margin_balance', 'hk_connect_capital']
      const chinaRules = GLOBAL_CATEGORIES.filter(c => chinaRuleIds.includes(c.id))
      const chinaCats = buildIndicatorCategories(chinaIndicatorSeries, chinaRules)

      const globalRules = GLOBAL_CATEGORIES.filter(c => !chinaRuleIds.includes(c.id))
      const globalCats = buildIndicatorCategories(globalIndicatorSeries, globalRules)

      const catsById = new Map<string, IndicatorCategory>()
      globalCats.forEach(c => catsById.set(c.id, c))
      chinaCats.forEach(c => catsById.set(c.id, c))
      return GLOBAL_CATEGORIES
        .map(rule => catsById.get(rule.id))
        .filter((c): c is IndicatorCategory => !!c)
    },
    [globalIndicatorSeries, chinaIndicatorSeries]
  )

  const overseasCategories = globalCategories.filter(c => OVERSEAS_CATEGORY_IDS.includes(c.id))
  const chinaCategories = globalCategories.filter(c => CHINA_CATEGORY_IDS.includes(c.id))

  const hasOverseas = overseasCategories.length > 0
  // A 股恐贪指数属于中国市场情绪，放在国内段首格，与汇率/流动性/资金面并列
  const hasChina = chinaCategories.length > 0 || !!fearGreedSeries

  if (!hasOverseas && !hasChina) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl shadow-sm p-6 text-gray-500 text-center py-8">
        暂无指标数据
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {hasOverseas && (
        <IndicatorSection
          title="海外市场"
          hint="美元 · 利率 · 通胀 · 波动率 · 商品"
          icon={<Globe2 className="h-5 w-5 text-blue-600" />}
        >
          {overseasCategories.map(category => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </IndicatorSection>
      )}

      {hasChina && (
        <IndicatorSection
          title="中国市场"
          hint="情绪 · 汇率 · 流动性 · 资金面"
          icon={<Landmark className="h-5 w-5 text-emerald-600" />}
        >
          {fearGreedSeries && <FearGreedCard series={fearGreedSeries} />}
          {chinaCategories.map(category => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </IndicatorSection>
      )}
    </div>
  )
}

export default MarketIndicators
