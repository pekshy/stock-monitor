/**
 * 投资机构的结构化解析与聚合。
 *
 * 数据现状：`funding[].inv` / `funding[].investors` 是历史遗留的自由文本
 * （如「领投：东方富海 / 纪源资本；跟投：徐汇资本」），不便统计；
 * 新的 `investorsStructured[]` 是机器可读版本。
 *
 * 本模块提供 parseInvestors()：把两种写法统一成 { name, role } 列表，
 * 让存量 99 家未结构化的企业无需手改也能被聚合统计。
 * 若企业已显式提供 investorsStructured，则优先用它（人工校正优先于机器解析）。
 */
import type { ResearchCompany } from './data'

export type InvestorRole = 'lead' | 'follow' | 'strategic' | 'other'

export type InvestorKind = 'vc' | 'pe' | 'gov' | 'cvc' | 'other'

export interface InvestorRef {
  /** 机构名 */
  name: string
  /** 角色：领投 / 跟投 / 战略投资 / 未标注 */
  role: InvestorRole
  /** 来源轮次 */
  round?: string
  /** 来源日期 YYYY-MM */
  date?: string
  /** 机构类型 */
  kind?: InvestorKind
  /** 备注 */
  note?: string
  /** 来源：manual=人工结构化数据，text=funding 自由文本（合并同月重复时人工优先） */
  src?: 'manual' | 'text'
}

export const ROLE_LABEL: Record<InvestorRole, string> = {
  lead: '领投',
  follow: '跟投',
  strategic: '战投',
  other: '投资方',
}

export const ROLE_CLASS: Record<InvestorRole, string> = {
  lead: 'bg-indigo-50 text-indigo-700 font-medium',
  strategic: 'bg-purple-50 text-purple-700 font-medium',
  follow: 'bg-gray-100 text-gray-600',
  other: 'bg-gray-50 text-gray-500',
}

export const KIND_LABEL: Record<InvestorKind, string> = {
  vc: '风险投资',
  pe: '私募股权',
  gov: '国资基金',
  cvc: '产业资本',
  other: '其他',
}

const ROLE_RANK: Record<InvestorRole, number> = { lead: 3, strategic: 2, follow: 1, other: 0 }

/**
 * 机构别名归并：同一家机构在不同披露里写法不同（华为哈勃 / 深圳哈勃 / 哈勃科技创业投资…），
 * 不归并就会在榜上分裂成好几家、每家只有几笔，看不出真实出手强度。
 * 只收「确认为同一主体」的别名，宁缺勿滥。
 */
const ALIAS: Record<string, string> = {
  '华为哈勃': '哈勃投资',
  '哈勃': '哈勃投资',
  '哈勃科技': '哈勃投资',
  '哈勃科技创业投资': '哈勃投资',
  '哈勃科技创业投资有限公司': '哈勃投资',
  '深圳哈勃': '哈勃投资',
  '深圳哈勃科技': '哈勃投资',
  '深圳哈勃科技投资': '哈勃投资',
  '深圳哈勃科技投资合伙企业': '哈勃投资',
  '深圳哈勃科技投资合伙企业（有限合伙）': '哈勃投资',
  '深圳哈勃科技投资合伙企业(有限合伙)': '哈勃投资',
  // 同一家外资机构在中英文写法上分裂成了多条
  '未来资产集团': '未来资产',
  'Mirae Asset': '未来资产',
  'Mirae Asset(未来资产)': '未来资产',
  'Mirae Asset（未来资产）': '未来资产',
  // 淡马锡在存量数据里有多种写法，统一到同一主体
  '淡马锡Temasek': '淡马锡',
  'Temasek': '淡马锡',
  '淡马锡（Palace Investments）': '淡马锡',
}

/** 机构名归一（去尾部「（有限合伙）」、剥角色尾巴与「X旗下…基金」前缀后再查别名表） */
export function normInvestor(name: string): string {
  let t = name.replace(/[（(]\s*有限合伙\s*[）)]$/, '').trim()
  // 「老股东中科创星持续加注」这类前缀，剥掉后是真机构名
  t = t.replace(/^(老股东|老股东追投|老股东加注|老股东持续|原有股东)/, '').trim() || t
  // 「杉杉资本跟投」「上海人工智能基金等老股东追加」：剥掉角色尾巴，留下机构本身
  t = t.replace(/\s*等\s*[\d一二三四五六七八九十百]*\s*家?\s*(战略投资者|战略投资方|投资者|投资方|投资机构|机构|投资平台|企业|公司|股东|老股东)?$/, '').trim() || t
  t = t.replace(/\s*(跟投|领投|联合领投|参投|参与|追加|加注|加码|追投|出资)$/, '').trim() || t
  // 「中金资本旗下基金」「小米旗下基金」「首程控股旗下北京机器人基金」这类只披露了母公司，
  // 归到母公司，避免同一家机构在榜单里裂成「X」和「X旗下基金」两条。
  const m = t.match(/^(.{2,14}?)(?:旗下|所管理的?)(?:的)?[^，,；;]{0,24}$/)
  if (m && !/^(未|某|多家|数家|若干|其他|有关|相关)/.test(m[1])) t = m[1].trim()
  return ALIAS[t] ?? ALIAS[t.replace(/有限公司$/, '')] ?? t
}

/**
 * 机构类型归一：存量结构化数据里混用了 soe / fund / insurance / securities / strategic / angel / esop
 * 这些细分标签，不归到 5 个口径会出现空标签。
 */
const KIND_ALIAS: Record<string, InvestorKind> = {
  soe: 'gov', fund: 'gov', government: 'gov', sovereign: 'gov',
  insurance: 'pe', securities: 'pe', bank: 'pe', pe_fund: 'pe',
  strategic: 'cvc', industry: 'cvc',
  angel: 'vc', vc_fund: 'vc',
  esop: 'other', individual: 'other', family: 'other',
}

function normKind(k?: string | null): InvestorKind | null {
  if (!k) return null
  if (k in KIND_LABEL) return k as InvestorKind
  return KIND_ALIAS[k] ?? null
}


/**
 * 把融资日期归一成可比较的 `YYYY-MM`（缺月份记 `-00`，只保证同年排在月份之前）。
 * 存量数据里日期写法并不统一：2026-03 / 2026.3 / 2026年3月 / 2026 / 2026-03-18 都有。
 * 返回 null 表示无日期，排序与「近期」判断时统一沉底。
 */
export function monthKey(date?: string | null): string | null {
  if (!date) return null
  const m = String(date).match(/(\d{4})\D{0,2}(\d{1,2})?/)
  if (!m) return null
  const y = m[1]
  if (!m[2]) return `${y}-00`
  const mo = Math.min(12, Math.max(1, Number(m[2])))
  return `${y}-${String(mo).padStart(2, '0')}`
}

/** 距今 months 个月所在月份（含当月），用于「近 12 个月有出手」的判断 */
export function monthsAgoKey(months: number, from: Date = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth() - months, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** 展示用：YYYY-MM；只披露到年份的（YYYY-00）省掉月份，避免出现「2019-00」 */
export function fmtMonth(key?: string | null): string {
  if (!key) return '—'
  return key.endsWith('-00') ? key.slice(0, 4) : key
}

/** 从文本推断角色 */
export function roleOf(word: string): InvestorRole {
  if (/领投/.test(word)) return 'lead'
  if (/战略/.test(word)) return 'strategic'
  if (/跟投|老股东|联合投资|参与投资|投资方/.test(word)) return 'follow'
  return 'other'
}

/**
 * 从机构名推断类型。规则基于半导体领域常见机构命名习惯，
 * 仅作粗分类，人工可通过 investorsStructured[].kind 覆盖。
 */
export function kindOf(name: string): InvestorKind {
  if (/产业投资|产投|创投|创业投资|资本管理|基金|投资管理|投资合伙|股权投资/.test(name)) {
    // 国资背景识别优先于普通基金
    if (/国资|国投|国新|国开|国有|政府|引导基金|产业基金|集成电路产业投资基金|大基金|地方|省|市|区|高新|金控|控股集团|城投|交投|建投|科投|产控/.test(name)) return 'gov'
    if (/半导体|集成电路|芯片|科技|电子|通讯|通信|光电|微电子|智能|汽车|新能源|医药|健康|制造/.test(name) && /产业|产投/.test(name)) return 'cvc'
    return 'vc'
  }
  if (/腾讯|阿里|百度|小米|美团|字节|华为|中兴|京东方|比亚迪|宁德时代|联想|伟创力|富士康|工业富联|长电|华天|通富|韦尔|闻泰|华勤|立讯/.test(name)) return 'cvc'
  if (/高瓴|红杉|经纬| IDG|启明|君联|达晨|深创投|中金|中信|华兴|源码|五源|云启|真格|蓝驰|顺为|东方富海|纪源|德同|松青|合创|赛智伯乐|英诺|丰源|华山| 峰瑞|启赋|毅达|松禾|同创伟业|基石|国科嘉和|中科创星|盈富泰克|浦东科投|张江科投/.test(name)) return 'vc'
  if (/投|资本|基金|投资/.test(name)) return 'pe'
  return 'other'
}

/**
 * 泛称 / 占位词，不是具体机构名，统计时会污染结果，直接剔除。
 * 这些词出现在历史数据里多是因为原始披露口径就是模糊的（如「多家产业资本参与」）。
 */
const GENERIC_NAMES = new Set([
  '产业资本', '产业投资', '产业投资人', '国资', '国资背景', '国有资本', '地方政府',
  '头部 VC', '头部VC', '头部机构', '知名机构', '多家机构', '战略投资者', '财务投资人',
  '市场化机构', '老股东', '管理层', '员工持股平台', '核心团队', '其他股东', '社会资本',
  '未披露', '—', '-', '不详', '战略投资方', '跟投方', '领投方', '投资方', '地方政府基金',
  '政府引导基金', '国家大基金', '大基金', '国家基金', '产业基金', '投资机构', '外部机构',
  '未完整披露', '未具名', '未披露具体投资方', '战略投资人', '知名财务投资人',
  '国有资本及国际投资人', '多家产业资本及一线创投机构跟投', '多家老股东追加',
  '某产业投资机构', '某世界500强科技巨头', '员工持股计划',
])

/** 判断是否为可统计的具体机构名 */
function isRealInstitution(name: string): boolean {
  if (!name) return false
  if (GENERIC_NAMES.has(name)) return false
  // 以括号/书名号开头的都是残缺备注（原始数据里被误切）
  if (/^[（(【《]/.test(name)) return false
  // 结尾是残缺字符（如「（C」「加速 SiC」）说明是被截断的说明文字
  if (/[，,、：:]$/.test(name)) return false
  // 纯说明性短语：含动词性词汇且不含机构后缀
  if (/(持续引入|加速|用于|投向|资金|完成|增资|有利于|标志着)/.test(name) && !/公司|集团|基金|资本|投资|创投|产投|银行|信托|证券/.test(name)) return false
  // 至少 2 个字符，且不含「亿元/万元」这类金额
  if (name.length < 2) return false
  if (/亿元|万元|投资规模|突破亿元/.test(name)) return false
  // 排除估值/金额类尾注（「股权投资合伙企业」是正经机构名，只有股权转让/持股比例才是尾注）
  if (/投后估值|投前估值|估值约?[\d.]|本轮|股权投资款|股权转让|对应股权|投后股权|持股比例/.test(name)) return false
  // 过长的多半是整段说明文字而非机构名
  if (name.length > 40) return false
  // 占位 / 泛称：未完整披露、未具名、某机构、多家机构、其他 N 方……
  if (/^(未完整披露|未完全披露|未披露|未具名|未公开|不详|保密)/.test(name)) return false
  if (/^(某|多家|数家|若干|其他|其他股东|有关|相关|上述|境内|境外|部分|其余|老股东|上下游|能源领域|\d+\s*[家方])/.test(name)) return false
  if (/^[与及]/.test(name)) return false
  if (/持股\s*\d/.test(name)) return false
  if (/其他\s*\d+\s*[方家]|等\s*\d+\s*[家方]/.test(name)) return false
  // 只说「投资人 / 投资方」而没给名字
  if (/(投资方|投资人|跟投方|领投方|跟投人)$/.test(name)) return false
  // 轮次占位（B-2 轮投资人）
  if (/^[A-Za-z]?[-+]?\d*\s*轮/.test(name) && name.length <= 12) return false
  // 内部人 / 团队持股，不是机构
  if (/(员工持股|持股平台|核心管理层|管理团队|创始人团队|创始团队|技术团队)/.test(name)) return false
  if (/亿元|万美元|亿美元/.test(name)) return false
  // 只说「追加 / 加注 / 参投」的动词尾巴，说明前文被截断
  if (/(追加|加注|加码|参投|跟投|参与|团队)$/.test(name)) return false
  // 说明性句子被切断后残留的动词/名词（「筹划发行股份购买控股权」「已开启 C」「不锈钢箭体+液氧甲烷路线」）
  if (/(筹划|发行股份|购买控股|购买控股权|划入|对应\s*\d|路线|箭体|模式$|」$|^已)/.test(name)) return false
  // 集体泛称（「工农中建交五大行」「三大运营商」）
  if (/(五大行|六大行|三大运营商|头部机构|一线机构|知名机构)/.test(name)) return false
  // 日期 + 轮次（「2026-02 D++ 轮 50.37」）
  if (/^\d{4}[-年]\d{1,2}\s*[A-Za-z]/.test(name)) return false
  // 发行方式不是投资机构（「公开发行」「上交所科创板公开发行」「公开发行 2488.29 万股」）
  if (/(公开发行|网上发行|网下配售|IPO\s*发行)/.test(name)) return false
  // 剥掉前缀后的形容词残片（「大额」「持续」「具体」），不是机构名
  if (/^(大额|持续|具体|部分|其余|多家|数家|若干|相关|有关|上述|不具名|匿名|合计)/.test(name)) return false
  // 整句叙事被切开后的残片：句号结尾、IPO 进程、日期开头、订单/估值描述（航天一级市场常见）
  if (/[。.]$/.test(name)) return false
  if (/(获受理|已受理|已问询|递表|过会|注册生效|辅导备案)/.test(name)) return false
  if (/^\d{4}\s*年?/.test(name)) return false
  if (/^\d+\s*星$/.test(name)) return false
  if (/(控制权|军采|资格暂停|经营风险|订单超|已获三证|已开启|已发射卫星|投后估值)/.test(name)) return false
  return true
}

/**
 * 把融资记录里的机构自由文本拆成结构化列表。
 *
 * 兼容两种写法：
 *   1. 分段式（`inv`）：`领投：A / B；跟投：C`
 *   2. 行内式（`investors`）：`A（战略投资）· B · C（老股东追投）`
 */
export function splitInvestors(raw: string | string[] | undefined): { name: string; role: InvestorRole }[] {
  if (!raw) return []
  const text = Array.isArray(raw) ? raw.join('；') : raw
  const out: { name: string; role: InvestorRole }[] = []

  const segments = text.split(/[；;]/).map(s => s.trim()).filter(Boolean)
  for (const seg of segments) {
    // 先剥「领投：A / B；跟投：C」式的段首角色前缀
    const m = seg.match(/^(领投|联合领投|跟投|战略投资|战略投资人|老股东追投|老股东|联合投资|投资方|参与投资)\s*[:：]\s*(.+)$/)
    const segRole: InvestorRole = m ? roleOf(m[1]) : 'other'
    const body = m ? m[2] : seg
    // 段内当前生效的角色：遇逗号（isBoundary）重置为段首角色，
    // 遇「机构 领投」这类显式标注则更新，斜杠/顿号并列沿用当前角色。
    let role: InvestorRole = segRole
    for (const { text, isBoundary } of splitTopLevel(body)) {
      let piece = text.trim()
      if (!piece) continue
      if (isBoundary) role = segRole      // 逗号：回到段首角色，不继承前一块

      // 行内式尾缀（带括号）：「机构（战略投资）」
      let pieceRole: InvestorRole = role
      const inline = piece.match(/^(.+?)（(.+?)）$/)
      if (inline && /领投|跟投|战|投资|参与|加注|加码|追加/.test(inline[2])) {
        piece = inline[1].trim()
        pieceRole = roleOf(inline[2])
        // 括号角色只作用于自己，不向后继承给斜杠并列的机构；
        // 但同一段内的后续带角色标注块仍可自定角色。
        role = segRole
      }
      // 行内式后缀（无括号）：「机构 领投」——这类通常是一组的共同角色，需要继承
      const suffix = piece.match(/^(.+?)\s*(联合领投|领投|跟投|战略投资|战投|战略入股|追加投资|加注|参与投资|联合投资|联合参投|参投|加码|参与|等参与|等跟投)$/)
      if (suffix && suffix[1].trim()) {
        piece = suffix[1].trim()
        pieceRole = roleOf(suffix[2])
        role = pieceRole
      }

      piece = piece.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '')
      piece = piece.trim()
        .replace(/^等\s*/, '')
        .replace(/\s*等\s*[\d一二三四五六七八九十百]*\s*家?\s*(战略投资者|投资者|机构|投资平台|投资方|企业|公司|股东)?$/, '')
        .replace(/\s*(等|多家机构|家机构|等老股东|等股东|等投资方|等投资平台|等战略投资者)$/, '')
        .replace(/\s*(等参与|等跟投|等加码|等加注|等追投|联合参投|参投|参与|加码|加注|等老股东加码)$/, '')
        .trim()
      if (!piece) continue

      if (!isRealInstitution(piece)) continue
      out.push({ name: piece, role: pieceRole })
    }
  }

  // 去重（同一机构保留角色权重最高的那条）
  const dedup = new Map<string, { name: string; role: InvestorRole }>()
  for (const it of out) {
    const prev = dedup.get(it.name)
    if (!prev || ROLE_RANK[it.role] > ROLE_RANK[prev.role]) dedup.set(it.name, it)
  }
  return [...dedup.values()]
}

/**
 * 按顶层分隔符切分机构串，并记录每个切分点在原文里是「逗号」（角色边界）
 * 还是「顿号/斜杠」（同角色并列）。
 *
 * 中文融资披露的习惯：
 *   `A 领投，B / C 跟投`  → 逗号是角色边界，斜杠是并列
 * 所以切分时要把逗号之后的小块标记为「新角色段」，避免 A 的领投身份
 * 被错误继承给 B、C。
 */
function splitTopLevel(s: string): { text: string; isBoundary: boolean }[] {
  const parts: { text: string; isBoundary: boolean }[] = []
  let buf = ''
  let depth = 0
  let boundary = false
  const push = () => { parts.push({ text: buf, isBoundary: boundary }); buf = '' }
  for (const ch of s) {
    if (ch === '（' || ch === '(') depth++
    else if (ch === '）' || ch === ')') depth = Math.max(0, depth - 1)

    if (depth === 0 && (ch === '，' || ch === ',' || ch === '；' || ch === ';')) {
      push()
      boundary = true          // 逗号：下一块属于新的角色段
    } else if (depth === 0 && (ch === '/' || ch === '、' || ch === '+')) {
      push()
      boundary = false         // 斜杠/顿号：下一块与当前同角色
    } else {
      buf += ch
    }
  }
  push()
  return parts.filter(p => p.text.trim())
}

/**
 * 取一家企业的全部投资机构记录。
 * 优先用显式 investorsStructured（人工校正），否则从 funding 文本解析。
 */
/**
 * 「轮次 + 年份」作为覆盖判据：同一轮在不同来源里的日期精度不同（2026 / 2026-03），
 * 按年比对才能把「结构化已覆盖」和「只在 funding 文本里出现的新轮次」分开。
 */
function roundKey(round?: string | null, date?: string | null): string {
  const y = (date ?? '').match(/\d{4}/)?.[0] ?? ''
  // 轮次写法也不统一：「A 轮」/「A轮」、「天使轮/股权融资」/「天使轮」都指同一轮
  const r = (round ?? '').replace(/\s+/g, '').split(/[/、，,]/)[0].toLowerCase()
  return `${r}|${y}`
}

/**
 * 轮次标签：把「A轮/战略融资」「战略融资（增资）」「B+/B2 轮」拆成可比对的档位标签。
 * 同一机构同一个月出现两条记录、标签有交集时，基本可判定是同一笔交易的不同写法
 * （不同媒体/公告的表述差异），而不是同月连投两轮。
 */
function roundTags(round?: string | null): Set<string> {
  const s = (round ?? '').toLowerCase().replace(/\s+/g, '')
  const tags = new Set<string>()
  for (const m of s.matchAll(/pre-[a-e]|[a-e]\++|天使|种子|战略|股权|政府|ipo|基石|并购|定增|新一轮/g)) {
    tags.add(m[0])
    // pre-A 同时记下 a，避免「Pre-A 轮」与「A 轮」因写法差异被当成两轮
    if (m[0].startsWith('pre-')) tags.add(m[0].slice(4))
  }
  return tags
}

/** 同一笔记录里挑「信息更全」的一条：角色权重 > 人工结构化 > 有备注 > 轮次写得更具体 */
function richerRef(a: InvestorRef, b: InvestorRef): boolean {
  if (ROLE_RANK[a.role] !== ROLE_RANK[b.role]) return ROLE_RANK[a.role] > ROLE_RANK[b.role]
  if ((a.src === 'manual') !== (b.src === 'manual')) return a.src === 'manual'
  const na = a.note?.length ?? 0, nb = b.note?.length ?? 0
  if (na !== nb) return na > nb
  return (a.round?.length ?? 0) > (b.round?.length ?? 0)
}

/** 同月同机构的记录里，把标签有交集的合并成一条 */
function mergeSameMonth(list: InvestorRef[]): InvestorRef[] {
  const sorted = [...list].sort((a, b) => (richerRef(a, b) ? -1 : richerRef(b, a) ? 1 : 0))
  const groups: { ref: InvestorRef; tags: Set<string> }[] = []
  for (const r of sorted) {
    const tags = roundTags(r.round)
    const g = groups.find(x => x.tags.size > 0 && tags.size > 0 && [...tags].some(t => x.tags.has(t)))
    if (g) for (const t of tags) g.tags.add(t)
    else groups.push({ ref: r, tags })
  }
  return groups.map(g => g.ref)
}

export function companyInvestors(c: ResearchCompany): InvestorRef[] {
  const refs: InvestorRef[] = []
  const covered = new Set<string>()
  const pushFunding = (f: { round?: string; date?: string; inv?: string | string[]; investors?: string }) => {
    for (const it of splitInvestors(f.inv ?? f.investors)) {
      refs.push({
        name: normInvestor(it.name), role: it.role, round: f.round, date: f.date,
        kind: kindOf(it.name), src: 'text',
      })
    }
  }

  if (c.investorsStructured?.length) {
    for (const i of c.investorsStructured) {
      const name = normInvestor(i.name)
      refs.push({
        name, role: i.role, round: i.round, date: i.date,
        kind: normKind(i.kind) ?? kindOf(name), note: i.note, src: 'manual',
      })
      covered.add(roundKey(i.round, i.date))
    }
    // 结构化数据通常只人工校正到某一轮，之后的融资只存在于 funding 文本里（如哈勃 2025-2026 的新出手）。
    // 只补「结构化完全没覆盖的轮次」，已覆盖的轮次仍以人工校正为准，避免解析噪音污染。
    for (const f of c.funding ?? []) if (!covered.has(roundKey(f.round, f.date))) pushFunding(f)
  } else {
    for (const f of c.funding ?? []) pushFunding(f)
  }

  // 人工结构化数据也可能写着「未完整披露」「某巨头」这类占位名，和自由文本走同一道过滤
  const clean = refs.filter(r => isRealInstitution(r.name))

  // 去重第一层：同名同轮只保留角色权重最高的一条
  const dedup = new Map<string, InvestorRef>()
  for (const r of clean) {
    const k = `${r.name}|${roundKey(r.round, r.date)}`
    const prev = dedup.get(k)
    if (!prev || richerRef(r, prev)) dedup.set(k, r)
  }

  // 去重第二层：同一机构、同一个月、轮次标签有交集 —— 同一笔交易的三种写法
  // （杰冯测试 2021-10 的「战略融资」「A轮/战略融资」「战略融资（增资）」曾显示成三条）。
  const byMonth = new Map<string, InvestorRef[]>()
  const out: InvestorRef[] = []
  for (const r of dedup.values()) {
    const m = monthKey(r.date)
    if (!m) { out.push(r); continue }
    const k = `${r.name}|${m}`
    const bucket = byMonth.get(k)
    if (bucket) bucket.push(r)
    else byMonth.set(k, [r])
  }
  for (const bucket of byMonth.values()) {
    if (bucket.length === 1) out.push(bucket[0])
    else out.push(...mergeSameMonth(bucket))
  }

  // 去重第三层：同一年里「只写了年份」的记录（2021）并到同年有月份的同轮记录（2021-02）。
  // 老数据里同一笔交易常有两种精度，只按月份做 key 会并排显示成两条（如哈勃的本诺电子、博康信息）。
  const byYear = new Map<string, InvestorRef[]>()
  for (const r of out) {
    const m = monthKey(r.date)
    if (!m) continue
    const k = `${r.name}|${m.slice(0, 4)}`
    const bucket = byYear.get(k)
    if (bucket) bucket.push(r)
    else byYear.set(k, [r])
  }
  const drop = new Set<InvestorRef>()
  for (const bucket of byYear.values()) {
    if (bucket.length < 2) continue
    const monthPrecise = bucket.filter(r => !(monthKey(r.date) ?? '').endsWith('-00'))
    const yearOnly = bucket.filter(r => (monthKey(r.date) ?? '').endsWith('-00'))
    if (!monthPrecise.length) continue
    for (const y of yearOnly) {
      const tags = roundTags(y.round)
      if (!tags.size) continue
      const hit = monthPrecise.find(m => [...tags].some(t => roundTags(m.round).has(t)))
      if (!hit) continue
      drop.add(y)
      // 结构化记录常只写年份、但角色标注更准（如「华控基金 follow」vs 文本解析出的 other），
      // 丢弃前把更强的角色带过去，避免合并后从跟投降级成投资方。
      if (ROLE_RANK[y.role] > ROLE_RANK[hit.role]) hit.role = y.role
      if (!hit.note && y.note) hit.note = y.note
    }
  }
  return drop.size ? out.filter(r => !drop.has(r)) : out
}

/** 单家机构在某企业里的投资足迹 */
export interface InvestorCompanyHit {
  company: string
  seg?: string
  industry: string
  listed?: boolean
  /** 该机构在这家企业参与过的轮次（去重、按日期倒序） */
  rounds: { round?: string; date?: string; role: InvestorRole }[]
  /** 最高角色权重（决定列表里显示领投还是跟投） */
  topRole: InvestorRole
  /** 该企业内最近一次出手的月份（YYYY-MM），无日期为 null */
  lastDate: string | null
}

/** 机构维度的聚合结果 */
export interface InvestorAggregate {
  name: string
  kind: InvestorKind
  /** 投资企业数 */
  companyCount: number
  /** 参与轮次总数 */
  dealCount: number
  /** 领投次数 */
  leadCount: number
  /** 上市 / 未上市分布 */
  listedCount: number
  unlistedCount: number
  /** 覆盖的细分环节（去重） */
  segs: string[]
  /** 最近一次出手的月份（YYYY-MM）；决定「近期是否活跃」 */
  lastDate: string | null
  /** 首次出手的月份（YYYY-MM） */
  firstDate: string | null
  /** 近 12 个月参与的轮次数 */
  recent12: number
  /** 近 12 个月出手过的企业数 */
  recentCompanies12: number
  /** 具体企业明细 */
  hits: InvestorCompanyHit[]
}

/**
 * 机构类型索引：机构名 → 类型。
 *
 * 单独从「全池」构建一次（而不是只看当前产业链范围），否则同一家机构在不同范围里
 * 会因命中的企业不同而显示不同类型（如元禾璞华在半导体范围是「其他」、在全池是「风险投资」）。
 * 类型来源优先级：investorsStructured 里人工校正的 kind > 命名规则推断。
 * 按数组引用缓存，范围切换时不重复计算。
 */
const KIND_CACHE = new WeakMap<ResearchCompany[], Map<string, InvestorKind>>()

function kindIndex(companies: ResearchCompany[]): Map<string, InvestorKind> {
  const hit = KIND_CACHE.get(companies)
  if (hit) return hit
  const out = new Map<string, InvestorKind>()
  for (const c of companies) {
    for (const i of c.investorsStructured ?? []) {
      const k = normKind(i.kind)
      if (!k) continue
      const name = normInvestor(i.name)
      const prev = out.get(name)
      // 人工标注优先；同一机构多处标注不一致时，取第一个非 other 的
      if (!prev || prev === 'other') out.set(name, k)
    }
  }
  KIND_CACHE.set(companies, out)
  return out
}

/**
 * 把所有企业的机构记录聚合成「机构 → 投资版图」。
 * 这是「统计机构在半导体领域的投资情况」的核心函数。
 *
 * @param companies 要统计的企业（通常已按产业链范围裁好）
 * @param kindScope 机构类型的判定来源，默认同 companies；传全池可保证跨范围类型一致
 */
export function aggregateInvestors(
  companies: ResearchCompany[],
  kindScope: ResearchCompany[] = companies,
): InvestorAggregate[] {
  const map = new Map<string, InvestorAggregate>()
  const cutoff12 = monthsAgoKey(12)
  const kinds = kindIndex(kindScope)
  for (const c of companies) {
    // 同一企业内同一机构只算一次企业数，但轮次要都记上
    const byName = new Map<string, InvestorCompanyHit>()
    for (const ref of companyInvestors(c)) {
      let hit = byName.get(ref.name)
      if (!hit) {
        hit = {
          company: c.name, seg: c.seg, industry: c.industry, listed: c.listed,
          rounds: [], topRole: 'other', lastDate: null,
        }
        byName.set(ref.name, hit)
      }
      hit.rounds.push({ round: ref.round, date: ref.date, role: ref.role })
      if (ROLE_RANK[ref.role] > ROLE_RANK[hit.topRole]) hit.topRole = ref.role
      const k = monthKey(ref.date)
      if (k && (!hit.lastDate || k > hit.lastDate)) hit.lastDate = k
    }
    for (const [name, hit] of byName) {
      let agg = map.get(name)
      if (!agg) {
        agg = {
          name, kind: kinds.get(name) ?? kindOf(name),
          companyCount: 0, dealCount: 0, leadCount: 0,
          listedCount: 0, unlistedCount: 0, segs: [], lastDate: null, firstDate: null,
          recent12: 0, recentCompanies12: 0, hits: [],
        }
        map.set(name, agg)
      }
      agg.companyCount++
      agg.dealCount += hit.rounds.length
      agg.leadCount += hit.rounds.filter(r => r.role === 'lead').length
      if (hit.listed) agg.listedCount++
      else agg.unlistedCount++
      if (hit.seg && !agg.segs.includes(hit.seg)) agg.segs.push(hit.seg)

      // 近期活跃度：按轮次统计（一家企业今年投两轮记 2 笔），企业数另记一份
      let recent = 0
      for (const r of hit.rounds) {
        const k = monthKey(r.date)
        if (!k) continue
        if (k >= cutoff12) recent++
        if (!agg.firstDate || k < agg.firstDate) agg.firstDate = k
        if (!agg.lastDate || k > agg.lastDate) agg.lastDate = k
      }
      agg.recent12 += recent
      if (recent > 0) agg.recentCompanies12++

      agg.hits.push(hit)
    }
  }
  // 默认按投资企业数降序，其次按领投次数
  const list = [...map.values()]
  for (const a of list) a.hits.sort((x, y) => x.company.localeCompare(y.company, 'zh'))
  list.sort((a, b) => b.companyCount - a.companyCount || b.leadCount - a.leadCount || a.name.localeCompare(b.name, 'zh'))
  return list
}

/** 机构榜的排序维度 */
export type InvestorSort = 'companyCount' | 'dealCount' | 'leadCount' | 'recent'

const cmpDateDesc = (a: string | null, b: string | null): number =>
  (b ?? '').localeCompare(a ?? '')

/** 按指定维度排序（返回新数组，不改原顺序） */
export function sortInvestors(list: InvestorAggregate[], key: InvestorSort): InvestorAggregate[] {
  const out = [...list]
  if (key === 'recent') {
    // 近期出手优先：近 12 个月笔数 → 最近出手月份 → 累计企业数
    out.sort((a, b) =>
      b.recent12 - a.recent12 || cmpDateDesc(a.lastDate, b.lastDate) || b.companyCount - a.companyCount
      || a.name.localeCompare(b.name, 'zh'))
  } else {
    out.sort((a, b) =>
      b[key] - a[key] || b.companyCount - a.companyCount || a.name.localeCompare(b.name, 'zh'))
  }
  return out
}

/** 机构的单笔出手（详情页时间线用，已按日期倒序） */
export interface InvestorDeal {
  company: string
  seg?: string
  industry: string
  listed?: boolean
  round?: string
  /** 原始日期串，保留 2026-03 这种精度 */
  date?: string
  /** 归一后的月份，用于排序 */
  month: string | null
  role: InvestorRole
}

/** 把机构的企业明细摊平成「一笔一笔」的出手记录，最近的在最前 */
export function investorDeals(agg: InvestorAggregate): InvestorDeal[] {
  const out: InvestorDeal[] = []
  for (const h of agg.hits) {
    for (const r of h.rounds) {
      out.push({
        company: h.company, seg: h.seg, industry: h.industry, listed: h.listed,
        round: r.round, date: r.date, month: monthKey(r.date), role: r.role,
      })
    }
  }
  out.sort((a, b) =>
    (b.month ?? '').localeCompare(a.month ?? '') || a.company.localeCompare(b.company, 'zh'))
  return out
}


/** 机构在单个细分环节的投资集中度（可用于「哪些机构押注了设备」这类问题） */
export function investorsBySeg(companies: ResearchCompany[], seg: string): InvestorAggregate[] {
  return aggregateInvestors(companies.filter(c => c.seg === seg))
}
