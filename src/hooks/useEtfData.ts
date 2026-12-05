import { useState, useEffect } from 'react'
import { supabase } from '../utils/supabase'
import {
  EtfInfo,
  EtfDailyData,
  EtfIndicators,
  EtfClawSignal,
  EtfTrackedIndexHistory,
  ChinaIndicator,
  FredIndicator,
  MarketIndicator,
  EtfWithData,
  IndicatorSeries,
  IndicatorCategory,
  StockMarketVolume,
  FearGreedSeries,
  EtfMomentumSignal
} from '../types'

type AnyIndicator = ChinaIndicator | FredIndicator | MarketIndicator | StockMarketVolume

/**
 * Supabase 单次查询最多返回 1000 行（服务端 max-rows 限制），
 * 而 china_indicators 是长表（多指标 × 多日期，约 2.6 万行），
 * 不分页只能取到最近约 100 天，且新增日频指标会进一步挤压其他指标的可用历史。
 * 这里按 range 翻页取全（配合 since 限制时间跨度）。
 *
 * 并发策略：先 count 拿到总页数，再开 PAGE_CONCURRENCY 条并发拉。
 * 早期做法是串行试探边界（拉满一页就继续），10 页 = 10 个往返，
 * 实测耗时 5.2 秒，期间一直占着 1 个 HTTP 连接，把 /etf/:code 详情页
 * 自己的请求挤到 6 个并发连接之外排队 —— 详情页 K 线要等它跑完才拿得到数据。
 * 改成并发后总时长降到 1.5 秒量级，连接更早释放。
 */
const PAGE_SIZE = 1000
const PAGE_CONCURRENCY = 4
/** 宏观长表的发起延迟：先让列表页 / 详情页的小请求抢到连接，见 fetchAllData 注释 */
const MACRO_DELAY_MS = 450

async function fetchPaged(table: string, orderCol: string, since?: string): Promise<any[]> {
  let countQ: any = supabase.from(table).select('*', { count: 'exact', head: true })
  if (since) countQ = countQ.gte(orderCol, since)
  const { count, error: countErr } = await countQ
  if (countErr) throw countErr

  const total = count ?? 0
  if (total === 0) return []
  const pages = Math.ceil(total / PAGE_SIZE)

  const chunks: any[][] = new Array(pages)
  let cursor = 0
  const worker = async () => {
    for (;;) {
      const i = cursor++
      if (i >= pages) return
      let q: any = supabase
        .from(table)
        .select('*')
        .order(orderCol, { ascending: false })
        .range(i * PAGE_SIZE, i * PAGE_SIZE + PAGE_SIZE - 1)
      if (since) q = q.gte(orderCol, since)
      const { data, error } = await q
      if (error) throw error
      chunks[i] = data || []
    }
  }
  await Promise.all(Array.from({ length: Math.min(PAGE_CONCURRENCY, pages) }, worker))
  return chunks.flat()
}

function groupIndicatorsBySeries(indicators: AnyIndicator[]): IndicatorSeries[] {
  const grouped = new Map<string, { date: string; value: number; classification?: string | null }[]>()
  const latestMap = new Map<string, { value: number; date: string; classification?: string | null }>()

  indicators.forEach(ind => {
    if (!grouped.has(ind.indicator_id)) {
      grouped.set(ind.indicator_id, [])
    }
    const classification = (ind as MarketIndicator).classification
    grouped.get(ind.indicator_id)!.push({
      date: ind.date,
      value: ind.value,
      classification
    })

    const existing = latestMap.get(ind.indicator_id)
    if (!existing || new Date(ind.date) > new Date(existing.date)) {
      latestMap.set(ind.indicator_id, {
        value: ind.value,
        date: ind.date,
        classification
      })
    }
  })

  const result: IndicatorSeries[] = []
  grouped.forEach((history, indicator_id) => {
    const sorted = history.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    const latest = latestMap.get(indicator_id)
    result.push({
      indicator_id,
      latest_value: latest ? latest.value : null,
      latest_date: latest ? latest.date : null,
      history: sorted
    })
  })

  return result
}

function mergeIndicatorSeries(...seriesList: IndicatorSeries[][]): IndicatorSeries[] {
  const merged = new Map<string, IndicatorSeries>()
  seriesList.forEach(list => {
    list.forEach(series => {
      const existing = merged.get(series.indicator_id)
      if (existing) {
        const combined = [...existing.history, ...series.history]
        const dedup = new Map<string, number>()
        combined.forEach(item => {
          const current = dedup.get(item.date)
          if (current === undefined || item.value !== current) {
            dedup.set(item.date, item.value)
          }
        })
        const history = Array.from(dedup.entries())
          .map(([date, value]) => ({ date, value }))
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        const latest = history[history.length - 1]
        merged.set(series.indicator_id, {
          indicator_id: series.indicator_id,
          latest_value: latest ? latest.value : null,
          latest_date: latest ? latest.date : null,
          history
        })
      } else {
        merged.set(series.indicator_id, series)
      }
    })
  })
  return Array.from(merged.values())
}

// --- 指标分类系统 ---
// 规则：匹配 indicator_id（大小写不敏感）进行归类。
// 每类包含若干规则，任一命中即归属该类；命中多个时以第一个匹配类别为准。

type CategoryRule = {
  id: string            // 类别内部标识
  label: string         // 界面显示名
  color: string         // 图表颜色
  matches: (id: string) => boolean
  defaultIndicator?: string // 该类别默认展示的 indicator_id（优先级最高）
  memberOrder?: string[] // 可选：indicator_id 优先级/展示顺序（从左到右）
}

// 通胀/宏观类别的精确匹配 ID
// 中国数据用短 ID（cpi/ppi/pmi），来自 china_indicators 表
// 美国数据用 us_ 前缀 ID，来自 fred_indicators 表（定基指数）
const CN_MACRO_IDS = ['CPI', 'PPI', 'PMI']
const INFLATION_US_IDS = ['US_CPI', 'US_PPI', 'US_CORE_CPI', 'US_PCE', 'US_CORE_PCE']

// 全球指标分类（按看板展示顺序：
// 第一行-美国：美元指数、美债收益率、美国通胀、恐慌指数
// 第二行-中国：人民币汇率、货币、中国宏观经济、A股恐贪指数、A股成交量、A股融资融券
// 最后-全球商品：贵金属、能源、数字货币）
const GLOBAL_CATEGORIES: CategoryRule[] = [
  // === 美国相关指标 ===
  {
    id: 'dollar_index',
    label: '美元指数',
    color: '#2563eb',
    matches: (id) => {
      const u = id.toUpperCase()
      return u === 'DXY' || u.startsWith('DTWEX') || u.includes('DOLLAR') || u.includes('USD') || u === 'DOLLAR_INDEX'
    },
    defaultIndicator: 'DXY'
  },
  {
    id: 'treasury_yield_curve',
    label: '美债收益率',
    color: '#f59e0b',
    matches: (id) => {
      const u = id.toUpperCase()
      return u.startsWith('DGS') || u.includes('TREASURY_')
    },
    defaultIndicator: 'treasury_10y',
    memberOrder: ['DGS3MO', 'treasury_3m', 'DGS2', 'treasury_2y', 'DGS10', 'treasury_10y', 'DGS30', 'treasury_30y', 'DGS1MO', 'treasury_1m', 'DGS6MO', 'treasury_6m', 'DGS1', 'treasury_1y', 'DGS5', 'treasury_5y', 'DGS7', 'treasury_7y', 'DGS20', 'treasury_20y']
  },
  {
    id: 'inflation_us',
    label: '美国通胀',
    color: '#b91c1c',
    // 美国通胀指标（定基指数），来自 fred_indicators 表
    matches: (id) => INFLATION_US_IDS.includes(id.toUpperCase()),
    defaultIndicator: 'us_cpi',
    memberOrder: ['us_cpi', 'us_core_cpi', 'us_ppi', 'us_pce', 'us_core_pce']
  },
  {
    id: 'fear_index',
    label: '恐慌指数',
    color: '#7c3aed',
    // VIX（CBOE波动率指数），来自 fred_indicators 表
    matches: (id) => {
      const u = id.toUpperCase()
      return u === 'VIXCLS' || u === 'VIX' || u.includes('VOLATILITY')
    },
    defaultIndicator: 'vix'
  },
  {
    id: 'sox_index',
    label: '费半指数',
    color: '#0ea5e9',
    // 费城半导体指数（PHLX Semiconductor Index, ^SOX）日收盘点位，
    // 由 scripts/macro-sync/fetch_sox.py 写入 fred_indicators
    matches: (id) => {
      const u = id.toUpperCase()
      return u === 'SOX' || u === 'SOX_INDEX' || u === 'SOXINDEX' || u === 'PHLX_SOX'
    },
    defaultIndicator: 'sox_index'
  },
  // === 中国相关指标 ===
  {
    id: 'cny_exchange',
    label: '人民币汇率',
    color: '#059669',
    matches: (id) => {
      const u = id.toUpperCase()
      return u.includes('CNY') || u.includes('EXCHANGE') || u.includes('RMB')
    },
    defaultIndicator: 'cny_exchange_rate'
  },
  {
    id: 'interest_rate',
    label: '货币',
    color: '#0891b2',
    matches: (id) => {
      const u = id.toUpperCase()
      return u.includes('SHIBOR') || u.includes('LPR') || u.includes('MONEY') || u.includes('SUPPLY') || u.includes('M1') || u.includes('M2')
    },
    defaultIndicator: 'SHIBOR'
  },
  {
    id: 'cn_bond_yield',
    label: '中国国债',
    color: '#7c3aed',
    // 中债国债到期收益率，由 scripts/macro-sync/fetch_cn_bond.py 写入 china_indicators
    matches: (id) => {
      const u = id.toUpperCase()
      return u.includes('CN_BOND') || u.includes('CN_TERM_SPREAD')
    },
    defaultIndicator: 'cn_bond_10y',
    memberOrder: ['cn_bond_2y', 'cn_bond_5y', 'cn_bond_10y', 'cn_bond_30y', 'cn_term_spread_10y2y']
  },
  {
    id: 'cn_macro',
    label: '中国宏观经济',
    color: '#dc2626',
    // 中国 CPI/PPI/PMI，来自 china_indicators 表
    matches: (id) => CN_MACRO_IDS.includes(id.toUpperCase()),
    defaultIndicator: 'cpi',
    memberOrder: ['cpi', 'ppi', 'pmi']
  },
  {
    id: 'cn_index',
    label: 'A股指数',
    color: '#c2410c',
    // 上证指数 / 深证成指日收盘点位，由 macro_data_incremental.py 写入 china_indicators
    matches: (id) => {
      const u = id.toUpperCase()
      return u === 'SH_COMPOSITE' || u === 'SZ_COMPONENT'
    },
    defaultIndicator: 'sh_composite',
    memberOrder: ['sh_composite', 'sz_component']
  },
  {
    id: 'a_stock_volume',
    label: 'A股成交量',
    color: '#9333ea',
    matches: (id) => {
      const u = id.toUpperCase()
      return u.includes('STOCK_MARKET_VOLUME') || u.includes('A_STOCK') || u.includes('A股') || u === 'VOLUME'
    },
    defaultIndicator: 'stock_market_volume'
  },
  {
    id: 'margin_balance',
    label: 'A股融资融券',
    color: '#0d9488',
    matches: (id) => {
      const u = id.toUpperCase()
      return u === 'MARGIN_BALANCE' || u.includes('MARGIN')
    },
    defaultIndicator: 'margin_balance'
  },
  {
    id: 'hk_connect_capital',
    label: '南北向资金',
    color: '#e11d48',
    // 北向/南向资金净买额，来自 china_indicators 表
    matches: (id) => {
      const u = id.toUpperCase()
      return u.includes('NORTHBOUND') || u.includes('SOUTHBOUND')
    },
    defaultIndicator: 'northbound_net',
    memberOrder: ['northbound_net', 'southbound_net']
  },
  // === 全球商品指标 ===
  {
    id: 'precious_metals',
    label: '贵金属',
    color: '#ca8a04',
    matches: (id) => {
      const u = id.toUpperCase()
      // 比价类指标（copper_gold_ratio / oil_copper_ratio）的 id 里也含 GOLD/OIL，
      // 必须先排除，否则会被贵金属/能源重复收纳，导致卡片多成员、共用 Y 轴失真
      if (u.includes('RATIO')) return false
      return u === 'GOLD' || u === 'XAU' || u === 'SILVER' || u === 'XAG' || u.includes('GOLD') || u.includes('SILVER')
    },
    defaultIndicator: 'GOLD'
  },
  // 铜与两个比价：三者量级差 3 个数量级（12,259 / 3.33 / 0.0074），
  // 各自单卡独立缩放，不做成同卡多成员——共享 Y 轴会让比值贴成一条直线
  {
    id: 'copper',
    label: '铜价',
    color: '#b45309',
    matches: (id) => id.toLowerCase() === 'copper',
    defaultIndicator: 'copper'
  },
  {
    id: 'copper_gold_ratio',
    label: '铜金比',
    color: '#92400e',
    matches: (id) => id.toLowerCase() === 'copper_gold_ratio',
    defaultIndicator: 'copper_gold_ratio'
  },
  {
    id: 'oil_copper_ratio',
    label: '油铜比',
    color: '#0f766e',
    matches: (id) => id.toLowerCase() === 'oil_copper_ratio',
    defaultIndicator: 'oil_copper_ratio'
  },
  {
    id: 'commodities',
    label: '能源',
    color: '#16a34a',
    matches: (id) => {
      const u = id.toUpperCase()
      if (u.includes('RATIO')) return false
      return u.includes('CRUDE') || u.includes('BRENT') || u.includes('OIL') || u.includes('WTI')
    },
    defaultIndicator: 'brent_crude'
  },
  {
    id: 'crypto',
    label: '数字货币',
    color: '#f97316',
    matches: (id) => {
      const u = id.toUpperCase()
      return u.includes('BTC') || u.includes('BITCOIN') || u.includes('ETH') || u.includes('ETHEREUM')
    },
    defaultIndicator: 'BITCOIN'
  }
]

// 中国宏观指标分类（已合并到 GLOBAL_CATEGORIES，此处保留用于兼容）
const CHINA_CATEGORIES: CategoryRule[] = []

// 根据 indicator_id 找分类
function categorizeIndicator(id: string, categories: CategoryRule[]): CategoryRule | null {
  for (const rule of categories) {
    if (rule.matches(id)) return rule
  }
  return null
}

// 将 series 按类别分组，返回结构化的 IndicatorCategory[]
function buildIndicatorCategories(
  series: IndicatorSeries[],
  categories: CategoryRule[]
): IndicatorCategory[] {
  return categories.map(rule => {
    // 先找精确匹配 defaultIndicator
    let memberSeries: IndicatorSeries[] = []
    series.forEach(s => {
      if (categorizeIndicator(s.indicator_id, [rule]) === rule) {
        memberSeries.push(s)
      }
    })

    // 排序：优先按 memberOrder 自定义顺序，其次按历史数据量
    if (rule.memberOrder && rule.memberOrder.length > 0) {
      const orderMap = new Map(rule.memberOrder.map((id, idx) => [id.toUpperCase(), idx]))
      memberSeries.sort((a, b) => {
        const aIdx = orderMap.get(a.indicator_id.toUpperCase())
        const bIdx = orderMap.get(b.indicator_id.toUpperCase())
        if (aIdx !== undefined && bIdx !== undefined) return aIdx - bIdx
        if (aIdx !== undefined) return -1
        if (bIdx !== undefined) return 1
        return b.history.length - a.history.length
      })
    } else {
      memberSeries.sort((a, b) => b.history.length - a.history.length)
    }

    // 选中默认展示的 series：优先 defaultIndicator，否则选数据最多的
    let defaultSelected: IndicatorSeries | undefined = memberSeries.find(
      s => s.indicator_id.toUpperCase() === rule.defaultIndicator?.toUpperCase()
    )
    if (!defaultSelected) {
      // 尝试模糊匹配
      defaultSelected = memberSeries.find(s =>
        rule.defaultIndicator && s.indicator_id.toUpperCase().includes(rule.defaultIndicator.toUpperCase())
      ) || memberSeries[0]
    }

    return {
      id: rule.id,
      label: rule.label,
      color: rule.color,
      members: memberSeries,
      default_indicator_id: defaultSelected?.indicator_id || memberSeries[0]?.indicator_id || null
    }
  }).filter(cat => cat.members.length > 0)
}

export { buildIndicatorCategories, GLOBAL_CATEGORIES, CHINA_CATEGORIES }

export function useEtfData() {
  const [etfs, setEtfs] = useState<EtfWithData[]>([])
  const [priceByDateMap, setPriceByDateMap] = useState<Map<string, Map<string, number>>>(new Map())
  const [chinaIndicators, setChinaIndicators] = useState<ChinaIndicator[]>([])
  const [fredIndicators, setFredIndicators] = useState<FredIndicator[]>([])
  const [marketIndicators, setMarketIndicators] = useState<MarketIndicator[]>([])
  const [chinaIndicatorSeries, setChinaIndicatorSeries] = useState<IndicatorSeries[]>([])
  const [globalIndicatorSeries, setGlobalIndicatorSeries] = useState<IndicatorSeries[]>([])
  const [fearGreedSeries, setFearGreedSeries] = useState<FearGreedSeries | null>(null)
  const [momentumSignals, setMomentumSignals] = useState<EtfMomentumSignal[]>([])
  const [latestDate, setLatestDate] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAllData()
  }, [])

  async function fetchAllData() {
    try {
      setLoading(true)
      setError(null)
      console.log('开始获取ETF数据...')
      
      // 第一波：并行获取所有独立数据（ETF信息 + 各类指标）
      //
      // 宏观长表（china / fred）刻意延后 MACRO_DELAY_MS 再发起：
      //   fetchPaged 内部是 4 条并发，两张表一起会瞬间开 8 个连接，
      //   把浏览器对同一域名的 6 连接名额占死。而 /etf/:code 详情页
      //   自己的 4~5 个请求和这里是同时发出的，只能排在后面干等 ——
      //   实测 K 线要 2.4 秒后才拿得到数据，5.6 秒才画出来。
      //   让宏观数据晚一拍，连接先留给列表页与详情页，宏观图表只慢一点点。
      const macroSince = new Date(Date.now() - 730 * 864e5).toISOString().slice(0, 10)
      const delayedPaged = async (table: string) => {
        await new Promise(r => setTimeout(r, MACRO_DELAY_MS))
        return fetchPaged(table, 'date', macroSince)
      }
      // etf_info 单独先落地：它决定 etfs 是否为空，而 EtfDetail 的
      // `if (!etf) return 骨架` 直接卡在这上面。原先它和宏观分页同处一个
      // Promise.all，会被最慢的那个拖到两三秒 —— 期间 K 线区只能一直转圈，
      // 哪怕详情页自己的数据早就到了。这里先 await 它，其余请求照常并发在飞。
      const etfInfoPromise = supabase.from('etf_info').select('*')
      const restPromise = Promise.all([
        // 近 2 年足够看趋势，分页避免被 1000 行上限截断
        delayedPaged('china_indicators'),
        // fred_indicators 已超 6 万行（含 SOX 等日频指标），同样分页取近 2 年
        delayedPaged('fred_indicators'),
        // etf_* 是宽基资金流指标（2500+ 行），由 NationalTeam 单独读取；
        // 这里排除掉，否则 1000 行上限会把比特币/黄金等老指标挤掉
        supabase.from('market_indicators').select('*')
          .not('indicator_id', 'like', 'etf_%')
          .order('date', { ascending: false }),
        supabase.from('stock_market_volume').select('*').order('date', { ascending: false }),
        supabase.from('fed_forecast').select('*').order('date', { ascending: false }),
        supabase.from('etf_momentum_signals').select('*').order('trade_date', { ascending: false })
      ])

      const etfInfoResult = await etfInfoPromise
      const { data: etfInfoData, error: etfInfoErr } = etfInfoResult
      if (etfInfoErr) throw etfInfoErr
      const etfInfo: EtfInfo[] = etfInfoData || []

      // 基础信息一到就先铺出去（只有 symbol/name/跟踪指数这些字段），
      // 让列表页与详情页外壳立即成型，历史数据随后再补。
      if (etfInfo.length > 0) {
        setEtfs(etfInfo.map(e => ({
          ...e,
          latest_daily: undefined,
          latest_indicator: undefined,
          latest_signal: undefined,
          latest_index_valuation: undefined,
          latest_trend_signal: null,
          daily_data: undefined,
          indicators: undefined,
          signals: undefined,
          butterworth_fit: undefined
        })))
      }

      const [chinaResult, fredResult, marketResult, volumeResult, fedForecastResult, momentumResult] = await restPromise

      const chinaData = chinaResult as any[]
      console.log('China indicators:', chinaData?.length)
      setChinaIndicators(chinaData || [])

      const fredData = fredResult as any[]
      console.log('FRED indicators:', fredData?.length)
      console.log('FRED indicator_ids:', Array.from(new Set((fredData || []).map((d: any) => d.indicator_id))))
      setFredIndicators(fredData || [])

      const { data: marketData, error: marketErr } = marketResult
      if (marketErr) throw marketErr
      console.log('Market indicators:', marketData)
      setMarketIndicators(marketData || [])

      const { data: volumeData, error: volumeErr } = volumeResult
      if (volumeErr) throw volumeErr
      console.log('Stock market volume:', volumeData)

      const { data: fedForecastData, error: fedForecastErr } = fedForecastResult
      if (fedForecastErr) throw fedForecastErr
      console.log('Fed forecasts:', fedForecastData)

      const { data: momentumData, error: momentumErr } = momentumResult
      if (momentumErr) throw momentumErr
      console.log('Momentum signals:', momentumData)
      // 提前设置动量信号（持仓评分/标签不依赖其他数据）
      setMomentumSignals(momentumData || [])

      // 4. 分组为时序数据
      // china_indicators 为长表结构（indicator_id + date + value）
      // 例如 indicator_id='cny_exchange_rate' 表示人民币汇率
      const chinaSeries = groupIndicatorsBySeries(chinaData || [])
      console.log('China indicator series (IDs):', chinaSeries.map(s => s.indicator_id))
      setChinaIndicators(chinaData || [])
      setChinaIndicatorSeries(chinaSeries)
      setFredIndicators(fredData || [])
      setMarketIndicators(marketData || [])
      setGlobalIndicatorSeries(mergeIndicatorSeries(
        groupIndicatorsBySeries(fredData || []),
        groupIndicatorsBySeries(marketData || []),
        chinaSeries,
        groupIndicatorsBySeries((volumeData || []) as AnyIndicator[])
      ))

      // 4.1 单独提取恐贪指数（indicator_id 包含 fear_greed）
      const fearGreedRaw = (marketData || [])
        .filter(m => m.indicator_id.toLowerCase().includes('fear_greed') || m.indicator_id.toLowerCase() === 'fear_greed')
      if (fearGreedRaw.length > 0) {
        const fgHistory = fearGreedRaw
          .map(m => ({ date: m.date, value: m.value, classification: m.classification || null }))
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        const fgLatest = fgHistory[fgHistory.length - 1]
        setFearGreedSeries({
          indicator_id: fearGreedRaw[0].indicator_id,
          latest_value: fgLatest ? fgLatest.value : null,
          latest_date: fgLatest ? fgLatest.date : null,
          latest_classification: fgLatest ? fgLatest.classification : null,
          history: fgHistory
        })
      } else {
        setFearGreedSeries(null)
      }

      // 4. 如果有ETF，获取它们的数据（并行请求）
      let etfsWithData: EtfWithData[] = []
      
      if (etfInfo.length > 0) {
        const symbols = etfInfo.map(e => e.symbol)
        const indexCodes = etfInfo.map(e => e.tracking_index_code).filter((c): c is string => !!c)

        // 先用基础数据渲染（不等待慢速数据），持仓ETF标签能立刻显示
        // butterworth 趋势信号 / 技术指标稍后补齐
        const baseEtfs: EtfWithData[] = etfInfo.map(e => ({
          ...e,
          latest_daily: undefined,
          latest_indicator: undefined,
          latest_signal: undefined,
          latest_index_valuation: undefined,
          latest_trend_signal: null,
          daily_data: undefined,
          indicators: undefined,
          signals: undefined,
          butterworth_fit: undefined
        }))
        setEtfs(baseEtfs)

        // 列表页只需要最新数据，详情页按需加载历史数据
        // etf_butterworth_fit 单独处理：先取最新日期，再查最近 7 天数据
        // 确保每个 symbol 都能拿到最新 trend_signal，避免 limit 截断导致部分 ETF 数据丢失
        //
        // 时间窗口说明：列表页真正用到历史的只有两处 ——
        //   daily：Home 的 getRecentCloses 要近 30 个交易日收盘价（画笔记提醒线）
        //   indicators / signals：只要每只的最新一条
        // 早期这里是不带 gte 的 limit(10000)，等于把 33 只 × 全部历史（上万行 × 全列）拉下来，
        // 单这一组请求就要 1.1 秒并占满并发连接。按窗口收窄后行数降到 2 千以内。
        const recentStart = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10)
        const recent7 = new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10)

        // etf_daily_data 必须分片查：PostgREST 单次最多返回 1000 行（db-max-rows），
        // 34 只 × 42 个交易日 ≈ 1400 行会被静默截断，且砍掉的是最早那几天 ——
        // 结果是「近 30 个交易日最低收盘」实际只覆盖 28～29 天，各只 ETF 边界还不齐。
        // 按 12 只一组切分，每组 ≤ 900 行，稳定拿满窗口。
        const dailyChunks: string[][] = []
        for (let i = 0; i < symbols.length; i += 12) dailyChunks.push(symbols.slice(i, i + 12))

        // 并行：日线分片 + 指标 + 信号 + 指数估值 + butterworth_fit 最新日期
        const [dailyResults, indicatorsRes, signalsRes, indexRes, fitLatestRes] = await Promise.all([
          Promise.all(dailyChunks.map(chunk =>
            supabase.from('etf_daily_data').select('*').in('symbol', chunk)
              .gte('trade_date', recentStart).order('trade_date', { ascending: false }).limit(900)
          )),
          supabase.from('etf_indicators').select('*').in('symbol', symbols)
            .gte('trade_date', recent7).order('trade_date', { ascending: false }).limit(3000),
          supabase.from('etf_claw_signals').select('*').in('symbol', symbols)
            .gte('trade_date', recent7).order('trade_date', { ascending: false }).limit(3000),
          indexCodes.length > 0
            ? supabase.from('etf_tracked_index_history').select('*').in('index_code', indexCodes)
                .gte('trade_date', recentStart).order('trade_date', { ascending: false }).limit(3000)
            : Promise.resolve({ data: [], error: null }),
          supabase.from('etf_butterworth_fit').select('trade_date')
            .order('trade_date', { ascending: false }).limit(1).single()
        ])

        const dailyFail = dailyResults.find(r => r.error)
        if (dailyFail?.error) throw dailyFail.error
        const dailyData = dailyResults.flatMap(r => r.data || [])
        console.log('ETF daily data:', dailyData.length)

        const symbolDatePriceMap = new Map<string, Map<string, number>>()
        dailyData.forEach(d => {
          if (d.close == null) return
          let inner = symbolDatePriceMap.get(d.symbol)
          if (!inner) {
            inner = new Map()
            symbolDatePriceMap.set(d.symbol, inner)
          }
          inner.set(d.trade_date, d.close)
        })
        setPriceByDateMap(symbolDatePriceMap)

        const { data: indicatorsData, error: indicatorsErr } = indicatorsRes
        if (indicatorsErr) throw indicatorsErr
        console.log('ETF indicators:', indicatorsData)

        const { data: signalsData, error: signalsErr } = signalsRes
        if (signalsErr) throw signalsErr
        console.log('ETF signals:', signalsData)

        // butterworth_fit：基于最新日期查最近 7 天数据，确保覆盖所有 symbol 的最新值
        let fitData: { symbol: string; trade_date: string; trend_signal: string | null }[] = []
        if (!fitLatestRes.error && fitLatestRes.data?.trade_date) {
          const latestFitDate = new Date(fitLatestRes.data.trade_date)
          latestFitDate.setDate(latestFitDate.getDate() - 7)
          const sevenDaysAgo = latestFitDate.toISOString().split('T')[0]
          const { data: fitRecent, error: fitErr } = await supabase
            .from('etf_butterworth_fit')
            .select('symbol,trade_date,trend_signal')
            .in('symbol', symbols)
            .gte('trade_date', sevenDaysAgo)
            .order('trade_date', { ascending: false })
          if (fitErr) throw fitErr
          fitData = fitRecent || []
        }
        console.log('Butterworth fit data:', fitData)

        let indexValuations: EtfTrackedIndexHistory[] = []
        if (indexCodes.length > 0 && indexRes) {
          const { data: indexData, error: indexErr } = indexRes
          if (indexErr) throw indexErr
          indexValuations = (indexData as EtfTrackedIndexHistory[]) || []
          console.log('Index valuations:', indexData)
        }

        // 为每个ETF整理最新数据（列表页只需要最新数据，历史数据在详情页按需加载）
        const latestDaily = new Map<string, EtfDailyData>()
        const latestIndicators = new Map<string, EtfIndicators>()
        const latestSignal = new Map<string, EtfClawSignal>()
        const latestIndexValuation = new Map<string, EtfTrackedIndexHistory>()
        const latestTrendSignal = new Map<string, string | null>()

        dailyData?.forEach(d => {
          if (!latestDaily.has(d.symbol)) {
            latestDaily.set(d.symbol, d)
          }
        })

        indicatorsData?.forEach(i => {
          if (!latestIndicators.has(i.symbol)) {
            latestIndicators.set(i.symbol, i)
          }
        })

        signalsData?.forEach(s => {
          if (!latestSignal.has(s.symbol)) {
            latestSignal.set(s.symbol, s)
          }
        })

        indexValuations?.forEach(v => {
          if (!latestIndexValuation.has(v.index_code)) {
            latestIndexValuation.set(v.index_code, v)
          }
        })

        fitData?.forEach(f => {
          if (!latestTrendSignal.has(f.symbol)) {
            latestTrendSignal.set(f.symbol, f.trend_signal ?? null)
          }
        })

        etfsWithData = etfInfo.map(e => ({
          ...e,
          latest_daily: latestDaily.get(e.symbol),
          latest_indicator: latestIndicators.get(e.symbol),
          latest_signal: latestSignal.get(e.symbol),
          latest_index_valuation: e.tracking_index_code ? latestIndexValuation.get(e.tracking_index_code) : undefined,
          latest_trend_signal: latestTrendSignal.get(e.symbol) ?? null,
          // 历史数据在详情页按需加载，列表页不存储
          daily_data: undefined,
          indicators: undefined,
          signals: undefined,
          butterworth_fit: undefined
        }))

        // 设置最新日期
        if (dailyData && dailyData.length > 0) {
          setLatestDate(dailyData[0].trade_date)
        }
      }

      // 如果还没有日期，从宏观指标中获取
      if (!latestDate) {
        if (chinaData && chinaData.length > 0) {
          setLatestDate(chinaData[0].date)
        } else if (fredData && fredData.length > 0) {
          setLatestDate(fredData[0].date)
        }
      }

      setEtfs(etfsWithData)
      console.log('完成！ETF列表:', etfsWithData)

    } catch (err: any) {
      console.error('Error fetching ETF data:', err)
      setError(err?.message || String(err))
    } finally {
      setLoading(false)
    }
  }

  const toggleFocus = async (symbol: string) => {
    try {
      const etf = etfs.find(e => e.symbol === symbol)
      if (!etf) return
      const newFocused = !etf.is_focused
      const { error } = await supabase
        .from('etf_info')
        .update({ is_focused: newFocused, updated_at: new Date().toISOString() })
        .eq('symbol', symbol)
      if (error) throw error
      // 本地更新
      setEtfs(prev => prev.map(e =>
        e.symbol === symbol ? { ...e, is_focused: newFocused } : e
      ))
    } catch (err) {
      console.error('切换重点跟踪失败:', err)
      alert('操作失败，请重试')
    }
  }

  return {
    etfs,
    priceByDateMap,
    chinaIndicators,
    fredIndicators,
    marketIndicators,
    chinaIndicatorSeries,
    globalIndicatorSeries,
    fearGreedSeries,
    momentumSignals,
    latestDate,
    loading,
    error,
    refresh: fetchAllData,
    toggleFocus
  }
}
