import { useEffect, useState, useCallback, useMemo } from 'react'
import { supabase } from '../utils/supabase'
import { COMPANIES, INTEL_FALLBACK, ANN_FALLBACK, type ResearchCompany } from './data'
import type { ResearchQuote } from './quotes'
import { bareCode } from './format'
import { noteHash } from './notes'

// ---------- 云端行类型（research_ 前缀表） ----------

export interface CloudReport {
  url: string; date: string; org: string; title: string
  industry: string; seg: string | null; sub: string | null
  rtype: string | null; industry_name: string | null
  researcher: string | null; rating: string | null
}

export interface CloudEvent {
  url: string; time: string; date: string; type: string
  industry: string; seg: string | null; sub: string | null
  title: string; summary: string | null; companies: string | string[] | null
}

export interface CloudNote {
  id: number; hash: string; kind: string; title: string; body: string | null
  source: string | null; industry: string | null; seg: string | null; sub: string | null
  companies: string | null; tags: string | null; occurred_at: string
  file_path: string | null; created_at: string; updated_at: string | null
}

export interface CloudAnnouncement {
  id: number; code: string; date: string; tag: string; title: string
  attach_url: string | null; detail_url: string | null
}

export interface CloudCompanyRow {
  name: string; code: string | null; industry: string; seg: string | null
  listed: boolean; round: string | null; cap: number | null
  valuation: number | null; rev: number | null; last_funding: string | null
  data: ResearchCompany
}

// ---------- 通用取数（失败静默降级） ----------

/**
 * 分页拉全表。
 * Supabase 服务端有单次返回行数上限（默认 1000），单纯 .limit(2000) 仍会被截到 1000，
 * 企业池已超千行，超出部分（按排序落在末尾的公司）会静默丢失，因此这里按 range 翻页取。
 */
async function fetchTable<T>(
  table: string,
  order: string,
  limit = 5000,
  /** 只取 >= since 的行（服务端过滤，减少传输量） */
  since?: { col: string; value: string },
): Promise<T[] | null> {
  try {
    const pageSize = 1000
    const out: T[] = []
    for (let from = 0; from < limit; from += pageSize) {
      let q = supabase.from(table).select('*').order(order, { ascending: false })
      if (since) q = q.gte(since.col, since.value)
      const { data, error } = await q.range(from, from + pageSize - 1)
      if (error) throw error
      const rows = (data ?? []) as T[]
      out.push(...rows)
      if (rows.length < pageSize) break
    }
    return out
  } catch {
    return null  // 云端不可达 / 表不存在 / RLS 拦截
  }
}

/** 解析 events.companies / notes.companies / notes.tags（JSON 数组字符串或原生数组） */
export function parseList(s: string | string[] | null | undefined): string[] {
  if (!s) return []
  if (Array.isArray(s)) return s.map(String)
  try {
    const v = JSON.parse(s)
    return Array.isArray(v) ? v.map(String) : []
  } catch {
    return []
  }
}

// ---------- 行业情报（研报 / 事件 / 笔记） ----------

/**
 * 研报 / 重大事件的保留窗口（天，含今天）。
 * 前端只展示、云端只保留最近 7 天——两侧口径必须一致：
 * 云端清理脚本 scripts/research-sync/prune_cloud.py 的 RETENTION_DAYS 也是 7。
 * 研究笔记不在范围内，长期积累不清理。
 */
export const INTEL_RETENTION_DAYS = 7

/** 情报窗口起点（ISO 日期串）：7 天保留 = 含今天在内往前数 7 个日历日 */
export function intelCutoff(days = INTEL_RETENTION_DAYS): string {
  const d = new Date()
  d.setDate(d.getDate() - (days - 1))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export interface IntelData {
  reports: CloudReport[]
  events: CloudEvent[]
  notes: CloudNote[]
  /** true = 已连上云端；false = 使用内置兜底（研报/事件为空） */
  cloudOk: boolean
  loading: boolean
  refresh: () => void
  /** 情报窗口起点（ISO 日期），UI 上用它标注「近 7 天」 */
  cutoff: string
}

export function useIntel(): IntelData {
  const cutoff = useMemo(() => intelCutoff(), [])
  const [reports, setReports] = useState<CloudReport[]>([])
  const [events, setEvents] = useState<CloudEvent[]>([])
  const [notes, setNotes] = useState<CloudNote[]>([])
  const [cloudOk, setCloudOk] = useState(false)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  const refresh = useCallback(() => setTick(t => t + 1), [])

  useEffect(() => {
    let alive = true
    setLoading(true)
    ;(async () => {
      const [r, e, n] = await Promise.all([
        fetchTable<CloudReport>('research_reports', 'date', 5000, { col: 'date', value: cutoff }),
        fetchTable<CloudEvent>('research_events', 'date', 5000, { col: 'date', value: cutoff }),
        fetchTable<CloudNote>('research_notes', 'occurred_at'),
      ])
      if (!alive) return
      const ok = r !== null || e !== null
      setCloudOk(ok)
      // 云端可用用云端（云端为空表也尊重空表）；不可达才用兜底。
      // 兜底是打包时的静态快照，同样要过 7 天窗口——过期数据宁可空着也不展示。
      const inWindow = <T extends { date: string }>(rows: T[]): T[] => rows.filter(x => x.date >= cutoff)
      setReports(inWindow(ok ? (r ?? []) : INTEL_FALLBACK.reports as CloudReport[]))
      setEvents(inWindow(ok ? (e ?? []) : INTEL_FALLBACK.events as CloudEvent[]))
      setNotes(n ?? [])
      setLoading(false)
    })()
    return () => { alive = false }
  }, [tick, cutoff])

  return { reports, events, notes, cloudOk, loading, refresh, cutoff }
}

// ---------- 企业库（云端为准，内置兜底） ----------

export interface CompanyRecord extends ResearchCompany {
  /** 云端行补充的规范化字段 */
  cloudRound?: string | null
  /**
   * 以下为 research_quotes 的实时值（每只股票只留最新交易日一行）。
   * 与 data 里的静态快照分开存放，避免保存核心竞争力时把行情写回 data。
   * null 表示该股票暂无行情数据（未覆盖 / 非上市 / 抓取失败）。
   */
  liveCap?: number | null
  liveClose?: number | null
  livePe?: number | null
  livePb?: number | null
  livePct?: number | null
  liveCurrency?: string | null
  quoteDate?: string | null
}

export function useCloudCompanies() {
  const [companies, setCompanies] = useState<CompanyRecord[]>(COMPANIES)
  const [cloudOk, setCloudOk] = useState(false)
  const [quoteDate, setQuoteDate] = useState<string | null>(null)
  const [quoted, setQuoted] = useState(0)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  const refresh = useCallback(() => setTick(t => t + 1), [])

  useEffect(() => {
    let alive = true
    setLoading(true)
    ;(async () => {
      const [rows, quotes] = await Promise.all([
        fetchTable<CloudCompanyRow>('research_companies', 'name'),
        fetchTable<ResearchQuote>('research_quotes', 'code'),
      ])
      if (!alive) return
      if (rows && rows.length > 0) {
        // 行情按 code 索引；同一公司多视图共用代码，查表时天然复用同一行
        const qm = new Map<string, ResearchQuote>()
        for (const q of quotes ?? []) qm.set(q.code, q)
        // 台股/欧股因时区差异会落到次日，若直接取最大日期，标签会显示成周六。
        // 取「覆盖股票数最多」的交易日作为行情日标签，同票数时取较新的一天。
        const dateCount = new Map<string, number>()
        for (const q of quotes ?? []) {
          if (!q.trade_date) continue
          dateCount.set(q.trade_date, (dateCount.get(q.trade_date) ?? 0) + 1)
        }
        let mainDate: string | null = null
        let mainCount = -1
        for (const [d, n] of dateCount) {
          if (n > mainCount || (n === mainCount && d > (mainDate ?? ''))) {
            mainDate = d
            mainCount = n
          }
        }

        let hit = 0
        const merged = rows.map(r => {
          const q = r.code ? qm.get(r.code) : undefined
          if (q) hit += 1
          return {
            ...r.data,
            // data JSON 里的 name/code 可能为 null（历史批量补录脚本写空），
            // 以表列为准，否则详情页标题空白、列表搜索会因 name.includes 直接崩
            name: r.name || r.data?.name,
            code: r.code || r.data?.code,
            // data JSON 里偶尔缺 industry（老行 / 手工补的），用表上的 industry 列兜底，
            // 否则这家企业会从所有「按行业筛选」的视图里消失，只在「全部」里出现
            industry: r.data?.industry || r.industry,
            cloudRound: r.round,
            liveCap: q?.total_market_cap ?? null,
            liveClose: q?.close ?? null,
            livePe: q?.pe_ttm ?? null,
            livePb: q?.pb ?? null,
            livePct: q?.pct_change ?? null,
            liveCurrency: q?.currency ?? null,
            quoteDate: q?.trade_date ?? null,
          }
        })
        setCompanies(merged)
        setQuoted(hit)
        setQuoteDate(mainDate)
        setCloudOk(true)
      }
      setLoading(false)
    })()
    return () => { alive = false }
  }, [tick])

  return { companies, cloudOk, loading, refresh, quoteDate, quoted }
}

/** 修改企业「核心竞争力」（desc 存在 research_companies.data JSON 里，整包回写） */
export async function updateCompanyDesc(
  name: string, desc: string, data: ResearchCompany,
): Promise<{ error?: string }> {
  try {
    const { error } = await supabase.from('research_companies')
      .update({ data: { ...data, desc: desc.trim() || null } })
      .eq('name', name)
    if (error) return { error: error.message }
    return {}
  } catch (e) {
    return { error: String((e as Error)?.message || e) }
  }
}

// ---------- 公司公告（企业详情页） ----------

export function useCompanyAnnouncements(code?: string | null) {
  const [anns, setAnns] = useState<CloudAnnouncement[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let alive = true
    const bare = bareCode(code)
    if (!bare) { setAnns([]); return }
    setLoading(true)
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('research_announcements')
          .select('*')
          .eq('code', bare)
          .order('date', { ascending: false })
          .limit(200)
        if (error) throw error
        if (alive) setAnns((data ?? []) as CloudAnnouncement[])
      } catch {
        // 云端不可达：用注入的公告兜底（key 为裸代码）
        if (alive) {
          const fb = ANN_FALLBACK[bare]
          setAnns(fb ? fb.announcements.map((a, i) => ({
            id: i, code: bare, date: a.date, tag: a.tag, title: a.title,
            attach_url: a.attachUrl ?? null, detail_url: a.detailUrl ?? null,
          })) : [])
        }
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, [code])

  return { anns, loading }
}

// ---------- 研究笔记 · 页面增改删（直连 Supabase） ----------

/** 正文留空时可直接当正文读入的文本扩展名（口径同 db.TEXT_EXTS） */
const TEXT_EXTS = ['md', 'txt', 'csv', 'json', 'html', 'log']

export function isTextFile(name: string): boolean {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  return TEXT_EXTS.includes(ext)
}

/** 上传原件到 GitHub 公开文件库（VITE_GH_REPO，如 pekshy/research-files），返回公开链接。
 *  链接用 jsDelivr CDN（国内可达）；新文件名为时间戳前缀，天然避开 CDN 缓存问题。
 *  token 用细粒度 PAT：只授权该仓库 Contents: Read and write（勿用全权限 token 放前端）。 */
export async function uploadNoteFile(file: File): Promise<{ path: string | null; error?: string }> {
  const repo = (import.meta.env.VITE_GH_REPO as string | undefined)?.trim()
  const token = (import.meta.env.VITE_GH_TOKEN as string | undefined)?.trim()
  if (!repo || !token) {
    return { path: null, error: '未配置 VITE_GH_REPO / VITE_GH_TOKEN（GitHub 文件库）' }
  }
  try {
    if (file.size > 100 * 1024 * 1024) {
      return { path: null, error: 'GitHub 单文件上限 100MB' }
    }
    // GitHub Contents API 对路径同样有 ASCII 校验口径，统一清洗成 '-'，保留扩展名
    const safe = file.name.replace(/[^\w.!*'() &$@=;:+,?-]+/g, '-').replace(/-{2,}/g, '-').replace(/^-|-$/g, '')
    const path = `notes/${Date.now()}-${safe || 'file'}`
    // FileReader 读成 dataURL 再剥前缀，比 btoa 分块稳（大文件也不炸栈）
    const b64: string = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
      reader.onerror = () => reject(new Error('读取文件失败'))
      reader.readAsDataURL(file)
    })
    const resp = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: `research file: ${path}`, content: b64, branch: 'main' }),
    })
    if (!resp.ok) {
      const body = await resp.text().catch(() => '')
      return { path: null, error: `GitHub 上传失败 HTTP ${resp.status}: ${body.slice(0, 200)}` }
    }
    return { path: `https://cdn.jsdelivr.net/gh/${repo}@main/${path}` }
  } catch (e) {
    return { path: null, error: String((e as Error)?.message || e) }
  }
}

export interface NoteWrite {
  kind: string
  title: string
  body: string
  industry: string | null
  seg: string | null
  sub: string | null
  companies: string[]
  tags: string[]
  occurred_at: string
  file_path?: string | null
}

function noteRow(w: NoteWrite, hash: string): Record<string, unknown> {
  return {
    hash,
    kind: w.kind,
    title: w.title,
    body: w.body,
    industry: w.industry,
    seg: w.seg,
    sub: w.sub,
    companies: JSON.stringify(w.companies ?? []),
    tags: JSON.stringify(w.tags ?? []),
    occurred_at: w.occurred_at,
    file_path: w.file_path ?? null,
    updated_at: new Date().toISOString(),
  }
}

/** 新增：按 hash 幂等（同一份内容不重复入库，返回已有条目） */
export async function insertNote(w: NoteWrite): Promise<{ created: boolean; note?: CloudNote; error?: string }> {
  try {
    const hash = await noteHash(w.title, w.body)
    const hit = await supabase.from('research_notes').select('*').eq('hash', hash).limit(1)
    if (!hit.error && hit.data && hit.data.length > 0) {
      return { created: false, note: hit.data[0] as CloudNote }
    }
    const { data, error } = await supabase.from('research_notes').insert(noteRow(w, hash)).select().single()
    if (error) return { created: false, error: error.message }
    return { created: true, note: data as CloudNote }
  } catch (e) {
    return { created: false, error: String((e as Error)?.message || e) }
  }
}

export async function updateNote(id: number, w: NoteWrite): Promise<{ error?: string }> {
  try {
    const hash = await noteHash(w.title, w.body)
    const { error } = await supabase.from('research_notes').update(noteRow(w, hash)).eq('id', id)
    if (error) return { error: error.message }
    return {}
  } catch (e) {
    return { error: String((e as Error)?.message || e) }
  }
}

export async function removeNote(id: number): Promise<{ error?: string }> {
  try {
    const { error } = await supabase.from('research_notes').delete().eq('id', id)
    if (error) return { error: error.message }
    return {}
  } catch (e) {
    return { error: String((e as Error)?.message || e) }
  }
}
