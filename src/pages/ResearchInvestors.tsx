import React, { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search, Building2, TrendingUp, Target, ChevronRight, ArrowLeft,
  Flame, CalendarDays, Layers, X,
} from 'lucide-react'
import type { CompanyRecord } from '../research/api'
import { segName, industryLabel } from '../research/chain'
import {
  aggregateInvestors, sortInvestors, investorDeals, monthsAgoKey, fmtMonth,
  ROLE_LABEL, ROLE_CLASS, KIND_LABEL,
  type InvestorAggregate, type InvestorKind, type InvestorSort, type InvestorDeal,
} from '../research/investors'

type KindFilter = 'all' | InvestorKind

const KIND_TABS: [KindFilter, string][] = [
  ['all', '全部'], ['vc', '风险投资'], ['pe', '私募股权'], ['gov', '国资基金'], ['cvc', '产业资本'], ['other', '其他'],
]

const SORTS: { key: InvestorSort; label: string }[] = [
  { key: 'companyCount', label: '投资企业数' },
  { key: 'dealCount', label: '投资笔数' },
  { key: 'leadCount', label: '领投次数' },
  { key: 'recent', label: '近期出手' },
]

const PAGE = 40

/**
 * 投资机构视图（行业研究第四个 tab）。
 *
 * 与左侧产业链联动：外部传入的 pool 已经是「当前行业 / 环节 / 细分」范围内的企业，
 * 这里只在该池子里聚合，因此点半导体看到的就是投半导体最多的机构，
 * 点「半导体设备 › 前道设备」看到的就只统计这一段。
 *
 * 两级结构：机构榜 → 机构详情（投资历史，最近的在最前）。
 * 详情用 URL 参数 inv 记录，刷新 / 返回键都能回到同一家机构。
 */
export const InvestorBoard: React.FC<{
  /** 当前产业链范围内的企业 */
  pool: CompanyRecord[]
  /** 全池（详情页可切到「全部行业」看完整投资历史） */
  allCompanies: CompanyRecord[]
  loading?: boolean
  /** 当前范围中文名，如「半导体」「半导体 · 芯片设计」 */
  scopeName: string
  /** 是否展示每行右侧的环节标签（已选中具体环节时这些标签恒等于范围，属噪音） */
  showSegs?: boolean
  /** 当前选中行业 id；详情页在「全部行业」口径下只给跨行业的记录打行业标签 */
  scopeIndustry?: string | null
}> = ({ pool, allCompanies, loading, scopeName, showSegs = true, scopeIndustry = null }) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const openName = searchParams.get('inv')

  const [q, setQ] = useState('')
  const [kind, setKind] = useState<KindFilter>('all')
  const [sort, setSort] = useState<InvestorSort>('companyCount')
  const [recentOnly, setRecentOnly] = useState(false)
  const [limit, setLimit] = useState(PAGE)

  /** 范围内聚合（榜单口径） */
  const scoped = useMemo(() => aggregateInvestors(pool, allCompanies), [pool, allCompanies])
  /** 全池聚合（详情页「全部行业」口径；无范围时与上者等价，直接复用） */
  const global = useMemo(
    () => (allCompanies === pool ? scoped : aggregateInvestors(allCompanies)),
    [allCompanies, pool, scoped])

  const cutoff12 = useMemo(() => monthsAgoKey(12), [])

  const kindCounts = useMemo(() => {
    const m = new Map<InvestorKind, number>()
    for (const a of scoped) m.set(a.kind, (m.get(a.kind) ?? 0) + 1)
    return m
  }, [scoped])

  const totalDeals = useMemo(() => scoped.reduce((s, a) => s + a.dealCount, 0), [scoped])
  const activeCount = useMemo(() => scoped.filter(a => a.recent12 > 0).length, [scoped])
  const recentDeals = useMemo(() => scoped.reduce((s, a) => s + a.recent12, 0), [scoped])

  const rows = useMemo(() => {
    let list = scoped
    if (kind !== 'all') list = list.filter(a => a.kind === kind)
    if (recentOnly) list = list.filter(a => a.recent12 > 0)
    const kw = q.trim()
    if (kw) list = list.filter(a => (a.name ?? '').includes(kw) || a.hits.some(h => (h.company ?? '').includes(kw)))
    return sortInvestors(list, sort)
  }, [scoped, kind, recentOnly, q, sort])

  /** 当前打开的机构：范围内与全池两份都取，详情页要能切换口径 */
  const openScoped = openName ? scoped.find(a => a.name === openName) ?? null : null
  const openGlobal = openName ? global.find(a => a.name === openName) ?? null : null
  const openAgg = openGlobal ?? openScoped

  const setInv = (name: string | null) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      if (name) next.set('inv', name)
      else next.delete('inv')
      return next
    }, { replace: name == null })
    setLimit(PAGE)
  }

  if (openName && openAgg) {
    return (
      <InvestorDetail
        agg={openAgg}
        scoped={openScoped}
        scopeName={scopeName}
        scopeIndustry={scopeIndustry}
        onBack={() => setInv(null)}
      />
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      {/* 概览：范围 + 总量，点明「这是当前产业链范围内的统计」 */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <Building2 className="h-4 w-4 text-blue-600 self-center" />
          <h3 className="text-sm font-bold text-gray-800">投资机构</h3>
          <span className="text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">{scopeName}</span>
          <span className="text-xs text-gray-400">
            {pool.length} 家企业范围内，<b className="text-gray-600">{scoped.length}</b> 家机构、
            <b className="text-gray-600">{totalDeals}</b> 笔投资
          </span>
        </div>
        <p className="mt-1.5 text-[12px] text-gray-500 leading-relaxed">
          <Flame className="inline h-3.5 w-3.5 -mt-0.5 mr-1 text-orange-400" />
          近 12 个月（{cutoff12} 起）有出手的机构 <b className="text-gray-700">{activeCount}</b> 家、
          合计 <b className="text-gray-700">{recentDeals}</b> 笔。点机构名可看完整投资历史，最近的排在最前。
        </p>
      </div>

      {/* 筛选 */}
      <div className="px-4 sm:px-5 py-2.5 border-b border-gray-100 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-gray-400 mr-0.5">机构类型</span>
          {KIND_TABS.map(([k, label]) => (
            <button
              key={k}
              onClick={() => { setKind(k); setLimit(PAGE) }}
              className={`px-2.5 py-1 text-xs rounded-lg transition-colors ${
                kind === k ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              {label}
              {k !== 'all' && <span className="text-[10px] text-gray-400 ml-1">{kindCounts.get(k as InvestorKind) ?? 0}</span>}
            </button>
          ))}
          <button
            onClick={() => { setRecentOnly(v => !v); setLimit(PAGE) }}
            className={`ml-1 flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border transition-colors ${
              recentOnly
                ? 'bg-red-50 text-red-600 border-red-100 font-medium'
                : 'text-gray-500 border-gray-200 hover:bg-gray-50'}`}
            title={`只看近 12 个月（${cutoff12} 起）有新投资的机构`}
          >
            <Flame className="h-3 w-3" />近 12 月有出手
            {recentOnly && <X className="h-3 w-3" />}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-gray-400 mr-0.5">排序</span>
          {SORTS.map(s => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={`px-2.5 py-1 text-xs rounded-lg transition-colors ${
                sort === s.key ? 'bg-gray-800 text-white font-medium' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              {s.label}
            </button>
          ))}
          <div className="relative ml-auto">
            <Search className="h-3.5 w-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={e => { setQ(e.target.value); setLimit(PAGE) }}
              placeholder="搜索机构 / 企业"
              className="pl-8 pr-3 py-1 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 w-36 sm:w-44"
            />
          </div>
        </div>
      </div>

      {/* 榜尾计数 */}
      <div className="flex items-center gap-2 px-5 py-2 border-b border-gray-50 text-[11px] text-gray-400">
        <span>{rows.length} 家机构</span>
        <span className="text-gray-300">·</span>
        <span>企业数 = 该机构出现在多少家企业的融资名单里</span>
      </div>

      {loading && scoped.length === 0 && (
        <div className="py-16 text-center text-sm text-gray-400">加载中...</div>
      )}
      {!loading && rows.length === 0 && (
        <div className="py-16 text-center text-sm text-gray-400">该范围下没有匹配的机构</div>
      )}

      <div className="divide-y divide-gray-50">
        {rows.slice(0, limit).map((a, i) => (
          <InvestorRow key={a.name} agg={a} rank={i + 1} showSegs={showSegs} onClick={() => setInv(a.name)} />
        ))}
      </div>

      {rows.length > limit && (
        <div className="px-5 py-3 border-t border-gray-50">
          <button
            onClick={() => setLimit(l => l + PAGE * 2)}
            className="w-full py-2 text-xs text-gray-500 hover:text-blue-700 hover:bg-blue-50/60 rounded-lg transition-colors"
          >
            还有 {rows.length - limit} 家，点击加载更多
          </button>
        </div>
      )}
    </div>
  )
}

/** 榜单一行：机构名 + 规模 + 最近出手时间；近期有出手的用红点/红标签提示 */
const InvestorRow: React.FC<{ agg: InvestorAggregate; rank: number; showSegs: boolean; onClick: () => void }> = ({ agg, rank, showSegs, onClick }) => {
  const hot = agg.recent12 > 0
  const segLabels = [...new Set(agg.segs.map(segName))]
  const fresh = (agg.lastDate ?? '') >= monthsAgoKey(3)
  return (
    <button onClick={onClick} className="w-full px-4 sm:px-5 py-2.5 text-left hover:bg-gray-50/70 transition-colors flex items-center gap-3">
      <span className="w-5 shrink-0 text-right text-[11px] text-gray-300 tabular-nums">{rank}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="truncate text-[13px] font-semibold text-gray-800">{agg.name}</span>
          <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{KIND_LABEL[agg.kind]}</span>
          {hot && (
            <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded font-medium ${fresh ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
              近12月 {agg.recent12} 笔
            </span>
          )}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-500">
          <span className="flex items-center gap-1">
            <Building2 className="h-3 w-3 text-gray-300" />
            <b className="text-gray-700 tabular-nums font-medium">{agg.companyCount}</b> 家
          </span>
          <span className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-gray-300" />
            <b className="text-gray-700 tabular-nums font-medium">{agg.dealCount}</b> 笔
          </span>
          {agg.leadCount > 0 && (
            <span className="flex items-center gap-1 text-indigo-700">
              <Target className="h-3 w-3" />领投 <b className="tabular-nums font-medium">{agg.leadCount}</b>
            </span>
          )}
          <span className={`flex items-center gap-1 ${hot ? 'text-gray-600' : 'text-gray-400'}`}>
            <CalendarDays className="h-3 w-3 text-gray-300" />
            最近 {agg.lastDate ? fmtMonth(agg.lastDate) : '未披露'}
          </span>
        </span>
      </span>
      {showSegs && (
        <span className="hidden lg:flex flex-wrap gap-1 shrink-0 max-w-[260px] justify-end">
          {/* 按中文名去重：细分 id 与父环节可能指向同一名字（ai-app 与 ai-coding 都显示「AI 应用」） */}
          {segLabels.slice(0, 3).map(s => (
            <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-sky-50 text-sky-700">{s}</span>
          ))}
          {segLabels.length > 3 && <span className="text-[10px] text-gray-400 self-center">+{segLabels.length - 3}</span>}
        </span>
      )}
      <ChevronRight className="h-4 w-4 text-gray-300 shrink-0" />
    </button>
  )
}

/** 机构详情：规模、出手节奏、投资历史（日期倒序，年分节） */
const InvestorDetail: React.FC<{
  agg: InvestorAggregate
  /** 当前产业链范围下的同一机构（可能为 null，如跨行业机构） */
  scoped: InvestorAggregate | null
  scopeName: string
  scopeIndustry: string | null
  onBack: () => void
}> = ({ agg, scoped, scopeName, scopeIndustry, onBack }) => {
  // 口径切换只在「范围内 / 全部」口径确有差异时出现，避免两个数字一样的无效开关
  const hasScope = scopeName !== '全部' && !!scoped && agg.dealCount !== scoped.dealCount
  const [mode, setMode] = useState<'scope' | 'all'>(scoped ? 'scope' : 'all')
  const view = hasScope && mode === 'scope' && scoped ? scoped : agg

  const deals = useMemo(() => investorDeals(view), [view])

  /** 按年统计出手次数，画一根迷你柱状图（近 8 年） */
  const years = useMemo(() => {
    const m = new Map<string, number>()
    for (const d of deals) if (d.month) m.set(d.month.slice(0, 4), (m.get(d.month.slice(0, 4)) ?? 0) + 1)
    if (m.size === 0) return []
    const max = Math.max(...m.values())
    const nowY = new Date().getFullYear()
    const all = [...m.keys()].map(Number)
    const from = Math.max(Math.min(...all), nowY - 7)
    const out: { year: string; n: number; h: number }[] = []
    for (let y = from; y <= nowY; y++) {
      const n = m.get(String(y)) ?? 0
      // 柱高用 px 而不是百分比：列的父级高度由内容决定，% 会塌成 0
      out.push({ year: String(y), n, h: n ? Math.max(5, Math.round((n / max) * 40)) : 2 })
    }
    return out
  }, [deals])

  const segCounts = useMemo(() => {
    const m = new Map<string, number>()
    for (const d of deals) if (d.seg) m.set(d.seg, (m.get(d.seg) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [deals])

  /** 投资历史按年分组，年内在前（deals 已按日期倒序） */
  const grouped = useMemo(() => {
    const out: { year: string; items: InvestorDeal[] }[] = []
    for (const d of deals) {
      const y = d.month ? d.month.slice(0, 4) : '日期未披露'
      const last = out[out.length - 1]
      if (last && last.year === y) last.items.push(d)
      else out.push({ year: y, items: [d] })
    }
    return out
  }, [deals])

  const noDate = deals.filter(d => !d.month).length

  return (
    <div className="space-y-3">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-700">
        <ArrowLeft className="h-3.5 w-3.5" />返回机构榜
      </button>

      {/* 机构名片 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold text-gray-900">{view.name}</h3>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{KIND_LABEL[view.kind]}</span>
          {view.recent12 > 0 && <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-50 text-red-600 font-medium">近12月 {view.recent12} 笔</span>}
          {view.firstDate && <span className="text-[11px] text-gray-400">首次出手 {fmtMonth(view.firstDate)}</span>}
          {view.lastDate && <span className="text-[11px] text-gray-400">最近出手 {fmtMonth(view.lastDate)}</span>}
        </div>

        {/* 口径切换：当前产业链范围 / 全部行业 */}
        {hasScope && (
          <div className="mt-2 flex items-center gap-1.5">
            <span className="text-[11px] text-gray-400">口径</span>
            <button
              onClick={() => setMode('scope')}
              className={`px-2.5 py-1 text-xs rounded-lg ${mode === 'scope' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-500 hover:bg-gray-50'}`}
            >{scopeName} · {scoped?.dealCount ?? 0} 笔</button>
            <button
              onClick={() => setMode('all')}
              className={`px-2.5 py-1 text-xs rounded-lg ${mode === 'all' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-500 hover:bg-gray-50'}`}
            >全部行业 · {agg.dealCount} 笔</button>
          </div>
        )}

        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: '投资企业', value: `${view.companyCount} 家`, hint: `上市 ${view.listedCount} / 未上市 ${view.unlistedCount}` },
            { label: '参与轮次', value: `${view.dealCount} 笔`, hint: `近 12 月 ${view.recent12} 笔` },
            { label: '领投次数', value: `${view.leadCount} 次`, hint: view.dealCount ? `占比 ${Math.round((view.leadCount / view.dealCount) * 100)}%` : '—' },
            { label: '覆盖环节', value: `${view.segs.length} 个`, hint: segCounts[0] ? `最集中 ${segName(segCounts[0][0])}` : '—' },
          ].map(s => (
            <div key={s.label} className="rounded-lg bg-gray-50 px-3 py-2">
              <div className="text-[11px] text-gray-400">{s.label}</div>
              <div className="text-sm font-bold text-gray-800 tabular-nums mt-0.5">{s.value}</div>
              <div className="text-[10px] text-gray-400 mt-0.5 truncate">{s.hint}</div>
            </div>
          ))}
        </div>

        {/* 出手节奏 */}
        {years.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center gap-1.5 mb-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-[11px] font-semibold text-gray-600">出手节奏（按年，笔）</span>
              <span className="text-[10px] text-gray-400">近 12 个月 {view.recent12} 笔</span>
            </div>
            <div className="flex items-end gap-2 h-16">
              {years.map(y => (
                <div key={y.year} className="flex-1 flex flex-col items-center justify-end gap-1 min-w-0" title={`${y.year} 年 ${y.n} 笔`}>
                  <span className={`text-[10px] tabular-nums ${y.n ? 'text-gray-600' : 'text-gray-300'}`}>{y.n || ''}</span>
                  <div
                    className={`w-full rounded-t ${!y.n ? 'bg-gray-100' : y.year === String(new Date().getFullYear()) ? 'bg-red-400' : 'bg-blue-300'}`}
                    style={{ height: y.h }}
                  />
                  <span className="text-[10px] text-gray-400 tabular-nums">{y.year.slice(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 投资历史 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-gray-100">
          <Layers className="h-4 w-4 text-blue-600" />
          <h4 className="text-sm font-bold text-gray-800">投资历史</h4>
          <span className="text-xs text-gray-400">{deals.length} 笔 · 最近的在前</span>
          <div className="ml-auto flex flex-wrap gap-1">
            {segCounts.map(([s, n]) => (
              <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-sky-50 text-sky-700">{segName(s)} {n}</span>
            ))}
          </div>
        </div>

        {deals.length === 0 && <div className="py-12 text-center text-sm text-gray-400">该口径下暂无投资记录</div>}

        <div>
          {grouped.map(g => (
            <div key={g.year}>
              <div className="flex items-center gap-2 px-5 py-1.5 bg-gray-50/80">
                <span className="text-[11px] font-semibold text-gray-500 tabular-nums">{g.year}</span>
                <span className="text-[10px] text-gray-400">{g.items.length} 笔</span>
                <span className="h-px flex-1 bg-gray-100" />
              </div>
              <div className="divide-y divide-gray-50">
                {g.items.map((d, i) => (
                  <div key={`${d.company}-${d.month ?? 'x'}-${d.round ?? ''}-${i}`} className="flex flex-wrap items-center gap-x-2 gap-y-1 px-5 py-2 hover:bg-gray-50/70">
                    <span className="w-14 shrink-0 text-[11px] text-gray-500 tabular-nums">{d.date ?? '—'}</span>
                    <Link
                      to={`/company/${encodeURIComponent(d.company)}`}
                      className="text-[13px] font-medium text-gray-800 hover:text-blue-700 hover:underline"
                    >{d.company}</Link>
                    {d.round && <span className="text-[11px] text-gray-500">{d.round}</span>}
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${ROLE_CLASS[d.role]}`}>{ROLE_LABEL[d.role]}</span>
                    {d.seg && <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-50 text-sky-700">{segName(d.seg)}</span>}
                    {mode === 'all' && d.industry !== scopeIndustry && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-50 text-gray-500">{industryLabel(d.industry)}</span>
                    )}
                    {d.listed && <span className="text-[10px] text-gray-300">上市</span>}
                    <Link
                      to={`/company/${encodeURIComponent(d.company)}`}
                      className="ml-auto text-[11px] text-gray-300 hover:text-blue-600"
                      title="查看企业详情"
                    >›</Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {noDate > 0 && (
          <div className="px-5 py-2 border-t border-gray-50 text-[11px] text-gray-400">
            另有 {noDate} 笔未披露具体月份，已排在时间线末尾
          </div>
        )}
      </div>
    </div>
  )
}

export default InvestorBoard
