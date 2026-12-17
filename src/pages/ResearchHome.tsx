import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FileText, Zap, StickyNote, RefreshCw, CloudOff, ChevronRight, ChevronDown, TrendingUp, Flame, Building2, Layers, X } from 'lucide-react'
import { INDUSTRY_DATA, TREE, isStage, treeLeaves, type TreeItem, type TreeStage } from '../research/data'
import { useIntel, useCloudCompanies, parseList, INTEL_RETENTION_DAYS, type CloudNote, type CompanyRecord } from '../research/api'
import { fmtDate } from '../research/format'
import { CompanyTable } from './ResearchCompanies'
import { InvestorBoard } from './ResearchInvestors'
import { aggregateInvestors } from '../research/investors'
import { useWatchlist } from '../research/watchlist'
import { useStockContext } from '../context/StockContext'
import NotesPanel from '../components/NotesPanel'
import { useAuth } from '../context/AuthContext'

type TabType = 'reports' | 'events'
/** 顶层 tab 顺序即展示顺序：行业情报 → 研究笔记 → 企业名单 → 投资机构 */
type MainTab = 'intel' | 'notes' | 'companies' | 'investors'

const REPORT_TAB: Record<TabType, string> = {
  reports: '研究报告', events: '重大事件',
}

// 细分环节国产化率标记：高=绿 / 中=琥珀 / 低=红（低=卡脖子风险警示）
type LocalRate = '高' | '中' | '低'
const LOCAL_PILL: Record<LocalRate, string> = {
  '高': 'bg-green-50 text-green-700',
  '中': 'bg-amber-50 text-amber-700',
  '低': 'bg-red-50 text-red-700',
}

// 资本关注热度：一级/二级各 0-100，按 85 / 70 / 55 / 40 分档给色
type HeatTier = 'hot' | 'warm' | 'mild' | 'cool' | 'cold'
const HEAT_TIER_OF = (n: number): HeatTier =>
  n >= 85 ? 'hot' : n >= 70 ? 'warm' : n >= 55 ? 'mild' : n >= 40 ? 'cool' : 'cold'
const HEAT_PILL: Record<HeatTier, string> = {
  hot: 'bg-red-50 text-red-700',
  warm: 'bg-orange-50 text-orange-700',
  mild: 'bg-amber-50 text-amber-700',
  cool: 'bg-sky-50 text-sky-700',
  cold: 'bg-gray-100 text-gray-600',
}
const HEAT_BAR: Record<HeatTier, string> = {
  hot: 'bg-red-500',
  warm: 'bg-orange-400',
  mild: 'bg-amber-400',
  cool: 'bg-sky-400',
  cold: 'bg-gray-300',
}
const heatTierLabel = (n: number): string =>
  n >= 85 ? '炙热' : n >= 70 ? '活跃' : n >= 55 ? '温和' : n >= 40 ? '偏冷' : '冷清'

/** 详情区的双维度热度条 */
const HeatBar: React.FC<{ label: string; value: number; note?: string }> = ({ label, value, note }) => {
  const tier = HEAT_TIER_OF(value)
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="w-16 shrink-0 text-[11px] text-gray-500">{label}</span>
        <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
          <div className={`h-full rounded-full ${HEAT_BAR[tier]}`} style={{ width: `${value}%` }} />
        </div>
        <span className="w-14 shrink-0 text-right text-[11px] font-semibold text-gray-700 tabular-nums">
          {value}
          <span className="ml-1 font-normal text-gray-400">{heatTierLabel(value)}</span>
        </span>
      </div>
      {note && <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">{note}</p>}
    </div>
  )
}

/** 软筛选：环节/细分层级下，未标注 seg/sub 的条目仍可见；未标注行业的条目也一律可见，避免归属缺失导致彻底不可见 */
function softMatch(itemIndustry: string | null, itemSeg: string | null, itemSub: string | null,
                   industry: string | null, seg: string | null, sub: string | null): boolean {
  if (industry && itemIndustry && itemIndustry !== industry) return false
  if (seg) {
    if (itemSeg && itemSeg !== seg) return false
    if (sub && itemSub && itemSub !== sub) return false
  }
  return true
}

const ResearchHome: React.FC = () => {
  const { reports, events, notes, cloudOk, loading, refresh, cutoff } = useIntel()
  const { companies: cloudCompanies, loading: coLoading, refresh: coRefresh, quoteDate } = useCloudCompanies()
  const watch = useWatchlist()
  const { refresh: refreshStocks } = useStockContext()
  const toggleWatch = async (c: CompanyRecord) => {
    const r = await watch.toggle(c)
    if (!r.error) refreshStocks()
    return r
  }
  const { isAuthenticated } = useAuth()

  // 选中状态放 URL 参数：ind / seg / sub / mt(顶层tab: intel|notes|companies) / tab(情报子tab)
  // 从企业详情返回时由浏览器历史原样恢复（含企业名单 tab 与范围）
  const [searchParams, setSearchParams] = useSearchParams()
  const industry = searchParams.get('ind')
  const seg = searchParams.get('seg')
  const stage = searchParams.get('stage')
  const sub = searchParams.get('sub')
  const mainTab: MainTab =
    searchParams.get('mt') === 'companies' ? 'companies'
    : searchParams.get('mt') === 'notes' ? 'notes'
    : searchParams.get('mt') === 'investors' ? 'investors'
    : 'intel'
  const tab: TabType = (['reports', 'events'] as TabType[]).includes(searchParams.get('tab') as TabType)
    ? (searchParams.get('tab') as TabType) : 'reports'

  // 兼容旧链接：研究笔记曾是情报子 tab（tab=notes），自动迁到顶层笔记 tab
  useEffect(() => {
    if (searchParams.get('tab') === 'notes') patchParams({ mt: 'notes', tab: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  // 兼容旧链接：AI for Science 曾是独立环节（seg=ai-science），现改为「AI 应用」下的分组层，
  // 旧链接自动改写成 seg=ai-app&stage=ai-science，保持 sub 不变
  useEffect(() => {
    const s = searchParams.get('seg')
    if (!s) return
    const isSeg = Object.values(INDUSTRY_DATA).some(ind => ind.segs.some(x => x.id === s))
    if (isSeg) return
    for (const [indId, ind] of Object.entries(INDUSTRY_DATA)) {
      for (const item of ind.segs) {
        const hit = (TREE[item.id] ?? []).find(x => isStage(x) && (x as TreeStage).id === s)
        if (hit) {
          patchParams({ ind: indId, seg: item.id, stage: s })
          // 左侧树同步展开到该分组，避免重定向后仍停在一级行业
          setExpandedInds([indId]); setExpandedSeg(item.id); setExpandedStage(s)
          return
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const patchParams = useCallback((patch: Record<string, string | null>) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      for (const [k, v] of Object.entries(patch)) {
        if (v == null || v === '') next.delete(k)
        else next.set(k, v)
      }
      return next
    }, { replace: true })
  }, [setSearchParams])

  // 展开状态（纯视觉）与选中状态（驱动右侧内容）分离：
  // 再点同一行业/环节只收起子列表，选中范围保持不变
  // 默认只展开当前选中的行业，没有选中时展开第一个行业（保持首次进入有内容可看）；
  // 其余行业收起，六个行业能在一屏内放下，需要时手动点开
  const [expandedInds, setExpandedInds] = useState<string[]>(() => {
    const only = searchParams.get('ind')
    if (only && INDUSTRY_DATA[only]) return [only]
    const first = Object.keys(INDUSTRY_DATA)[0]
    return first ? [first] : []
  })
  const [expandedSeg, setExpandedSeg] = useState<string | null>(() => searchParams.get('seg'))
  const [expandedStage, setExpandedStage] = useState<string | null>(() => searchParams.get('stage'))
  // 移动端：产业链树以全屏抽屉呈现（桌面端始终显示在左侧栏，不受此状态影响）
  const [treeOpen, setTreeOpen] = useState(false)

  // URL 里的层级若不在当前展开路径上（刷新 / 从详情页回退 / 手动改地址），把树同步展开到该层
  useEffect(() => {
    if (!industry) return
    setExpandedInds(e => (e.includes(industry) ? e : [industry]))
    if (seg) setExpandedSeg(s => (s === seg ? s : seg))
    if (stage) setExpandedStage(s => (s === stage ? s : stage))
  }, [industry, seg, stage])

  // 切换层级时清下级选择
  const pickIndustry = (id: string | null) => {
    // 点击行业：右侧始终切换到该行业范围（清 seg/stage/sub）；再次点击同一行业仅切换环节列表展开/收起
    if (!id) { patchParams({ ind: null, seg: null, stage: null, sub: null }); setExpandedInds([]); setExpandedSeg(null); setExpandedStage(null); return }
    patchParams({ ind: id, seg: null, stage: null, sub: null })
    // 手风琴：同时只展开一个行业（点已展开的那个则全部收起），保证六个行业始终一屏可见
    setExpandedInds(e => (e.length === 1 && e[0] === id ? [] : [id]))
    setExpandedSeg(null)
    setExpandedStage(null)
  }
  const pickSeg = (id: string | null) => {
    // 点击环节：右侧始终切换到该环节范围（清 stage/sub）；再次点击同一环节仅切换子列表展开/收起
    if (!id) { patchParams({ seg: null, stage: null, sub: null }); setExpandedSeg(null); setExpandedStage(null); return }
    // 移动端选中即收起抽屉（桌面端 treeOpen 恒为 false，此处为无操作）
    setTreeOpen(false)
    patchParams({ seg: id, stage: null, sub: null })
    setExpandedSeg(e => (seg === id ? (e === id ? null : id) : id))
    setExpandedStage(null)
  }
  const pickStage = (id: string | null) => {
    // 点击工艺阶段（仅带中间层的环节，如半导体设备）：右侧切到该阶段范围（清 sub）；再次点击仅切换设备种类展开/收起
    if (!id) { patchParams({ stage: null, sub: null }); setExpandedStage(null); return }
    setTreeOpen(false)
    patchParams({ stage: id, sub: null })
    setExpandedStage(e => (stage === id ? (e === id ? null : id) : id))
  }
  // 细分点击：默认跳到企业名单；已在投资机构 tab 时留在机构视图，看该细分的机构榜
  const pickSub = (name: string) => { setTreeOpen(false); patchParams({ sub: name, mt: mainTab === 'investors' ? 'investors' : 'companies' }) }

  useEffect(() => { document.title = '行业研究 · 涛哥投研工作室' }, [])

  const segInfo = useMemo(() => {
    if (!industry) return null
    const ind = INDUSTRY_DATA[industry]
    if (!ind) return null
    return { industryName: ind.name, industryDetail: ind.detail ?? null, seg: ind.segs.find(s => s.id === seg) ?? null }
  }, [industry, seg])

  // 当前选中细分（leaf）：分组环节先展平各工艺阶段
  const subInfo = useMemo(() => {
    if (!seg || !sub) return null
    return treeLeaves(seg).find(s => s.name === sub) ?? null
  }, [seg, sub])

  // 当前选中的中间层（工艺阶段 / 分组细分，如半导体设备的前道、算力硬件的光模块 / 光器件）
  const stageInfo = useMemo(() => {
    if (!seg || !stage) return null
    const hit = TREE[seg]?.find(x => isStage(x) && x.id === stage)
    return hit && isStage(hit) ? (hit as TreeStage) : null
  }, [seg, stage])

  /** 当前环节允许的 seg 取值：环节自身 + 其下细分 id。
      像「AI 应用」这样的环节，公司记录直接挂在细分 key 上（ai-coding / ai-edu ...），
      所以环节层级要同时接受这些细分 key，否则筛出来是空的。 */
  const segKeys = useMemo(() => {
    if (!seg || !industry) return null
    const s = INDUSTRY_DATA[industry]?.segs.find(x => x.id === seg)
    if (!s?.subs?.length) return null
    return new Set<string>([seg, ...s.subs.map(t => t.id)])
  }, [industry, seg])

  /** 范围企业池（口径同原工作台 currentCompanies）：
      行业过滤 → 环节按 c.seg（含该环节下的细分 id）→ 中间层按并集 → 细分按 TREE 名单精确匹配公司名。
      选了细分时以 TREE 名单为准：同一家公司可能被列在多个细分下（如金山办公既在
      AI 编程又在 AI 办公），而 c.seg 只能取一个值，此时再用 seg 卡会误杀。
      分支顺序不可调换：sub > stage（中间层）> 环节，保证细分精确名单不被中间层的并集覆盖。 */
  const scopePool = useMemo(() => {
    let list = cloudCompanies
    if (seg && sub) {
      // 细分名单是权威口径，此时不再按行业过滤：一家公司记录只有一个 industry/seg，
      // 但可能被挂到别的行业节点下（光迅科技归量子、东山精密归 PCB、芯速联归半导体设计），
      // 先按行业卡会把它们从名单里误杀，导致左侧显示 13 家、右侧只剩 9 家。
      const names = subInfo?.companies ?? []
      // 细分名单以本地 TREE 为准；同时兼容云端 data.sub 精确匹配，
      // 让「公司细分归属」可只写库（如空间推进的专业推进供应商），无需改本地代码。
      list = list.filter(c => names.includes(c.name) || (!!c.sub && c.sub === sub))
    } else if (seg && stageInfo) {
      // 中间层级：该阶段下全部子细分企业并集去重（同一家公司可出现在多个子细分里，如新凯来）
      const names = new Set(stageInfo.leaves.flatMap(l => l.companies ?? []))
      list = list.filter(c => names.has(c.name))
    } else if (seg && (TREE[seg] ?? []).some(isStage)) {
      // 环节级、且该环节含中间层（算力硬件 / 半导体设备）：取全部细分名单的并集，
      // 同样不按行业卡——光模块五段里的公司多挂在 semiconductor/quantum 下。
      const names = new Set(treeLeaves(seg).flatMap(l => l.companies ?? []))
      list = list.filter(c => names.has(c.name) || c.seg === seg)
    } else {
      if (industry) list = list.filter(c => c.industry === industry)
      if (seg) list = list.filter(c => (segKeys ? !!c.seg && segKeys.has(c.seg) : c.seg === seg))
    }
    return list
  }, [cloudCompanies, industry, seg, stage, sub, subInfo, stageInfo, segKeys])

  const filteredReports = useMemo(() =>
    reports.filter(r => softMatch(r.industry, r.seg, r.sub, industry, seg, sub)),
    [reports, industry, seg, sub])

  const filteredEvents = useMemo(() =>
    events.filter(e => softMatch(e.industry, e.seg, e.sub, industry, seg, sub)),
    [events, industry, seg, sub])

  // 研究笔记 = 行业归属命中（软筛选）∪ 关联企业命中范围企业池（行业 + 企业两类笔记都进列表）
  const scopeCompanyNames = useMemo(() => new Set(scopePool.map(c => c.name)), [scopePool])
  const filteredNotes = useMemo(() =>
    notes.filter(n =>
      softMatch(n.industry, n.seg, n.sub, industry, seg, sub) ||
      parseList(n.companies).some(c => scopeCompanyNames.has(c))),
    [notes, industry, seg, sub, scopeCompanyNames])

  /** 笔记卡片上展示的产业链节点标签（半导体 · 设备 · 晶圆制造） */
  const nodeLabelOf = useCallback((n: CloudNote): string | null => {
    const parts: string[] = []
    const ind = n.industry ? INDUSTRY_DATA[n.industry] : null
    if (ind?.name) parts.push(ind.name)
    if (n.seg) {
      // 笔记的 seg 可能写到细分 id（ai-coding / ai-science），先查环节再查细分
      const segName = ind?.segs.find(s => s.id === n.seg)?.name
        ?? ind?.segs.flatMap(s => s.subs ?? []).find(t => t.id === n.seg)?.name
        ?? n.seg
      parts.push(segName)
    }
    if (n.sub) parts.push(n.sub)
    return parts.length ? parts.join(' · ') : null
  }, [])

  const counts = useMemo(() => ({
    reports: filteredReports.length,
    events: filteredEvents.length,
    notes: filteredNotes.length,
  }), [filteredReports, filteredEvents, filteredNotes])

  /** 顶部 tab 的 DOM 引用：窄屏横向滚动时把选中项滚进可视区 */
  const tabRefs = useRef<Record<MainTab, HTMLButtonElement | null>>({ intel: null, notes: null, companies: null, investors: null })
  useEffect(() => {
    tabRefs.current[mainTab]?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [mainTab])

  /** 当前产业链范围内的机构家数（tab 角标）。范围没变时只算一次；类型判定用全池，避免跨范围不一致 */
  const investorCount = useMemo(
    () => aggregateInvestors(scopePool, cloudCompanies).length,
    [scopePool, cloudCompanies])

  const listData = [
    { key: 'reports' as const, list: filteredReports },
    { key: 'events' as const, list: filteredEvents },
  ]
  const current = listData.find(d => d.key === tab)!

  const scopeLabel = !industry ? '全部'
    : !seg ? (INDUSTRY_DATA[industry]?.name ?? industry)
    : sub ? sub
    : stageInfo ? stageInfo.name
    : (segInfo?.seg?.name ?? seg)

  const scopeChainLabel = [
    industry ? INDUSTRY_DATA[industry]?.name : null,
    segInfo?.seg?.name,
    stageInfo?.name,
    sub,
  ].filter(Boolean).join(' · ')

  return (
    <div className="flex flex-col md:flex-row gap-4">
      {/* 移动端：当前路径条，点开全屏产业链抽屉 */}
      <button
        type="button"
        onClick={() => setTreeOpen(true)}
        className="md:hidden sticky top-0 z-20 flex items-center gap-2 w-full px-3 py-2.5 bg-white rounded-xl border border-gray-100 shadow-sm text-left"
      >
        <Layers className="h-4 w-4 text-blue-600 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-sm text-gray-800">
          <span className="text-gray-400">{segInfo?.industryName || '全部行业'}</span>
          {segInfo?.seg && <span className="text-gray-400"> › </span>}
          {segInfo?.seg && <b className="font-medium">{segInfo.seg.name}</b>}
          {stageInfo && <span className="text-gray-400"> › {stageInfo.name}</span>}
        </span>
        <span className="shrink-0 text-xs text-blue-600">切换</span>
        <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" />
      </button>

      {/* 桌面端：左侧产业链目录树常驻（行业 → 环节 → 细分） */}
      <aside className="hidden md:block w-60 shrink-0">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-4">
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="text-sm font-bold text-gray-800">产业链图谱</div>
            <div className="text-xs text-gray-400 mt-0.5">行业 → 环节 → 细分</div>
          </div>
          <IndustryTree
            navClass="py-1 max-h-[calc(100vh-5rem)] overflow-y-auto text-sm"
            industry={industry} seg={seg} stage={stage} sub={sub}
            expandedInds={expandedInds} expandedSeg={expandedSeg} expandedStage={expandedStage}
            pickIndustry={pickIndustry} pickSeg={pickSeg} pickStage={pickStage} pickSub={pickSub}
          />
        </div>
      </aside>

      {/* 移动端：全屏抽屉（选中环节后自动关闭） */}
      {treeOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-white flex flex-col">
          <div className="flex items-center gap-2 h-14 px-4 border-b border-gray-100 shrink-0">
            <Layers className="h-4 w-4 text-blue-600" />
            <span className="font-semibold text-gray-900">产业链图谱</span>
            <button
              onClick={() => setTreeOpen(false)}
              className="ml-auto p-2 -mr-2 text-gray-400 active:text-gray-600"
              aria-label="关闭"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <IndustryTree
            navClass="py-1 overflow-y-auto text-sm flex-1"
            industry={industry} seg={seg} stage={stage} sub={sub}
            expandedInds={expandedInds} expandedSeg={expandedSeg} expandedStage={expandedStage}
            pickIndustry={pickIndustry} pickSeg={pickSeg} pickStage={pickStage} pickSub={pickSub}
          />
          <div className="shrink-0 px-4 pt-2 pb-[calc(12px+env(safe-area-inset-bottom))] border-t border-gray-100">
            <button
              onClick={() => setTreeOpen(false)}
              className="w-full h-11 rounded-xl bg-gray-100 text-gray-700 text-sm font-medium active:bg-gray-200"
            >
              收起
            </button>
          </div>
        </div>
      )}

      {/* 右侧：顶层两分页（行业情报 / 企业名单）——口径与原工作台一致 */}
      <div className="flex-1 min-w-0">
        {/* 当前范围卡 */}
        {segInfo && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-5 py-4 mb-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-gray-500">{segInfo.industryName}</span>
              {segInfo.seg && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                  <span className="font-semibold text-gray-800">{segInfo.seg.name}</span>
                  {segInfo.seg.heat && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-50 text-purple-700">{segInfo.seg.heat}</span>}
                  {segInfo.seg.trend && <span className="text-xs text-gray-400">{segInfo.seg.trend}</span>}
                </>
              )}
              {stageInfo && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                  <span className="font-semibold text-gray-800">{stageInfo.name}</span>
                </>
              )}
              {subInfo && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                  <span className="font-semibold text-gray-800">{subInfo.name}</span>
                  {subInfo.local && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${LOCAL_PILL[subInfo.local]}`}
                      title={`国产化率：${subInfo.local}`}
                    >国产化率 {subInfo.local}</span>
                  )}
                  {subInfo.capital && (
                    <>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${HEAT_PILL[HEAT_TIER_OF(subInfo.capital.primary)]}`}
                        title="一级市场融资热度（0-100）"
                      >一级热度 {subInfo.capital.primary}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${HEAT_PILL[HEAT_TIER_OF(subInfo.capital.secondary)]}`}
                        title="二级市场估值热度（0-100）"
                      >二级热度 {subInfo.capital.secondary}</span>
                    </>
                  )}
                </>
              )}
            </div>
            <p className="text-[13px] text-gray-600 mt-2 leading-relaxed">
              {subInfo
                ? (subInfo.detail || subInfo.desc)
                : stageInfo
                  ? (stageInfo.detail || stageInfo.desc)
                  : segInfo.seg
                    ? (segInfo.seg.detail || segInfo.seg.summary)
                    : segInfo.industryDetail}
            </p>

            {/* 资本关注热度（仅细分 leaf 级有数据）：一级/二级双维度 + 资金动向 + 资本焦点 */}
            {subInfo?.capital && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-1.5 mb-2">
                  <TrendingUp className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-xs font-semibold text-gray-700">资本关注热度</span>
                  <span className="text-[10px] text-gray-400">一级融资 / 二级估值，各 0-100</span>
                </div>
                <div className="space-y-2.5">
                  <HeatBar label="一级融资" value={subInfo.capital.primary} note={subInfo.capital.primaryNote} />
                  <HeatBar label="二级估值" value={subInfo.capital.secondary} note={subInfo.capital.secondaryNote} />
                </div>
                {subInfo.capital.hotspots && (
                  <div className="mt-3 flex items-start gap-1.5">
                    <Flame className="h-3.5 w-3.5 text-orange-400 shrink-0 mt-0.5" />
                    <span className="text-[11px] text-gray-600 leading-relaxed">
                      <span className="text-gray-400">资本焦点：</span>{subInfo.capital.hotspots}
                    </span>
                  </div>
                )}
                {subInfo.capital.events && subInfo.capital.events.length > 0 && (
                  <ul className="mt-2.5 space-y-1">
                    {subInfo.capital.events.map((ev, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px] text-gray-500 leading-relaxed">
                        <span className="shrink-0 mt-1.5 w-1 h-1 rounded-full bg-gray-300" />
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {/* 顶层 tab：行业情报 → 研究笔记 → 企业名单 → 投资机构（后两者与左侧产业链范围联动） */}
        <div className="flex items-center gap-1 mb-3 overflow-x-auto md:overflow-visible">
          {([
            { key: 'intel', label: '行业情报', count: null, icon: null },
            { key: 'notes', label: '研究笔记', count: `${counts.notes} 条`, icon: <StickyNote className="h-3.5 w-3.5" /> },
            { key: 'companies', label: '企业名单', count: `${scopeLabel} ${scopePool.length} 家`, icon: null },
            { key: 'investors', label: '投资机构', count: `${investorCount} 家`, icon: <Building2 className="h-3.5 w-3.5" /> },
          ] as { key: MainTab; label: string; count: string | null; icon: React.ReactNode }[]).map(t => (
            <button
              key={t.key}
              ref={el => { tabRefs.current[t.key] = el }}
              onClick={() => patchParams({ mt: t.key, inv: null })}
              title={t.key === 'investors' ? '按机构维度统计当前产业链范围内的投资版图' : undefined}
              className={`shrink-0 flex items-center gap-1.5 px-2.5 sm:px-4 py-2 text-[13px] sm:text-sm rounded-lg transition-colors ${
                mainTab === t.key ? 'bg-blue-600 text-white font-medium shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100 shadow-sm'}`}
            >
              {t.icon}{t.label}
              {t.count && <span className="hidden sm:inline text-xs opacity-70">· {t.count}</span>}
            </button>
          ))}
        </div>

        {mainTab === 'companies' && (
          <CompanyTable
            pool={scopePool}
            loading={coLoading}
            canEdit={isAuthenticated && cloudOk}
            onDescSaved={coRefresh}
            quoteDate={quoteDate}
            watch={{ codes: watch.codes, busy: watch.busy || watch.loading, toggle: toggleWatch }}
          />
        )}

        {mainTab === 'notes' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <NotesPanel
              notes={filteredNotes}
              scope={{
                industry, seg, sub,
                companies: [],
                chainLabel: scopeChainLabel,
              }}
              companyOptions={scopePool.map(c => c.name)}
              nodeLabelOf={nodeLabelOf}
              onChanged={refresh}
              readOnly={!cloudOk}
              loading={loading}
            />
          </div>
        )}

        {mainTab === 'investors' && (
          <InvestorBoard
            pool={scopePool}
            allCompanies={cloudCompanies}
            loading={coLoading}
            scopeName={scopeChainLabel || '全部'}
            showSegs={!seg}
            scopeIndustry={industry}
          />
        )}

        {mainTab === 'intel' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            {/* 子 tab */}
            <div className="flex items-center border-b border-gray-100 px-2">
              {(Object.keys(REPORT_TAB) as TabType[]).map(k => (
                <button
                  key={k}
                  onClick={() => patchParams({ tab: k })}
                  className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-1.5 ${
                    tab === k ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  {k === 'reports' && <FileText className="h-4 w-4" />}
                  {k === 'events' && <Zap className="h-4 w-4" />}
                  {REPORT_TAB[k]}
                  <span className="text-xs text-gray-400">{counts[k]}</span>
                </button>
              ))}
              <div className="ml-auto flex items-center gap-2 pr-2">
                <span
                  className="hidden sm:inline text-[11px] text-gray-400 whitespace-nowrap"
                  title={`研报与重大事件只保留最近 ${INTEL_RETENTION_DAYS} 天（${cutoff} 起），更早的已从云端清理`}
                >
                  近 {INTEL_RETENTION_DAYS} 天
                </span>
                {!cloudOk && !loading && (
                  <span className="flex items-center gap-1 text-xs text-amber-600" title="Supabase 未连通，且内置兜底快照已超出保留窗口">
                    <CloudOff className="h-3.5 w-3.5" /> 离线
                  </span>
                )}
                <button
                  onClick={refresh}
                  className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                  title="刷新"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div className="divide-y divide-gray-50">
              {loading && <div className="px-5 py-10 text-center text-sm text-gray-400">加载中...</div>}
              {!loading && current.list.length === 0 && (
                <div className="px-5 py-10 text-center text-sm text-gray-400">
                  该范围近 {INTEL_RETENTION_DAYS} 天暂无内容
                </div>
              )}
              {!loading && tab === 'reports' && filteredReports.map(r => (
                <a key={r.url} href={r.url} target="_blank" rel="noreferrer"
                   className="block px-5 py-3 hover:bg-gray-50">
                  <div className="flex items-baseline gap-3">
                    <span className="text-[13px] text-gray-400 shrink-0">{fmtDate(r.date)}</span>
                    <span className="text-sm text-gray-800 font-medium leading-snug">{r.title}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-gray-400 pl-[76px]">
                    <span>{r.org}</span>
                    {r.rating && <span className="px-1.5 py-0.5 rounded bg-red-50 text-red-600">{r.rating}</span>}
                    {r.rtype && <span>{r.rtype}</span>}
                    {r.researcher && <span>{r.researcher}</span>}
                  </div>
                </a>
              ))}
              {!loading && tab === 'events' && filteredEvents.map(e => (
                <a key={e.url} href={e.url} target="_blank" rel="noreferrer"
                   className="block px-5 py-3 hover:bg-gray-50">
                  <div className="flex items-baseline gap-3">
                    <span className="text-[13px] text-gray-400 shrink-0">{fmtDate(e.date)}</span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 shrink-0">{e.type}</span>
                    <span className="text-sm text-gray-800 font-medium leading-snug">{e.title}</span>
                  </div>
                  {e.summary && <p className="mt-1 text-[13px] text-gray-500 leading-relaxed pl-[76px] line-clamp-2">{e.summary}</p>}
                  {parseList(e.companies).length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1 pl-[76px]">
                      {parseList(e.companies).map(c => (
                        <span key={c} className="text-[11px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">{c}</span>
                      ))}
                    </div>
                  )}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const IndustryTree: React.FC<{
  navClass: string
  industry: string | null
  seg: string | null
  stage: string | null
  sub: string | null
  expandedInds: string[]
  expandedSeg: string | null
  expandedStage: string | null
  pickIndustry: (id: string | null) => void
  pickSeg: (id: string | null) => void
  pickStage: (id: string | null) => void
  pickSub: (name: string) => void
}> = ({ navClass, industry, seg, stage, sub, expandedInds, expandedSeg, expandedStage, pickIndustry, pickSeg, pickStage, pickSub }) => (
  <nav className={navClass}>
            {Object.entries(INDUSTRY_DATA).map(([id, ind]) => (
              <div key={id}>
                <button
                  onClick={() => pickIndustry(id)}
                  className={`w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center justify-between ${industry === id ? 'text-blue-700 font-semibold bg-blue-50' : 'text-gray-700'}`}
                >
                  <span>{ind.name}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                </button>
                {expandedInds.includes(id) && (
                  <div className="bg-gray-50/60">
                    {ind.segs.map(s => {
                      const items = (TREE[s.id] ?? []) as TreeItem[]
                      const leafCount = treeLeaves(s.id).length
                      return (
                        <div key={s.id}>
                          <button
                            onClick={() => pickSeg(s.id)}
                            className={`w-full text-left pl-8 pr-4 py-1.5 text-[13px] hover:bg-gray-100 flex items-center justify-between ${seg === s.id ? 'text-blue-700 font-medium' : 'text-gray-600'}`}
                          >
                            <span className="truncate">{s.name}</span>
                            <span className="shrink-0 flex items-center gap-1.5">
                              {s.heat && <span className="text-[11px] text-gray-400">{s.heat}</span>}
                              {leafCount > 0 && <span className="text-[10px] text-gray-300">{leafCount} 细分</span>}
                            </span>
                          </button>
                          {/* 第三级：细分，或「中间层」（如光模块 / 光器件）——中间层展开后才是第四级 */}
                          {expandedSeg === s.id && items.length > 0 && (
                            <div className="bg-gray-50">
                              {items.map(it => {
                                if (isStage(it)) {
                                  return (
                                    <div key={it.id}>
                                      <button
                                        onClick={() => pickStage(it.id)}
                                        className={`w-full text-left pl-11 pr-4 py-1 text-xs hover:bg-gray-100 flex items-center gap-1.5 ${stage === it.id ? 'text-blue-700 font-semibold' : 'text-gray-600'}`}
                                        title={it.desc || it.name}
                                      >
                                        <span className="truncate">{it.name}</span>
                                        <span className="shrink-0 text-gray-300 ml-auto">{it.leaves.length}</span>
                                      </button>
                                      {/* 第四级：中间层下的细分（点击直达该细分的企业名单） */}
                                      {expandedStage === it.id && it.leaves.length > 0 && (
                                        <div className="bg-gray-100/70">
                                          {it.leaves.map(sb => (
                                            <button
                                              key={sb.name}
                                              onClick={() => pickSub(sb.name)}
                                              className={`w-full text-left pl-16 pr-4 py-1 text-xs hover:bg-gray-200/60 flex items-center gap-1.5 ${sub === sb.name ? 'text-blue-700 font-medium' : 'text-gray-500'}`}
                                              title={sb.desc || sb.name}
                                            >
                                              <span className="truncate">{sb.name}</span>
                                              {sb.companies?.length ? <span className="shrink-0 text-gray-400 ml-auto">{sb.companies.length}</span> : null}
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  )
                                }
                                return (
                                  <button
                                    key={it.name}
                                    onClick={() => pickSub(it.name)}
                                    className={`w-full text-left pl-12 pr-4 py-1 text-xs hover:bg-gray-100 flex items-center gap-1.5 ${sub === it.name ? 'text-blue-700 font-medium' : 'text-gray-500'}`}
                                    title={it.desc || it.name}
                                  >
                                    <span className="truncate">{it.name}</span>
                                    {it.companies?.length ? <span className="shrink-0 text-gray-300 ml-auto">{it.companies.length}</span> : null}
                                  </button>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
  </nav>
)

export default ResearchHome
