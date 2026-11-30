import React, { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowLeft, CloudOff, Pencil, Check, X, Loader2, Star } from 'lucide-react'
import { useCloudCompanies, updateCompanyDesc, type CompanyRecord } from '../research/api'
import { useAuth } from '../context/AuthContext'
import { useStockContext } from '../context/StockContext'
import { useWatchlist } from '../research/watchlist'
import { fundDateNum, fmtDate } from '../research/format'
import { fmtCapLive, currencyOfCode, capInCny, marketOfCode, MARKET_LABEL, pctClass, fmtPctLive, type MarketId } from '../research/quotes'

type CoFilter = 'all' | 'listed' | 'unlisted'
type MarketFilter = MarketId | 'all'

/** 排序：上市在前（市值降序），未上市在后（最近融资倒序；披露越细越靠前，无日期最后） */
export function coSort(list: CompanyRecord[]): CompanyRecord[] {
  // 跨市场市值须折算成同一币种再比大小（日元数值天然比人民币大两个量级）
  const cny = (c: CompanyRecord) => capInCny(c.liveCap, c.liveCurrency ?? currencyOfCode(c.code))
  const listed = list.filter(c => c.listed).sort((a, b) => cny(b) - cny(a))
  const unlisted = list.filter(c => !c.listed).sort((a, b) => {
    const ka = Math.max(fundDateNum(a.lastFunding), ...(a.funding ?? []).map(f => fundDateNum(f.date)))
    const kb = Math.max(fundDateNum(b.lastFunding), ...(b.funding ?? []).map(f => fundDateNum(f.date)))
    return kb - ka
  })
  return [...listed, ...unlisted]
}

/** 可复用的企业名单表：搜索 + 全部/上市/未上市 + 分页（口径与原工作台一致） */
export const CompanyTable: React.FC<{
  pool: CompanyRecord[]; loading?: boolean; pageSize?: number
  canEdit?: boolean; onDescSaved?: () => void
  /** 行情日期（research_quotes 的最新交易日），用于标注市值口径 */
  quoteDate?: string | null
  /** 与股票板块的关注关系；不传则不显示星标 */
  watch?: {
    codes: Set<string>
    busy: boolean
    toggle: (c: CompanyRecord) => Promise<{ error?: string }>
  }
}> = ({ pool, loading, pageSize = 20, canEdit, onDescSaved, quoteDate, watch }) => {
  const [filter, setFilter] = useState<CoFilter>('all')
  const [market, setMarket] = useState<MarketFilter>('all')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [filter, market, q, pool])

  const filtered = useMemo(() => {
    let list = pool
    if (filter === 'listed') list = list.filter(c => c.listed)
    if (filter === 'unlisted') list = list.filter(c => !c.listed)
    // 市场筛选只对上市场所有意义：未上市企业没有交易所归属，选中市场时一并排除
    if (market !== 'all') list = list.filter(c => c.listed && marketOfCode(c.code) === market)
    const kw = q.trim()
    if (kw) list = list.filter(c => c.name.includes(kw) || (c.code ?? '').includes(kw) || (c.desc ?? '').includes(kw))
    return coSort(list)
  }, [pool, filter, market, q])

  /** 各市场上市家数（口径固定为全池，不随上市/未上市 tab 变化） */
  const marketCounts = useMemo(() => {
    const acc: Record<MarketId, number> = { A: 0, HK: 0, US: 0, OTHER: 0 }
    for (const c of pool) {
      if (!c.listed) continue
      const m = marketOfCode(c.code)
      if (m) acc[m] += 1
    }
    return acc
  }, [pool])

  /** 选中市场时同步切到「上市」，避免出现「未上市 + A 股」这种空集合 */
  const pickMarket = (m: MarketFilter) => {
    setMarket(m)
    if (m !== 'all' && filter === 'unlisted') setFilter('listed')
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)

  const tabs: { key: CoFilter; label: string; n: number }[] = [
    { key: 'all', label: '全部', n: pool.length },
    { key: 'listed', label: '上市', n: pool.filter(c => c.listed).length },
    { key: 'unlisted', label: '未上市', n: pool.filter(c => !c.listed).length },
  ]

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-gray-100 px-3 py-2">
        {/* 上市状态：主导航式 tab，无容器 */}
        <div className="flex items-center gap-0.5 shrink-0">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setFilter(t.key)}
              className={`px-2.5 py-1 text-[13px] rounded-lg whitespace-nowrap transition-colors ${
                filter === t.key ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              {t.label}
              <span className={`ml-1 text-[11px] tabular-nums ${filter === t.key ? 'text-blue-400' : 'text-gray-400'}`}>{t.n}</span>
            </button>
          ))}
        </div>

        <span className="hidden sm:block h-4 w-px bg-gray-200 shrink-0" />

        {/* 市场：分段控件（灰底容器 + 选中白底），与上方 tab 在视觉上区分为「筛选器」 */}
        <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-gray-100/80 shrink-0">
          {(['all', 'A', 'HK', 'US', 'OTHER'] as MarketFilter[]).map(m => (
            <button
              key={m}
              onClick={() => pickMarket(m)}
              title={
                m === 'all' ? '不限上市市场'
                  : m === 'OTHER' ? '日本、中国台湾、韩国、欧洲等市场（A 股 / 港股 / 美股之外）'
                    : `只看${MARKET_LABEL[m]}上市公司`}
              className={`px-2.5 py-1 text-xs rounded-md whitespace-nowrap transition-colors ${
                market === m
                  ? 'bg-white text-gray-900 font-medium shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'}`}
            >
              {m === 'all' ? '全部市场' : MARKET_LABEL[m]}
              {m !== 'all' && (
                <span className={`ml-1 tabular-nums ${market === m ? 'text-gray-400' : 'text-gray-400'}`}>{marketCounts[m]}</span>
              )}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2.5 min-w-0 shrink-0">
          {quoteDate && (
            <span
              className="hidden 2xl:inline text-[11px] text-gray-400 whitespace-nowrap"
              title={`涨跌幅 / 市值 / PE / PB 的行情日期：${fmtDate(quoteDate)}`}
            >
              行情 {quoteDate.slice(5).replace('-', '/')}
            </span>
          )}
          <div className="relative">
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="搜索公司 / 代码 / 业务"
              className="pl-9 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 w-40 sm:w-52"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full sm:min-w-[680px] text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
              <th className="px-5 py-2.5 font-medium">公司</th>
              <th className="px-3 py-2.5 font-medium hidden sm:table-cell">轮次</th>
              <th
                className="px-3 py-2.5 font-medium text-right whitespace-nowrap"
                title="各市场最近一个交易日的涨跌幅：A 股为当日收盘，美股/港股为当地时间上一交易日"
              >当日涨跌</th>
              <th className="px-3 py-2.5 font-medium text-right hidden sm:table-cell">市值 / 估值</th>
              <th className="px-5 py-2.5 font-medium hidden md:table-cell">核心竞争力</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400">加载中...</td></tr>
            )}
            {!loading && pageRows.map(c => (
              <CompanyRow
                key={c.name}
                c={c}
                quoteDate={quoteDate}
                canEdit={canEdit}
                onDescSaved={onDescSaved}
                followed={!!c.code && !!watch?.codes.has(c.code)}
                watchBusy={watch?.busy}
                onToggleWatch={watch && c.listed && c.code ? () => watch.toggle(c) : undefined}
              />
            ))}
            {!loading && pageRows.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400">无匹配企业</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 text-sm">
          <span className="text-xs text-gray-400">共 {filtered.length} 家 · 第 {page}/{totalPages} 页</span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 disabled:opacity-40 hover:bg-gray-50"
            >上一页</button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 disabled:opacity-40 hover:bg-gray-50"
            >下一页</button>
          </div>
        </div>
      )}
    </div>
  )
}

const ResearchCompanies: React.FC = () => {
  const { companies, cloudOk, loading, refresh, quoteDate } = useCloudCompanies()
  const { isAuthenticated } = useAuth()
  const watch = useWatchlist()
  const { refresh: refreshStocks } = useStockContext()

  const toggleAndSync = async (c: CompanyRecord) => {
    const r = await watch.toggle(c)
    if (!r.error) refreshStocks()     // 股票板块跟着刷新
    return r
  }

  useEffect(() => { document.title = '企业名单 · 行业研究' }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link to="/research" className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50" title="返回行业研究">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h2 className="text-lg font-bold text-gray-800">企业名单</h2>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated && cloudOk && (
            <span className="text-xs text-gray-400">悬停核心竞争力可编辑</span>
          )}
          {!cloudOk && !loading && (
            <span className="flex items-center gap-1 text-xs text-amber-600" title="Supabase 未连通，展示内置兜底数据">
              <CloudOff className="h-3.5 w-3.5" /> 离线兜底
            </span>
          )}
        </div>
      </div>

      <CompanyTable pool={companies} loading={loading} canEdit={isAuthenticated && cloudOk}
        onDescSaved={refresh} quoteDate={quoteDate}
        watch={{ codes: watch.codes, busy: watch.busy || watch.loading, toggle: toggleAndSync }} />
    </div>
  )
}

const CompanyRow: React.FC<{
  c: CompanyRecord; quoteDate?: string | null; canEdit?: boolean; onDescSaved?: () => void
  followed?: boolean; watchBusy?: boolean; onToggleWatch?: () => void
}> = ({ c, quoteDate, canEdit, onDescSaved, followed, watchBusy, onToggleWatch }) => {
  const listed = !!c.listed
  /**
   * 行情日落后标记：只对 A 股生效。
   * 海外市场与 A 股天然差一个交易日（美股 11-27 收盘时 A 股已是 11-30），
   * 一律按主行情日比对会把所有海外标的误标，故只在 A 股内部比对。
   */
  const stale = marketOfCode(c.code) === 'A' && !!c.quoteDate && !!quoteDate && c.quoteDate < quoteDate
  const { isAuthenticated } = useAuth()
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const startEdit = () => { setVal(c.desc || ''); setErr(''); setEditing(true) }

  const save = async () => {
    setBusy(true); setErr('')
    // cloudRound 是云端行派生字段，不属于 data JSON，剥离后整包回写
    const { cloudRound: _drop, ...pure } = c as CompanyRecord & { cloudRound?: string | null }
    const r = await updateCompanyDesc(c.name, val, pure)
    setBusy(false)
    if (r.error) { setErr('保存失败：' + r.error); return }
    setEditing(false)
    onDescSaved?.()
  }

  return (
    <tr className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
      <td className="px-5 py-3 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          {/* 未登录不显示关注星标：既看不到关注状态，也没有可点的入口 */}
          {onToggleWatch && isAuthenticated && (
            <button
              onClick={onToggleWatch}
              disabled={watchBusy}
              title={followed ? '取消重点关注（移出股票板块）' : '重点关注（加入股票板块）'}
              className={`shrink-0 transition-colors disabled:opacity-40 ${
                followed ? 'text-amber-500' : 'text-gray-300 hover:text-amber-500'
              }`}
            >
              <Star className="h-3.5 w-3.5" fill={followed ? 'currentColor' : 'none'} />
            </button>
          )}
          <Link to={`/company/${encodeURIComponent(c.name)}`}
                className="font-medium text-gray-800 hover:text-blue-700">
            {c.name}
          </Link>
          {listed && c.code && (
            <span className="text-[11px] text-gray-400 font-mono">{c.code}</span>
          )}
        </div>
      </td>
      <td className="px-3 py-3 hidden sm:table-cell whitespace-nowrap">
        <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${
          listed ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>
          {listed ? '已上市' : (c.round || '未上市')}
        </span>
      </td>
      <td className="px-3 py-3 text-right tabular-nums whitespace-nowrap">
        {listed && c.livePct != null ? (
          <span
            className={`${pctClass(c.livePct)} font-medium`}
            title={`${c.quoteDate ?? ''} 收盘 ${c.liveClose ?? '—'}${stale ? '（该股行情非最新交易日，为最近一次抓取）' : ''}`}
          >
            {fmtPctLive(c.livePct)}
            {stale && <span className="text-gray-400 font-normal">*</span>}
          </span>
        ) : (
          <span className="text-gray-300" title={listed ? '暂无行情数据' : '未上市，无当日行情'}>—</span>
        )}
      </td>
      <td className="px-3 py-3 text-right text-gray-700 tabular-nums whitespace-nowrap hidden sm:table-cell">
        {listed
          ? (c.liveCap != null
              ? fmtCapLive(c.liveCap, c.liveCurrency ?? currencyOfCode(c.code) ?? 'CNY')
              : <span className="text-gray-300" title="暂无行情数据">—</span>)
          : (c.valuation != null ? fmtCapLive(c.valuation, 'CNY') : <span className="text-gray-300">—</span>)}
      </td>
      <td className="px-5 py-3 text-[13px] text-gray-600 max-w-md group/desc hidden md:table-cell">
        {editing ? (
          <div>
            <textarea
              value={val}
              onChange={e => setVal(e.target.value)}
              rows={3}
              autoFocus
              className="w-full px-2 py-1.5 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 resize-y"
            />
            {err && <div className="mt-1 text-xs text-red-600">{err}</div>}
            <div className="mt-1 flex items-center gap-2">
              <button onClick={save} disabled={busy}
                      className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
                {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                {busy ? '保存中…' : '保存'}
              </button>
              <button onClick={() => setEditing(false)}
                      className="flex items-center gap-1 text-xs px-2 py-1 text-gray-500 hover:text-gray-700">
                <X className="h-3 w-3" /> 取消
              </button>
            </div>
          </div>
        ) : (
          <span className="flex items-start gap-1">
            <span className="truncate flex-1" title={c.desc || ''}>
              {c.desc || <span className="text-gray-300">—</span>}
            </span>
            {canEdit && (
              <button onClick={startEdit}
                      className="p-0.5 text-gray-300 hover:text-blue-600 opacity-0 group-hover/desc:opacity-100 transition-opacity shrink-0"
                      title="编辑核心竞争力">
                <Pencil className="h-3 w-3" />
              </button>
            )}
          </span>
        )}
      </td>
    </tr>
  )
}

export default ResearchCompanies
