-- 商业航天产业链重构 + 企业补录（依据慧博资讯 2026-12-07《卫星互联网行业深度》与开源证券公司矩阵）
-- 结构：运载火箭与发射 / 卫星总体与平台 / 星载载荷 / 地面段与核心网 / 运营与应用 / 导弹与防务
-- 企业：新增 16 家；迁移 22 家原有企业；补全 9 家核心企业档案；清理 31 条融资记录里的叙事性「投资方」
-- 对应前端提交：src/research/data.ts（TREE + INDUSTRY_DATA.aerospace）、src/research/investors.ts（过滤规则）

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('蓝箭航天', '—', 'aerospace', 'rocket', false, 'IPO 已问询', null, 0.52, '2026-01', $json${
 "rd": null,
 "ipo": {
  "date": "2025-12-31",
  "note": "2025-07 辅导备案、2025-12 完成验收，2025-12-31 受理，拟募 75 亿元；2026-01-22 首轮问询，2026-06-29 恢复问询。",
  "board": "科创板",
  "stage": "已问询",
  "broker": [
   "中金公司"
  ]
 },
 "rev": 0.52,
 "seg": "rocket",
 "code": "—",
 "desc": "国内最早一批民营火箭企业，液氧甲烷路线，朱雀二号为全球首个入轨的液氧甲烷火箭。",
 "name": "蓝箭航天",
 "tech": [],
 "gross": null,
 "round": "IPO 已问询",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-01",
   "note": "科创板 IPO 已问询，拟募资 75 亿元，按发行方案反推隐含估值约 750 亿元（一级市场最近一轮成交口径约 207 ",
   "round": "IPO 已问询"
  }
 ],
 "industry": "aerospace",
 "customers": "2025 年营收 5209.63 万元、归母净亏损 17.11 亿元、研发费用 9.22 亿元",
 "revGrowth": null,
 "valuation": 750,
 "latestTech": "2026-08-19 朱雀三号遥二一子级成功实现陆地回收，国产可复用火箭跨过「回收即验证」门槛",
 "milestones": [
  "2025-12 科创板 IPO 获受理，拟募 75 亿元",
  "2026-01-22 进入问询",
  "2026-09-30 因财报更新中止，Q4 更新后恢复",
  "胡润 2026 全球独角兽榜估值 750 亿元（一级市场最近一轮口径约 207 亿元）"
 ],
 "lastFunding": "2026-01",
 "latestFunding": "2026-01 · 科创板 IPO 已问询，拟募资 75 亿元，按发行方案反推隐含估值约 750 亿元（一级市场最近一轮成交口径约 207 亿元）。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('天兵科技', '—', 'aerospace', 'rocket', false, 'D 轮', null, null, '2026-07', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "大型可重复使用液体火箭，天龙三号对标猎鹰 9。",
 "name": "天兵科技",
 "tech": [],
 "gross": null,
 "round": "D 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-07",
   "note": "新一轮融资完成，投后估值超 300 亿元；2025-10 D 轮 25 亿元投后 225 亿元。已进入上市辅导。",
   "round": "D 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": 300,
 "latestTech": "天龙三号遥一 2026-04 首飞失利，估值与上市节奏或阶段性承压",
 "milestones": [
  "2026-07 完成新一轮融资，投后估值超 300 亿元（另有 225 亿元口径）",
  "A 股上市辅导中"
 ],
 "lastFunding": "2026-07",
 "latestFunding": "2026-07 · 新一轮融资完成，投后估值超 300 亿元；2025-10 D 轮 25 亿元投后 225 亿元。已进入上市辅导。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('星际荣耀', '—', 'aerospace', 'rocket', false, 'E 轮', null, null, '2026-08', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "国内首家实现火箭成功入轨的民营公司（双曲线一号）。",
 "name": "星际荣耀",
 "tech": [],
 "gross": null,
 "round": "E 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-08",
   "note": "E 轮首批近 10 亿元交割，E 轮计划总募 70 亿元、投前估值 235 亿元；2026-02 D++ 轮 50.37",
   "round": "E 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": 235,
 "latestTech": "双曲线三号计划 2026Q4 首飞，陆上发射、海上回收，一次性运力 14 吨 / 回收状态 8.5 吨",
 "milestones": [
  "2026-02 完成 50.37 亿元 D++ 轮，刷新中国民营火箭单笔融资纪录",
  "2026-08 E 轮近 10 亿元首批交割（银行系 AIC 为主）",
  "科创板 IPO 辅导（天风证券、中信证券）"
 ],
 "lastFunding": "2026-08",
 "latestFunding": "2026-08 · E 轮首批近 10 亿元交割，E 轮计划总募 70 亿元、投前估值 235 亿元；2026-02 D++ 轮 50.37 亿元曾创民营火箭单笔纪录。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('星河动力', '—', 'aerospace', 'rocket', false, 'E 轮', null, null, '2026-08', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "固液并举，谷神星固体火箭发射成功率领先。",
 "name": "星河动力",
 "tech": [],
 "gross": null,
 "round": "E 轮",
 "listed": false,
 "funding": [
  {
   "inv": "硬核坚果资本",
   "date": "2026-08",
   "note": "E 轮（硬核坚果资本）；2026-07 D+ 轮数亿元，2025-09 D 轮 24 亿元，投后估值约 150–158 ",
   "round": "E 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": 158,
 "latestTech": "2026-09-01 智神星一号遥一首飞成功：全长 52 米、起飞质量 283 吨、LEO 运力 7 吨、一子级可复用不少于 25 次",
 "milestones": [
  "2026-09 完成数十亿元 Pre-IPO 轮（宁波开投、瓯海科技等）",
  "IPO 辅导，辅导机构华泰联合"
 ],
 "lastFunding": "2026-08",
 "latestFunding": "2026-08 · E 轮（硬核坚果资本）；2026-07 D+ 轮数亿元，2025-09 D 轮 24 亿元，投后估值约 150–158 亿元。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('中科宇航', '—', 'aerospace', 'rocket', false, 'IPO 已受理', null, 2.77, '2026-03', $json${
 "rd": null,
 "ipo": {
  "date": "2026-03-31",
  "board": "科创板",
  "stage": "已受理",
  "broker": [
   "国泰海通"
  ]
 },
 "rev": 2.77,
 "seg": "rocket",
 "code": "—",
 "desc": "中科院力学所系，固体与液体火箭并行，力箭系列。",
 "name": "中科宇航",
 "tech": [],
 "gross": null,
 "round": "IPO 已受理",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-03",
   "note": "科创板 IPO 获受理，拟募资 41.8 亿元，最近一轮外部股权融资后估值约 149.84 亿元。",
   "round": "IPO 已受理"
  }
 ],
 "industry": "aerospace",
 "customers": "2025 年营收 2.77 亿元、归母净亏损 11.19 亿元",
 "revGrowth": null,
 "valuation": 149.84,
 "latestTech": "力箭一号 2026-09-20 遥十八一箭九星",
 "milestones": [
  "2026-03-31 科创板 IPO 获受理，拟募 41.8 亿元",
  "2026-04-15 进入问询",
  "胡润 2026 榜估值 420 亿元（一级口径约 150 亿元）"
 ],
 "lastFunding": "2026-03",
 "latestFunding": "2026-03 · 科创板 IPO 获受理，拟募资 41.8 亿元，最近一轮外部股权融资后估值约 149.84 亿元。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('东方空间', '—', 'aerospace', 'rocket', false, 'C++ 轮', null, null, '2026-08', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "固液并举、逐步复用，引力一号为全球最大固体运载火箭，引力二号可回收液体火箭在研。",
 "name": "东方空间",
 "tech": [],
 "gross": null,
 "round": "C++ 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-08",
   "note": "2026 年初至今完成 Pre-C 轮、C 轮，融资总额超数十亿元；已开启 C++ 轮融资，资金投向引力二号大型液体可回",
   "round": "C++ 轮"
  },
  {
   "inv": "—",
   "date": "2026-08",
   "note": "同创伟业；上海科创集团；中航弘华；元佑瑞泽",
   "round": "Pre-C轮",
   "amount": "数亿元"
  }
 ],
 "industry": "aerospace",
 "customers": "2026-09-16 引力一号遥三首次执行大型低轨星座组网海上发射；液体火箭零部件本地配套率 65%、整机 80% 可在无锡及周边采购",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "原力-110 液氧煤油发动机（海平面推力 110 吨、40%-110% 深度变推、设计复用 20 次以上）完成长程整机热试车；引力二号预计 2026Q4 具备首飞条件",
 "milestones": [
  "2026-06 入选胡润全球独角兽榜（烟台首家商业航天独角兽）",
  "2026-09 山东鲁航基金 20 亿规模首笔出资投向东方空间",
  "已启动 C++ 轮，近期推进股改"
 ],
 "lastFunding": "2026-08",
 "latestFunding": "2026 年初至今完成 Pre-C 轮、C 轮，融资总额超数十亿元；已开启 C++ 轮融资，资金投向引力二号大型液体可回收火箭。",
 "investorsStructured": [
  {
   "date": "2026-08",
   "name": "同创伟业",
   "role": "follow",
   "round": "Pre-C轮"
  },
  {
   "date": "2026-08",
   "name": "上海科创集团",
   "role": "follow",
   "round": "Pre-C轮"
  },
  {
   "date": "2026-08",
   "name": "中航弘华",
   "role": "follow",
   "round": "Pre-C轮"
  },
  {
   "date": "2026-08",
   "name": "元佑瑞泽",
   "role": "follow",
   "round": "Pre-C轮"
  }
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('深蓝航天', '—', 'aerospace', 'rocket', false, 'C 轮', null, null, '2026-09', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "中大型液体可回收火箭，星云一号 / 星云二号双谱系；雷霆系列针栓式液氧煤油发动机。",
 "name": "深蓝航天",
 "tech": [],
 "gross": null,
 "round": "C 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-09",
   "note": "近 20 亿元 C 轮融资，投向星云一号、二号可回收液体火箭研制；2026-03 另完成 5 亿元 C 轮。",
   "round": "C 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": 50,
 "latestTech": "雷霆 R2.0 完成升级与 200 秒长程试车",
 "milestones": [
  "2026-09 完成 B6、B7 两轮合计近 20 亿元（无锡高新区投控、毅达、海松、宝通科技、宏润建设等）"
 ],
 "lastFunding": "2026-09",
 "latestFunding": "2026-09 · 近 20 亿元 C 轮融资，投向星云一号、二号可回收液体火箭研制；2026-03 另完成 5 亿元 C 轮。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('箭元科技', '—', 'aerospace', 'rocket', false, 'B++ 轮', null, null, '2026-09', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "国内首家完成不锈钢火箭海上飞行回收试验的商业火箭公司，路线为「不锈钢 + 液氧甲烷 + 海上回收」。",
 "name": "箭元科技",
 "tech": [],
 "gross": null,
 "round": "B++ 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-09",
   "note": "B++ 轮完成，半年累计融资超 23 亿元，估值超过独角兽门槛；不锈钢箭体+液氧甲烷路线，元行者一号瞄准塔架捕获回收。",
   "round": "B++ 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": 70,
 "latestTech": "元行者一号 2026 年底具备首飞条件，2027 年内启动商业化发射",
 "milestones": [
  "2026-09 B++ 轮，B/B+/B++ 三轮半年累计融资超 23 亿元，跻身独角兽",
  "杭州钱塘 52 亿元基地开工，规划年产 25 发"
 ],
 "lastFunding": "2026-09",
 "latestFunding": "2026-09 · B++ 轮完成，半年累计融资超 23 亿元，估值超过独角兽门槛；不锈钢箭体+液氧甲烷路线，元行者一号瞄准塔架捕获回收。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('执宇航天', '—', 'aerospace', 'rocket', false, '天使+轮', null, null, '2026-09', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "中小型可回收火箭，裂变号-A 型已完成整箭设计。",
 "name": "执宇航天",
 "tech": [],
 "gross": null,
 "round": "天使+轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-09",
   "note": "亿元级天使+轮融资，老股东加注并引入产业方「投资+订单」模式，裂变号-A 型可复用小火箭计划 2027 年首飞。",
   "round": "天使+轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "裂变号-A 型即将进入整投阶段，计划 2027Q2 达到首飞条件",
 "milestones": [
  "2026-09 亿元级天使+ 轮（北斗集团、民银国际、世纪华通加注，玄虎资本、青科创联新进）"
 ],
 "lastFunding": "2026-09",
 "latestFunding": "2026-09 · 亿元级天使+轮融资，老股东加注并引入产业方「投资+订单」模式，裂变号-A 型可复用小火箭计划 2027 年首飞。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('零壹空间', '—', 'aerospace', 'rocket', false, '未披露', null, null, null, $json${
 "seg": "rocket",
 "code": "—",
 "name": "零壹空间",
 "round": "未披露"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('快舟航天', '—', 'aerospace', 'rocket', false, '战略融资', null, null, '2026-07', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "航天科工火箭，快舟一号甲 / 快舟十一号固体运载火箭。",
 "name": "快舟航天",
 "tech": [],
 "gross": null,
 "round": "战略融资",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-07",
   "note": "2026-06 战略融资超 3 亿元（长江资本、东湖创投），2026-07 股权转让；2026 年初控制权挂牌整体估值约",
   "round": "战略融资"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": 112,
 "latestTech": "",
 "milestones": [
  "2025-07 股东会专题研究 C 轮融资及后续资本运作",
  "2026-09 启动增资"
 ],
 "lastFunding": "2026-07",
 "latestFunding": "2026-06 战略融资超 3 亿元（长江资本、东湖创投），2026-07 股权转让；2026 年初控制权挂牌整体估值约 112 亿元。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('凌空天行', '—', 'aerospace', 'rocket', false, '未披露', null, null, null, $json${
 "seg": "rocket",
 "code": "—",
 "name": "凌空天行",
 "round": "未披露"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('航天动力', '600343.SH', 'aerospace', 'rocket', true, '已上市', null, 3.94, null, $json${
 "rd": null,
 "rev": 3.94,
 "seg": "rocket",
 "code": "600343.SH",
 "desc": "液体火箭发动机泵阀与流体机械。",
 "name": "航天动力",
 "tech": [],
 "gross": 5.84,
 "round": "已上市",
 "listed": true,
 "funding": [],
 "industry": "aerospace",
 "revGrowth": -22.72,
 "valuation": null,
 "latestTech": ""
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('九州云箭', '—', 'aerospace', 'rocket', false, 'C++ 轮', null, null, '2026-03', $json${
 "rd": null,
 "rev": null,
 "seg": "rocket",
 "code": "—",
 "desc": "液氧甲烷火箭发动机，龙云 / 凌云系列，配套多家民营火箭。",
 "name": "九州云箭",
 "tech": [],
 "gross": null,
 "round": "C++ 轮",
 "listed": false,
 "funding": [
  {
   "inv": "上海国际资管、大零号湾投资",
   "date": "2026-03",
   "note": "C++ 轮（上海国际资管、大零号湾投资），历史累计融资约 13.6 亿元，液氧甲烷发动机核心供应商。",
   "round": "C++ 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "",
 "lastFunding": "2026-03",
 "latestFunding": "2026-03 · C++ 轮（上海国际资管、大零号湾投资），历史累计融资约 13.6 亿元，液氧甲烷发动机核心供应商。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('中天火箭', '003009.SZ', 'aerospace', 'rocket', true, '已上市', null, 6.91, null, $json${
 "rd": null,
 "rev": 6.91,
 "seg": "rocket",
 "code": "003009.SZ",
 "desc": "固体火箭、探空火箭与碳/碳复合材料。",
 "name": "中天火箭",
 "tech": [],
 "gross": 21.37,
 "round": "已上市",
 "listed": true,
 "funding": [],
 "industry": "aerospace",
 "revGrowth": 55.63,
 "valuation": null,
 "latestTech": ""
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('上海沪工', '603131.SH', 'aerospace', 'rocket', true, '已上市', null, 7.46, null, $json${
 "rd": null,
 "rev": 7.46,
 "seg": "rocket",
 "code": "603131.SH",
 "desc": "火箭结构件与焊接装备，参股商业火箭公司。",
 "name": "上海沪工",
 "tech": [],
 "gross": 17.77,
 "round": "已上市",
 "listed": true,
 "funding": [],
 "industry": "aerospace",
 "revGrowth": 16.41,
 "valuation": null,
 "latestTech": ""
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('航天驭星', '—', 'aerospace', 'ground-net', false, 'D 轮', null, null, '2026-06', $json${
 "rd": null,
 "rev": null,
 "seg": "ground-net",
 "code": "—",
 "desc": "国内首家商业化卫星测控服务商，商业航天测运控龙头，被称为「太空物业」。",
 "name": "航天驭星",
 "tech": [],
 "gross": null,
 "round": "D 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-06",
   "note": "D 轮系列近 20 亿元，已启动上市辅导；第三方航天测控服务商，服务卫星超 500 颗。",
   "round": "D 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": 100,
 "latestTech": "",
 "milestones": [
  "2026 上半年完成近 20 亿元 D 轮，估值突破百亿元"
 ],
 "lastFunding": "2026-06",
 "latestFunding": "2026 · D 轮系列近 20 亿元，已启动上市辅导；第三方航天测控服务商，服务卫星超 500 颗。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('京济通信', '—', 'aerospace', 'ground-net', false, 'D 轮', null, null, null, $json${
 "rd": null,
 "rev": null,
 "seg": "ground-net",
 "code": "—",
 "desc": "商业航天测控、通信、数传与卫星微波成像/通信载荷。",
 "name": "京济通信",
 "tech": [],
 "gross": null,
 "round": "D 轮",
 "listed": false,
 "funding": [],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "卫星高速数传、相控阵天线、星载综合电子一体化",
 "milestones": [
  "2026-09 D 轮（乔贝资本、人保资本、建信股权、深创投、海通创新等）"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('星移联信', '—', 'aerospace', 'ground-net', false, 'A++ 轮', null, null, '2026-09', $json${
 "rd": null,
 "rev": null,
 "seg": "ground-net",
 "code": "—",
 "desc": "通信载荷系统解决方案，完成国内首个符合 3GPP 5G NTN 标准的星载基站在轨验证。",
 "name": "星移联信",
 "tech": [],
 "gross": null,
 "round": "A++ 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-09",
   "note": "A+、A++ 轮系列合计数亿元，累计完成七轮融资，资金投向卫星通信载荷迭代与扩产。",
   "round": "A++ 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "研制出中国首套基于 3GPP IoT NTN 标准的卫星物联网载荷",
 "milestones": [
  "2026-09 A+ 轮（梁溪科创母基金二期领投）+ A++ 轮（国科投资领投），两轮合计数亿元"
 ],
 "lastFunding": "2026-09",
 "latestFunding": "2026-09 · A+、A++ 轮系列合计数亿元，累计完成七轮融资，资金投向卫星通信载荷迭代与扩产。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('中科天塔', '—', 'aerospace', 'ground-net', false, 'A++轮', null, null, '2026-12', $json${
 "seg": "ground-net",
 "desc": "中科天塔 完成A++轮，金额3亿元，投资方包括建信投资、中银资产、西安财金、长安汇通、中信建投资本。",
 "name": "中科天塔",
 "tech": [],
 "round": "A++轮",
 "listed": false,
 "funding": [
  {
   "inv": "建信投资、中银资产、西安财金、长安汇通、中信建投资本",
   "date": "2026-12",
   "note": "建信投资（领投）；中银资产；西安财金；长安汇通；中信建投资本",
   "round": "A++轮",
   "amount": "3亿元"
  }
 ],
 "industry": "aerospace",
 "descDetail": "",
 "lastFunding": "2026-12",
 "productLine": [],
 "investorsStructured": [
  {
   "date": "2026-12",
   "name": "建信投资",
   "role": "lead",
   "round": "A++轮"
  },
  {
   "date": "2026-12",
   "name": "中银资产",
   "role": "follow",
   "round": "A++轮"
  },
  {
   "date": "2026-12",
   "name": "西安财金",
   "role": "follow",
   "round": "A++轮"
  },
  {
   "date": "2026-12",
   "name": "长安汇通",
   "role": "follow",
   "round": "A++轮"
  },
  {
   "date": "2026-12",
   "name": "中信建投资本",
   "role": "follow",
   "round": "A++轮"
  }
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('垣信卫星', '—', 'aerospace', 'space-service', false, 'B 轮', null, null, '2026-08', $json${
 "rd": null,
 "rev": null,
 "seg": "space-service",
 "code": "—",
 "desc": "千帆星座（G60）建设运营主体，上海国资，一期 1296 颗、远期约 1.5 万颗。",
 "name": "垣信卫星",
 "note": "口径提示：未上市，融资与估值未披露；组网数据为 2026-11 口径。",
 "tech": [
  {
   "date": "2026-11",
   "desc": "一期 1296 颗，已签约巴西等海外市场。",
   "kind": "组网",
   "title": "在轨 274 颗，年底目标 324 星"
  }
 ],
 "gross": null,
 "round": "B 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-08",
   "note": "B 轮 70 亿元，18 家投资方合计持股 13.94%，投后估值约 500.5 亿元；千帆星座在轨已超 250 颗。",
   "round": "B 轮"
  }
 ],
 "industry": "aerospace",
 "customers": "千帆星座在轨 256 颗（2026-09），2026 年底计划累计 324 颗；2025 年营收仅 18.87 万元、净亏 8.9 亿元，2026Q1 营收 0、净亏 1.03 亿元",
 "revGrowth": null,
 "valuation": 500.5,
 "descDetail": "【定位】上海国资背景的低轨星座运营主体，2026-11 在轨 274 颗，冲刺年底 324 星全球商业运营，已签约巴西等海外市场。\n\n【组网】一期 1296 颗，运行于约 1070-1160km；采用平板堆叠构型与 Ku/Ka/Q/V 频段相控阵载荷，单星 260-280kg、设计寿命 7 年；格思航天智慧工厂最快 1 天 1 星，单星成本千万元级。\n\n【判断】商业模式切向 B2B/B2G 出海（一带一路、拉美宽带盲区）、远洋航空与应急；ITU 履约（2029 年前约 1300 颗）是硬约束，组网速度取决于火箭运力。",
 "latestTech": "",
 "milestones": [
  "2024 年 67 亿元 A 轮",
  "2026-08 完成约 70 亿元 B 轮（18 家投资方，对应持股 13.94%，估值约 500 亿元）",
  "2026-09 阿里创投、上汽金控新增入股"
 ],
 "lastFunding": "2026-08",
 "productLine": [
  "千帆星座（G60）低轨宽带",
  "海外宽带与海事/航空接入",
  "手机直连演进"
 ],
 "latestFunding": "2026-08 · B 轮 70 亿元，18 家投资方合计持股 13.94%，投后估值约 500.5 亿元；千帆星座在轨已超 250 颗。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('时空道宇', '—', 'aerospace', 'space-service', false, '战略融资', null, null, '2025-12', $json${
 "rd": null,
 "rev": null,
 "seg": "space-service",
 "code": "—",
 "desc": "吉利旗下商业航天，未来出行星座一期 64 星，服务智能车联网与高精定位。",
 "name": "时空道宇",
 "note": "口径提示：未上市；组网数据为 2026-11 口径。",
 "tech": [
  {
   "date": "2026-11",
   "desc": "服务智能车联网与高精定位。",
   "kind": "组网",
   "title": "未来出行星座一期 64 星完成部署"
  }
 ],
 "gross": null,
 "round": "战略融资",
 "listed": false,
 "funding": [
  {
   "inv": "浙江新能源汽车产业基金",
   "date": "2025-12",
   "note": "2025 年获浙江新能源汽车产业基金 20 亿元，历史累计融资约 20 亿元；计划 2026 年底前后 IPO，64 星",
   "round": "战略融资"
  }
 ],
 "industry": "aerospace",
 "customers": "吉利汽车生态",
 "revGrowth": null,
 "valuation": null,
 "descDetail": "【定位】吉利控股旗下商业航天公司，把车规级供应链引入卫星制造，台州卫星超级工厂约 30 人即可实现最快 28 天 1 星、年产 500 颗。\n\n【组网】未来出行星座一期 64 星完成部署，赋能智能车联网、高精定位与自动驾驶；批量化生产后单星成本直降 45%。\n\n【判断】差异化在「车—星—云」闭环，商业模式依赖吉利生态；对外销售与政府项目是增量。",
 "latestTech": "",
 "lastFunding": "2025-12",
 "productLine": [
  "未来出行星座",
  "车载卫星通信终端",
  "高精定位服务"
 ],
 "latestFunding": "2025 年获浙江新能源汽车产业基金 20 亿元，历史累计融资约 20 亿元；计划 2026 年底前后 IPO，64 星物联网星座。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('航天科技', '000901.SZ', 'aerospace', 'missile', true, '已上市', null, 33.53, null, $json${
 "rd": null,
 "rev": 33.53,
 "seg": "missile",
 "code": "000901.SZ",
 "desc": "飞航导弹与精确制导武器配套。",
 "name": "航天科技",
 "tech": [],
 "gross": 22.96,
 "round": "已上市",
 "listed": true,
 "funding": [],
 "industry": "aerospace",
 "revGrowth": -18.0,
 "valuation": null,
 "latestTech": ""
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('震有科技', '688418.SH', 'aerospace', 'ground-net', true, '已上市', 39.32, null, null, $json${
 "seg": "ground-net",
 "code": "688418.SH",
 "desc": "卫星核心网稀缺标的，国内少数同时具备地面与星载核心网能力、拿齐入网证的企业。",
 "name": "震有科技",
 "note": "口径提示：市值与估值为 2026-12-07 收盘口径；PE 为负反映仍处投入期。",
 "tech": [
  {
   "date": "2025-12",
   "desc": "公司卫星核心网在运营商现网长期运行。",
   "kind": "订单",
   "title": "天通一号稳定服务近 600 万用户"
  },
  {
   "date": "2026-11",
   "desc": "统一 5G NTN 核心网成为星地融合的前置条件。",
   "kind": "行业",
   "title": "《新一代通信网建设实施方案》提出 2030 年低轨卫星互联网基本建成"
  }
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "customers": "中国电信（天通一号）、北斗与高通量卫星项目、国内两大低轨星座",
 "descDetail": "【定位】2005 年成立的通信系统设备商，公网与专网并重，从 3G 到 5G 核心网积累延伸至天通、北斗、高通量与低轨星座。\n\n【产品】地面大区核心网（AMF/SMF/UPF）、星载轻量化核心网、信关站配套与卫星终端，提供语音、数据、短消息、信令端到端服务；另有 DCI 光传输（GTN6800-M2）与低空指挥调度产品。\n\n【卡位】卫星核心网需支撑大规模用户接入，并满足电信级可靠性与多场景适配，监管需通过约 20 项入网证。公司是国内「拿齐入网证」且同时具备地面与星载核心网能力、有低轨星座核心网建设经验的两家公司之一。天通一号项目已稳定服务近 600 万用户（截至 2025-12-19 口径）。\n\n【判断】核心网是「天地一张网」的协议闭环，价值集中在软件、集成与 License；测算 2026-2030 年国内核心网市场 43.0-86.3 亿元，星载载荷与软件 License 占比超 55%。风险是星座招标节奏与回款。",
 "productLine": [
  "地面核心网：AMF / SMF / UPF 全套网元，支持 5G NTN",
  "星载核心网：轻量化网元上星，配合星间激光路由",
  "信关站与终端：馈电、协议网关、卫星终端",
  "DCI 光传输：GTN6800-M2 开放式线路系统"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('信科移动', '688387.SH', 'aerospace', 'ground-net', true, '已上市', 332.64, null, null, $json${
 "seg": "ground-net",
 "code": "688387.SH",
 "desc": "中国信科旗下 5G 系统设备商，具备星载基站、相控阵天线、信关站与核心网全系列能力。",
 "name": "信科移动",
 "note": "口径提示：科创板未盈利上市（-U）；市值 2026-12-07 收盘口径。",
 "tech": [
  "星载再生式 NTN 基站载荷：把基站搬上星，配套地面信关站整套系统",
  "星载相控阵天线与一体化信关站基带设备",
  "ITU 6G 卫星研究项目联合编辑人，参与星地融合标准制定"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "customers": "国内两大低轨星座、三大电信运营商",
 "descDetail": "【定位】中国信科集团旗下移动通信设备平台，科创板「-U」未盈利标的，5G 系统设备与天馈为主要收入来源。\n\n【卫星布局】深度参与星地融合与卫星互联网标准制定，是 ITU 首个 6G 卫星研究项目《卫星国际移动通信（IMT）未来技术趋势》的联合编辑人；2023 年上半年 5G 卫星互联网解决方案首次上星。产品覆盖星载再生式基站、星载相控阵天线、一体化信关站基带与协议网关、地面核心网。\n\n【卡位】国内少数能同时提供「星上基站 + 地面信关站 + 核心网」的厂商，在 GW 与千帆的地面段招标中具备整包能力。\n\n【判断】卫星业务目前占比仍低，弹性来自星座地面段资本开支；关注信关站与核心网中标份额。",
 "productLine": [
  "星载基站：再生式 NTN 载荷",
  "星载相控阵天线",
  "信关站：基带设备、协议网关",
  "地面核心网与 5G 系统设备"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('创意信息', '300366.SZ', 'aerospace', 'ground-net', true, '已上市', 45.57, null, null, $json${
 "seg": "ground-net",
 "code": "300366.SZ",
 "desc": "通过创智联恒布局「星上载荷—信关站馈电基带—终端基带」端到端，配套 GW-A2 星座。",
 "name": "创意信息",
 "note": "口径提示：卫星业务主体为参股公司创智联恒，收入贡献尚未单独披露。",
 "tech": [
  "星上通信载荷完成在轨验证，配套 GW-A2 星座",
  "信关站馈电基带小批量出货，获四川首台套认定",
  "低轨卫星单芯片基带模组：降本约 70%、减重约 50%"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "customers": "中国星网 GW-A2、中国电信/中国联通终端集采、电力与应急行业",
 "descDetail": "【定位】原以大数据、数据库（万里数据库）与通信技术服务为主，卫星互联网能力集中在参股公司四川创智联恒（2018 年成立，国投创业、成都高投等参股）。\n\n【产品】空间段：自研星上通信载荷、基带处理单元与在轨软件，已在 GW-A2 星座配套并完成在轨验证；地面段：信关站馈电基带、核心网网关，获四川首台套认定并小批量出货；用户段：低轨卫星单芯片基带模组，降本约 70%、减重约 50%，中标运营商框架集采。\n\n【卡位】国内少数同时掌握「星上载荷 + 地面基带 + 终端模组」端到端技术的民营企业，兼容 3GPP R17/R18、全链路国产化。\n\n【判断】卫星业务基数小、整体业绩仍承压，短期难扭转报表；跟踪创智联恒的批量供货与厂房投产进度。",
 "productLine": [
  "星载通信载荷与基带处理单元",
  "信关站馈电基带、核心网网关",
  "卫星终端基带模组、便携站与车载/船载终端"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('盛路通信', '002446.SZ', 'aerospace', 'space-payload', true, '已上市', 55.84, null, null, $json${
 "seg": "space-payload",
 "code": "002446.SZ",
 "desc": "通信天线与射频器件厂商，卫星相控阵天线与地面站天线配套。",
 "name": "盛路通信",
 "note": "口径提示：环节归属依据开源证券《中国国内卫星互联网相关公司》矩阵。",
 "tech": [
  "卫星相控阵天线与地面站天线",
  "基站天线、微波天线与射频器件"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "descDetail": "【定位】以基站天线、微波天线与射频器件为主业，产品覆盖运营商网络与专网通信。\n\n【卫星布局】研报将其列为星网系统卫星制造环节的「相控阵天线」配套商，同时具备地面站天线能力；在低轨星座相控阵天线与馈电链路天线上有产品储备。\n\n【判断】卫星业务占比仍小，估值更多反映天线主业与卫星主题；跟踪相控阵天线在星座中的定点与批产份额。",
 "productLine": [
  "卫星相控阵天线",
  "地面站/信关站天线",
  "基站天线与微波天线",
  "射频器件"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('佳缘科技', '301117.SZ', 'aerospace', 'space-payload', true, '已上市', 17.32, null, null, $json${
 "seg": "space-payload",
 "code": "301117.SZ",
 "desc": "军工信息安全与星载加密板卡，卫星载荷数据安全的稀缺标的。",
 "name": "佳缘科技",
 "note": "口径提示：证券简称 ST 佳缘；环节归属依据开源证券矩阵。",
 "tech": [
  "星载加密板卡与星地/星间数据安全",
  "卫星载荷数据处理"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "descDetail": "【定位】以军工信息安全、数据处理与信息化产品为主，客户集中在军工与政府领域。\n\n【卫星布局】研报将其列为星网系统卫星制造环节的「加密板卡」配套商，聚焦卫星载荷信息安全与星地/星间数据安全。\n\n【判断】卫星安全是星座组网的隐性刚需，但公司体量小、订单集中；证券简称已为 ST 佳缘，需关注经营与合规风险。",
 "productLine": [
  "星载加密板卡",
  "信息安全与数据处理产品"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('中瓷电子', '003031.SZ', 'aerospace', 'space-payload', true, '已上市', 350.74, null, null, $json${
 "seg": "space-payload",
 "code": "003031.SZ",
 "desc": "电子陶瓷外壳龙头（中电 13 所体系），星载射频器件与封装配套。",
 "name": "中瓷电子",
 "note": "口径提示：环节归属依据开源证券矩阵。",
 "tech": [
  "氮化铝陶瓷外壳：高功率射频器件封装与散热",
  "HTCC 多层陶瓷与光通信器件外壳"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "descDetail": "【定位】国内电子陶瓷封装外壳龙头，产品覆盖氮化铝/氧化铝陶瓷外壳、HTCC 多层陶瓷与光通信器件外壳，控股股东为中电科十三所体系。\n\n【卫星布局】研报将其列为星网系统卫星制造环节的「射频器件」配套，氮化铝陶瓷外壳用于高功率射频器件与相控阵模块封装，兼顾散热与气密性。\n\n【判断】受益于星载相控阵通道数提升与国产化，但卫星收入占比未单独披露；主要变量是射频器件客户的批产节奏。",
 "productLine": [
  "氮化铝/氧化铝陶瓷外壳",
  "HTCC 多层陶瓷基板",
  "光通信器件外壳",
  "射频器件封装"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('西测测试', '301306.SZ', 'aerospace', 'space-payload', true, '已上市', 50.78, null, null, $json${
 "seg": "space-payload",
 "code": "301306.SZ",
 "desc": "第三方环境与可靠性试验机构，覆盖卫星载荷与整星测试。",
 "name": "西测测试",
 "note": "口径提示：环节归属依据开源证券矩阵。",
 "tech": [
  "卫星载荷环境与可靠性试验",
  "电磁兼容与元器件筛选"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "descDetail": "【定位】独立的第三方检验检测机构，主业为环境与可靠性试验、电磁兼容、元器件筛选与失效分析。\n\n【卫星布局】研报将其列为星网与 G60 两个系统的「载荷测试」配套。卫星批产把「单台充分验证」变成「批次抽样 + 产线快筛」，第三方检测需求随星座放量。\n\n【判断】检测是典型的产能与服务网络生意，弹性来自星座批产节拍；关注航天检测产能利用率与单价。",
 "productLine": [
  "环境与可靠性试验",
  "电磁兼容测试",
  "元器件筛选与失效分析"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('盟升电子', '688311.SH', 'aerospace', 'space-service', true, '已上市', 36.93, null, null, $json${
 "seg": "space-service",
 "code": "688311.SH",
 "desc": "卫星导航与卫星通信终端厂商，覆盖机载、弹载与船载终端。",
 "name": "盟升电子",
 "note": "口径提示：环节归属依据开源证券矩阵。",
 "tech": [
  "机载/弹载卫星通信终端",
  "北斗导航终端与抗干扰天线"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "descDetail": "【定位】以卫星导航终端、卫星通信终端与天线为主业，客户以军工与行业用户为主。\n\n【产品】北斗导航终端与抗干扰天线、卫星通信终端（机载、弹载、船载）、微波与射频组件。\n\n【判断】研报将其列为星网系统终端设备配套；军品订单节奏决定业绩，卫星互联网消费级终端是远期期权。",
 "productLine": [
  "卫星通信终端（机载/弹载/船载）",
  "北斗导航终端",
  "天线与射频组件"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('信维通信', '300136.SZ', 'aerospace', 'space-service', true, '已上市', 402.41, null, null, $json${
 "seg": "space-service",
 "code": "300136.SZ",
 "desc": "高频连接器与毫米波天线厂商，星链地面终端连接器核心供应商。",
 "name": "信维通信",
 "note": "口径提示：环节归属依据开源证券矩阵。",
 "tech": [
  "星链地面终端高频高速连接器",
  "卫星终端毫米波天线与模组"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "customers": "北美卫星终端客户、消费电子头部品牌",
 "descDetail": "【定位】消费电子射频元器件平台，产品含天线、无线充电、高频高速连接器、毫米波模组与精密结构件。\n\n【卫星布局】研报将其列为终端环节的「终端连接器」配套；公司是星链地面终端高频高速连接器的核心供应商，并在墨西哥布局产能配套北美客户，同时切入卫星终端毫米波天线。\n\n【判断】卫星终端放量直接拉动连接器用量，但客户集中度高、海外产能与关税是变量。",
 "productLine": [
  "高频高速连接器",
  "毫米波天线模组",
  "天线与无线充电",
  "精密结构件"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('旭升集团', '603305.SH', 'aerospace', 'space-service', true, '已上市', 132.44, null, null, $json${
 "seg": "space-service",
 "code": "603305.SH",
 "desc": "铝合金精密结构件厂商，星链地面终端壳体供应商，延伸卫星与火箭结构件。",
 "name": "旭升集团",
 "note": "口径提示：环节归属依据开源证券矩阵；卫星/火箭结构件尚未形成大额定点。",
 "tech": [
  "星链地面终端铝合金壳体：高压压铸 + 轻量化",
  "卫星星体壳体、桁架与太阳翼支架送样",
  "火箭发动机结构件与贮箱加强框对接"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "customers": "SpaceX（星链终端）、中国星网、蓝箭航天、星际荣耀",
 "descDetail": "【定位】以铝合金高压压铸与精密机加工为主业，长期服务新能源汽车与储能客户。\n\n【卫星布局】2019 年起直供 SpaceX 星链地面终端铝合金轻量化壳体（托盘、支架等），并在泰国、墨西哥布局产能应对本地化要求；卫星端完成星体壳体、桁架、太阳翼支架、散热结构件多轮送样，火箭端对接发动机结构件与贮箱加强框。国内客户包括中国星网、蓝箭航天、星际荣耀。\n\n【判断】星链终端壳体是成熟业务，但订单随客户产地策略波动；卫星/火箭结构件仍处送样与小批量阶段，是远期弹性。",
 "productLine": [
  "星链终端壳体、托盘与支架",
  "卫星结构件（壳体/桁架/太阳翼支架）",
  "新能源汽车铝合金结构件"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('通宇通讯', '002792.SZ', 'aerospace', 'space-service', true, '已上市', 115.95, null, null, $json${
 "seg": "space-service",
 "code": "002792.SZ",
 "desc": "基站天线与射频器件厂商，NTN 信关站天线、终端天线与波束跟踪配套。",
 "name": "通宇通讯",
 "note": "口径提示：环节归属依据开源证券矩阵。",
 "tech": [
  "NTN 信关站天线与波束跟踪",
  "Ka/Ku 双频相控阵终端天线"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "descDetail": "【定位】以基站天线、射频器件与微波天线为主业，海外运营商渠道占比较高。\n\n【卫星布局】研报将其列为终端环节的「终端天线」配套；公司具备 Ka/Ku 双频相控阵、NTN 信关站天线、射频前端与波束跟踪天线能力，MacroWiFi 天线模组面向星链终端覆盖场景。\n\n【判断】卫星天线是主业能力的延伸，弹性取决于信关站与终端出货；关注海外客户认证与订单落地。",
 "productLine": [
  "信关站天线",
  "终端天线与 MacroWiFi 模组",
  "基站天线与射频器件"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('飞沃科技', '301232.SZ', 'aerospace', 'rocket', true, '已上市', 49.7, 21.03, null, $json${
 "seg": "rocket",
 "code": "301232.SZ",
 "desc": "风电紧固件龙头，通过并购建成「火箭发动机 3D 打印—箭体结构件—精密件」体系。",
 "name": "飞沃科技",
 "note": "口径提示：营收为 2026 前三季口径；市值 2026-12-07 收盘。",
 "tech": [
  {
   "date": "2026-11",
   "desc": "商业航天由研发认证转向批量交付，在手订单充足。",
   "kind": "业绩",
   "title": "2026 前三季营收 21.03 亿元，非风电收入 +224%"
  },
  {
   "date": "2026-01",
   "desc": "从发动机内部件延伸到箭体大型结构件。",
   "kind": "并购",
   "title": "收购四川光合空间 60%，切入整流罩、舱段与贮箱"
  },
  {
   "date": "2025-12",
   "desc": "产品覆盖喷注器、燃烧室、收扩段、扩张段与涡轮泵。",
   "kind": "并购",
   "title": "收购成都新杉宇航 60%，切入火箭发动机 3D 打印"
  }
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "customers": "星河动力、天兵科技、九州云箭、蓝箭航天",
 "descDetail": "【定位】全球风电紧固件细分龙头，2023 年创业板上市，2025 年起以并购切入商业航天，形成「风电为基、空天为翼」的双主业。\n\n【商业航天布局】动力：控股成都新杉宇航（60%），SLM 金属 3D 打印喷注器、燃烧室、收扩段、涡轮泵；控股西安创航（60%），阀门组件精密机加；控股四川瀚烁（60%），接管嘴、螺柱与泄漏/强度/平衡检测。结构：控股四川光合空间（60%），金属整流罩、舱段与贮箱。\n\n【经营】2026 前三季营收 21.03 亿元（+10.79%）、归母 -841.62 万元；非风电板块收入 1.41 亿元（+224%），由研发认证转向批量交付，在手订单较为充足；贮箱产线预计 2026 年底设备陆续到位。\n\n【客户】已进入星河动力、天兵科技、九州云箭、蓝箭航天供应体系。\n\n【判断】商业航天是目前 A 股少见的「发动机 + 结构件 + 精密件」全环节配套标的，但体量仍小、盈利受风电主业与并购整合拖累。",
 "productLine": [
  "火箭发动机 3D 打印件：喷注器、燃烧室、涡轮泵",
  "箭体结构件：金属整流罩、舱段、贮箱",
  "发动机精密件：阀门组件、接管嘴、螺柱",
  "风电紧固件与塔筒"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('超捷股份', '301005.SZ', 'aerospace', 'rocket', true, '已上市', 77.63, null, null, $json${
 "seg": "rocket",
 "code": "301005.SZ",
 "desc": "精密紧固件企业，商业火箭箭体结构件核心供应商，单枚配套价值约 2500-3000 万元。",
 "name": "超捷股份",
 "note": "口径提示：环节归属依据开源证券矩阵与公开报道；市值 2026-12-07 收盘。",
 "tech": [
  "商业火箭箭体壳段与贮箱连接件",
  "PEEK 高分子紧固件延伸机器人"
 ],
 "round": "已上市",
 "listed": true,
 "industry": "aerospace",
 "customers": "蓝箭航天、天兵科技、智元机器人（小批量）",
 "descDetail": "【定位】以高端精密紧固件为主业，产品用于汽车、电子与航空航天。\n\n【商业航天】商业火箭箭体结构件核心供应商，配套箭体壳段、燃料贮箱连接部件，客户包括蓝箭航天、天兵科技；地处亦庄，深度绑定当地商业火箭生态，单枚火箭结构件配套价值约 2500-3000 万元。\n\n【延伸】PEEK 高分子紧固件向人形机器人送样，已拿到智元机器人小批量订单。\n\n【判断】业绩与火箭发射频次强相关，订单波动大；结构件价值量高但毛利受材料与工艺影响。",
 "productLine": [
  "火箭箭体结构件与连接件",
  "高端精密紧固件",
  "PEEK 轻量化紧固件"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('中国星网', null, 'aerospace', 'space-service', false, '央企', null, null, null, $json${
 "seg": "space-service",
 "desc": "GW 星座建设运营主体，规划 12992 颗，国家级空天一体 6G 基础设施。",
 "name": "中国星网",
 "note": "口径提示：未上市央企，无公开融资与市值口径。",
 "tech": [
  {
   "date": "2026-11",
   "desc": "GW 星座进入批量组网放量期，在轨超 240 颗。",
   "kind": "组网",
   "title": "低轨 30 组卫星以长征八号甲发射成功"
  },
  {
   "date": "2026-11",
   "desc": "GW 作为国家级空间网络主体受益。",
   "kind": "政策",
   "title": "《新一代通信网建设实施方案》提出 2030 年低轨卫星互联网基本建成"
  }
 ],
 "round": "央企",
 "listed": false,
 "industry": "aerospace",
 "descDetail": "【定位】2021 年 4 月成立的中国卫星网络集团，统筹卫星互联网规划与 GW 星座建设，是我国第一个巨型卫星互联网计划、首个空天一体 6G 互联网计划。\n\n【组网】GW 星座规划 12992 颗：GW-A59 子星座 6080 颗，分布在 500km 以下极低轨；GW-A2 子星座 6912 颗，分布在 1145km 近地轨道。2026 年 11 月在轨已超 240 颗，11 月 20 日以长征八号甲在海南商业航天发射场完成低轨 30 组发射。\n\n【路线】大型高通量骨干网，搭载全数字波束赋形相控阵与 Tbps 级星间激光；未来推出手机直连。\n\n【判断】作为甲方，其招标节奏决定整条产业链的订单；ITU 履约（2029 年前约 1300 颗）是硬约束。",
 "productLine": [
  "GW-A59：6080 颗，500km 以下极低轨",
  "GW-A2：6912 颗，1145km 近地轨道",
  "手机直连与空天一体 6G"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('国电高科', null, 'aerospace', 'space-service', false, '未披露', null, null, null, $json${
 "seg": "space-service",
 "desc": "天启星座运营方，国内窄带卫星物联网实现规模化商业闭环。",
 "name": "国电高科",
 "note": "口径提示：未上市，融资与估值未披露。",
 "tech": [
  {
   "date": "2025-11",
   "desc": "天启星座所在赛道获得商用准入。",
   "kind": "政策",
   "title": "工信部启动卫星物联网业务商用试验"
  }
 ],
 "round": "未披露",
 "listed": false,
 "industry": "aerospace",
 "descDetail": "【定位】北京国电高科，建设运营天启星座（窄带卫星物联网），面向低功耗、小数据量的远程采集场景。\n\n【场景】水利、电力、油气、物流、农业与应急，终端成本与资费低于宽带卫星，商业闭环早于低轨宽带。\n\n【政策】2025 年 11 月工信部启动卫星物联网业务商用试验，把卫星通信应用边界从宽带接入扩展到低速数据采集。\n\n【判断】窄带物联网是卫星互联网最先跑通现金流的细分，但单用户 ARPU 低，规模效应依赖终端出货。",
 "productLine": [
  "天启星座窄带物联网通信",
  "行业数据采集终端与模组"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('蓝箭鸿擎', null, 'aerospace', 'space-service', false, '未披露', null, null, null, $json${
 "seg": "space-service",
 "desc": "蓝箭航天旗下卫星公司，申报鸿鹄-3 万星级星座作为运力与频轨储备。",
 "name": "蓝箭鸿擎",
 "note": "口径提示：未上市，公开信息有限；组网进度以 ITU 申报与试验星为准。",
 "tech": [
  "鸿鹄-3 万星级星座频轨申报",
  "与朱雀系列火箭的箭星一体化"
 ],
 "round": "未披露",
 "listed": false,
 "industry": "aerospace",
 "descDetail": "【定位】蓝箭航天体系内的卫星与星座公司，承担「箭—星」一体化布局。\n\n【星座】申报鸿鹄-3 号万星级星座，作为运力与频轨资源储备；与蓝箭朱雀系列火箭形成自建运力 + 自营星座的闭环。\n\n【判断】处于早期频轨储备与试验阶段，公开组网进度与融资信息有限；价值在于为蓝箭火箭提供稳定发射需求。",
 "productLine": [
  "鸿鹄-3 星座规划与组网",
  "卫星平台与载荷"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('中国卫通', '601698.SH', 'aerospace', 'space-service', true, '已上市', null, 17.99, null, $json${
 "rd": null,
 "rev": 17.99,
 "seg": "space-service",
 "code": "601698.SH",
 "desc": "国内唯一自主可控商用通信广播卫星运营商，持通信运营牌照、19 颗在轨。",
 "name": "中国卫通",
 "note": "口径提示：盈利预测为研报口径（2026-12）；市值为 2026-12-07 收盘。",
 "tech": [
  {
   "date": "2026-11",
   "desc": "低轨组网提速，高轨转发器业务承压。",
   "kind": "行业",
   "title": "GW 星座在轨超 240 颗、千帆 274 颗"
  },
  {
   "date": "2025-12",
   "desc": "与中远海运等企业深化合作。",
   "kind": "订单",
   "title": "宽窄带融合 VSAT 在 50 个海上平台商用"
  },
  {
   "date": "2025-12",
   "desc": "首次将自有平台开发能力赋能航司运营。",
   "kind": "订单",
   "title": "与国航签订系统开发服务协议"
  }
 ],
 "gross": 24.27,
 "round": "已上市",
 "listed": true,
 "funding": [],
 "industry": "aerospace",
 "customers": "中远海运、国航、民航大学、广电与应急部门",
 "revGrowth": -2.88,
 "valuation": null,
 "descDetail": "【定位】中国航天科技集团旗下卫星运营平台，国内拥有自主可控商用通信广播卫星资源的基础电信运营企业，持工信部通信运营牌照，在轨 19 颗。\n\n【业务】转发器租赁与卫星宽带，覆盖广电传输、应急通信、航空与航海宽带。截至 2025 年末，宽窄带融合 VSAT 已在 50 个海上平台商用；中标民航大学创新平台国家级项目，与国航签订系统开发服务协议，首次把自有平台能力输出给航司。\n\n【财务】研报下调 2026E 收入至 30.9 亿元、归母 5.57 亿元（前值 39.1 / 7.83 亿元），新增 2027-2028E 归母 7.39 / 9.88 亿元，对应 PE 250 / 189 / 141 倍；当前 PE(TTM) 高于 2019 年上市以来均值 126 倍。\n\n【判断】高轨转发器业务受低轨带宽成本竞争压制，增量在航空航海与应急；估值已充分反映卫星互联网「0→1」预期。跟踪海空用户数、中星 27 研制与中星 26 地面站二期投产节奏。",
 "latestTech": "",
 "productLine": [
  "卫星转发器租赁与带宽服务",
  "航空/航海动中通与 VSAT 解决方案",
  "应急通信与广电传输",
  "中星系列高通量卫星资源"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('中国卫星', '600118.SH', 'aerospace', 'space-system', true, '已上市', null, 39.56, null, $json${
 "rd": null,
 "rev": 39.56,
 "seg": "space-system",
 "code": "600118.SH",
 "desc": "航天五院卫星制造与应用上市平台，覆盖卫星平台、载荷、终端与行业应用。",
 "name": "中国卫星",
 "note": "口径提示：营收口径为 2026 前三季；市值为 2026-12-07 收盘。",
 "tech": [
  {
   "date": "2026-10",
   "desc": "卫星研制验收节点增加，毛利率与费用率同步改善。",
   "kind": "业绩",
   "title": "2026 前三季扭亏为盈"
  },
  {
   "date": "2026-06",
   "desc": "星地融合渐近，卫星应用向大众通信与物联网延伸。",
   "kind": "行业",
   "title": "6G 技术试验进入第二阶段"
  }
 ],
 "gross": 13.26,
 "round": "已上市",
 "listed": true,
 "funding": [],
 "industry": "aerospace",
 "revGrowth": 27.52,
 "valuation": null,
 "descDetail": "【定位】航天五院控股的卫星制造与应用平台，五院在人才、核心技术、基础设施上提供支撑。\n\n【业务】卫星平台与载荷研制、用户终端、行业应用，正从「卫星制造商」向「空天信息服务商」延伸。2026H1 我国航天发射规模创历史同期新高，载人航天、月球与深空探测持续推进；2026 前三季卫星研制合同达到验收条件的履约节点增加，毛利率与费用率同步改善，实现扭亏为盈。\n\n【判断】收入按验收节点确认，季度波动大；6G 技术试验进入第二阶段、星地融合渐近，公司具备天地一体信息服务基础。跟踪卫星研制合同验收节奏与低轨星座总装份额。",
 "latestTech": "",
 "productLine": [
  "卫星平台与载荷研制",
  "小卫星总装与测试",
  "用户终端与行业应用",
  "卫星遥感/通信/导航应用"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('铖昌科技', '001270.SZ', 'aerospace', 'space-payload', true, '已上市', null, 3.15, null, $json${
 "rd": null,
 "rev": 3.15,
 "seg": "space-payload",
 "code": "001270.SZ",
 "desc": "国内稀缺的民营星载 T/R 芯片供应商，覆盖 GaAs/GaN、L-W 波段。",
 "name": "铖昌科技",
 "note": "口径提示：营收为 2025 年报口径；市值为 2026-12-07 收盘。",
 "tech": [
  {
   "date": "2026-07",
   "desc": "面向下一代低轨通信卫星与地面配套设备。",
   "kind": "产品",
   "title": "卫星通信 T/R 芯片新批次计划 2026H2 交付"
  },
  {
   "date": "2026-05",
   "desc": "星载相控阵需求持续释放。",
   "kind": "订单",
   "title": "多系列遥感星座 T/R 芯片批量交付"
  }
 ],
 "gross": 82.29,
 "round": "已上市",
 "listed": true,
 "funding": [],
 "industry": "aerospace",
 "customers": "星载遥感星座、机载通信相控阵、地面高功率雷达",
 "revGrowth": 2.86,
 "valuation": null,
 "descDetail": "【定位】深耕 T/R 芯片设计十余年，产品覆盖固态微波产业链核心环节，是国内稀缺的民营星载 T/R 芯片供应商。\n\n【产品】功率放大、低噪声放大、收发前端、幅相控制、无源五类芯片；工艺覆盖硅基、GaAs 与 GaN；频率覆盖 L 至 W 波段；产品上千种，质量达宇航级。\n\n【应用】星载：卫星雷达 T/R 芯片核心供应商，参与多项国家重点项目，多系列遥感星座批量交付；机载：通信相控阵天线 T/R 芯片，已成主要营收来源之一；地面：GaN 功放用于高功率相控阵雷达。卫星通信：星载与地面用 T/R 芯片领先推出，新批次计划 2026 年下半年交付；并拓展气象雷达、水利雷达、低空监测与无人机防御。\n\n【判断】低轨星座批产是最大弹性，但收入体量仍小（2025 年 3.15 亿元），估值对订单节奏极敏感。",
 "latestTech": "",
 "productLine": [
  "功率放大器芯片",
  "低噪声放大器芯片",
  "收发前端芯片",
  "幅相控制芯片",
  "无源类芯片"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('上海瀚讯', '300762.SZ', 'aerospace', 'space-payload', true, '已上市', null, 2.04, null, $json${
 "rd": null,
 "rev": 2.04,
 "seg": "space-payload",
 "code": "300762.SZ",
 "desc": "宽带移动通信设备商，千帆（G60）通信载荷主供，覆盖载荷、信关站与终端。",
 "name": "上海瀚讯",
 "note": "口径提示：环节归属与客户关系依据公开报道与研报。",
 "tech": [
  "星上宽带通信交换组网与基带处理",
  "地面信关站宽带节点设备",
  "卫星通信终端"
 ],
 "gross": 15.94,
 "round": "已上市",
 "listed": true,
 "funding": [],
 "industry": "aerospace",
 "customers": "垣信卫星（千帆）、格思航天",
 "revGrowth": -32.99,
 "valuation": null,
 "descDetail": "【定位】军用专网宽带通信供应商，股东上海联投持有垣信卫星、格思航天股权，深度绑定 G60 星链。\n\n【产品】星上宽带通信交换组网子系统、星上宽带通信协议与基带信号处理、地面信关站宽带节点设备、卫星终端，是国内极少数能提供低轨宽带载荷、地面基站与核心网全套方案的厂商。\n\n【判断】千帆组网节奏是核心变量，载荷单价与批产一致性决定毛利；关注一期 1296 颗的交付节拍。",
 "latestTech": "",
 "productLine": [
  "星上宽带通信载荷",
  "信关站节点设备",
  "卫星终端"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('格思航天', '—', 'aerospace', 'space-system', false, '未披露', null, null, null, $json${
 "code": "—",
 "desc": "千帆星座卫星制造方，上海智慧工厂实现最快 1 天 1 星、单星千万元级。",
 "name": "格思航天",
 "note": "口径提示：未上市，融资未披露。",
 "tech": [
  {
   "date": "2026-11",
   "desc": "单星成本降至千万元级，支撑千帆批量组网。",
   "kind": "产能",
   "title": "智慧工厂最快 1 天 1 星"
  }
 ],
 "round": "未披露",
 "customers": "垣信卫星（千帆）",
 "descDetail": "【定位】上海格思航天，千帆（G60）卫星制造主体，承担智慧工厂脉动产线。\n\n【能力】平板堆叠构型、Ku/Ka/Q/V 频段相控阵载荷，单星 260-280kg、设计寿命 7 年；最快 1 天生产 1 颗卫星，单星制造成本降至千万元级。\n\n【判断】产能与成本是千帆履约核心，关注产线节拍、单星成本下降曲线与载荷国产化率。",
 "productLine": [
  "平板堆叠通信卫星",
  "脉动产线与总装测试",
  "相控阵载荷集成"
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('长光卫星', '—', 'aerospace', 'space-system', false, 'IPO 辅导', null, null, '2026-07', $json${
 "rd": null,
 "ipo": {
  "date": "2026",
  "note": "2022-12 曾获科创板受理（保荐海通证券）、拟募 26.83 亿元，2024-12 主动撤回；2026 年初重启，改聘中金公司，2026-07 完成近 50 亿元融资、投后估值约 230 亿元。",
  "board": "科创板",
  "stage": "辅导筹备",
  "broker": [
   "中金公司"
  ]
 },
 "rev": null,
 "seg": "space-system",
 "code": "—",
 "desc": "吉林一号遥感星座运营方，四代迭代、第三代单星成本约 800 万元。",
 "name": "长光卫星",
 "note": "口径提示：未上市，融资与估值未披露。",
 "tech": [
  {
   "date": "2026-11",
   "desc": "单星重量降至 20-40kg，第三代成本约 800 万元。",
   "kind": "产品",
   "title": "吉林一号完成四代迭代"
  }
 ],
 "gross": null,
 "round": "Pre-IPO",
 "listed": false,
 "funding": [
  {
   "inv": "长发集团、陆石投资、诚通基金、东方资产、海通创新、深创投",
   "date": "2026-07",
   "note": "近 50 亿元股权融资（长发集团、陆石投资、诚通基金、东方资产、深创投等），同步重启 IPO。",
   "round": "Pre-IPO"
  }
 ],
 "industry": "aerospace",
 "customers": "累计 161 颗吉林一号入轨；具备年产 200 颗通信卫星的规模化制造能力",
 "revGrowth": null,
 "valuation": 135,
 "descDetail": "【定位】全球最大亚米级商业遥感星座之一，覆盖遥感数据与行业应用。\n\n【能力】吉林一号历经四代迭代，高分遥感星重量从 420kg 减至 20-40kg，第三代单星成本约 800 万元；具备高重访与视频成像能力。\n\n【判断】遥感商业化看政府订单与数据订阅转化，星座规模已具先发优势；应收账款与项目验收节奏是财务关键。",
 "latestTech": "2026-09 建成 19 颗卫星组成的立体测绘星群，发布高精度三维数据产品",
 "milestones": [
  "2026-07 完成近 50 亿元股权融资（长发集团、陆石投资、诚通基金、东方资产、深创投等）",
  "2026-02 长春国资星耀科创基金 5 亿元战略投资",
  "科创板 IPO 撤回后重启"
 ],
 "lastFunding": "2026-07",
 "productLine": [
  "吉林一号光学遥感星座",
  "遥感数据与行业应用",
  "视频/高光谱载荷"
 ],
 "latestFunding": "2026-07 · 近 50 亿元股权融资（长发集团、陆石投资、诚通基金、东方资产、深创投等），同步重启 IPO。",
 "investorsStructured": [
  {
   "date": "2026-07",
   "name": "长发集团",
   "role": "lead",
   "round": "股权融资"
  },
  {
   "date": "2026-07",
   "name": "陆石投资",
   "role": "lead",
   "round": "股权融资"
  },
  {
   "date": "2026-07",
   "name": "诚通基金",
   "role": "follow",
   "round": "股权融资"
  },
  {
   "date": "2026-07",
   "name": "东方资产",
   "role": "follow",
   "round": "股权融资"
  },
  {
   "date": "2026-07",
   "name": "海通创新",
   "role": "follow",
   "round": "股权融资"
  },
  {
   "date": "2026-07",
   "name": "深创投",
   "role": "follow",
   "round": "股权融资"
  }
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('银河航天', '—', 'aerospace', 'space-system', false, 'C 轮', null, null, '2026-03', $json${
 "rd": null,
 "rev": null,
 "seg": "space-system",
 "code": "—",
 "desc": "商业航天首家独角兽，低轨宽带通信卫星制造与卫星互联网解决方案。",
 "name": "银河航天",
 "note": "口径提示：未上市；融资与估值未披露。",
 "tech": [
  "低轨宽带通信卫星平台与载荷一体化设计",
  "面向星座的脉动产线"
 ],
 "gross": null,
 "round": "C 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-03",
   "note": "C 轮，投后估值约 320 亿元；2026-03-30 完成 IPO 辅导备案，已发射卫星 49 颗。",
   "round": "C 轮"
  }
 ],
 "industry": "aerospace",
 "customers": "截至 2026-01 已发射自主研制 40 余颗卫星；2026-09 为株洲太空星际研制 4 颗高分辨率 SAR 卫星（搭载星上智能处理载荷）",
 "revGrowth": null,
 "valuation": 320,
 "descDetail": "【定位】民营卫星制造与卫星互联网解决方案商，具备通信卫星总体设计与批产能力，是商业航天首家独角兽。\n\n【能力】低轨宽带通信卫星平台与载荷一体化设计、面向星座的脉动产线，覆盖卫星制造、地面终端与行业解决方案。\n\n【判断】客户以星座运营方与行业应用为主，关注批产订单、单星成本与载荷自研比例。",
 "latestTech": "南通卫星智能制造工厂具备年产百颗中型卫星能力，计划 2026 年实现月产 20 颗低轨卫星批量交付",
 "milestones": [
  "IPO 辅导备案"
 ],
 "lastFunding": "2026-03",
 "productLine": [
  "低轨宽带通信卫星",
  "卫星互联网解决方案",
  "地面终端"
 ],
 "latestFunding": "2026-02 · C 轮，投后估值约 320 亿元；2026-03-30 完成 IPO 辅导备案，已发射卫星 49 颗。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('峰飞航空', '—', 'aerospace', 'aircraft-oem', false, '战略融资', null, null, '2026-01', $json${
 "rd": null,
 "rev": null,
 "seg": "aircraft-oem",
 "code": "—",
 "desc": "复合翼 eVTOL，先载物后载人。",
 "name": "峰飞航空",
 "team": "宁德时代持有 38.23% 股权",
 "tech": [],
 "gross": null,
 "round": "战略融资",
 "listed": false,
 "funding": [
  {
   "inv": "曾毓群",
   "date": "2026-01",
   "note": "2 亿美元增资，曾毓群个人出资 1 亿美元、创始人团队跟投 1 亿美元，投后估值 20 亿美元；V2000CG 已获三证",
   "round": "战略融资"
  }
 ],
 "industry": "aerospace",
 "customers": "累计国内外订单约 900 架；2026-07 与顺丰签海上风电低空运维合作",
 "revGrowth": null,
 "valuation": 143,
 "latestTech": "V2000CG 凯瑞鸥 2024-03 获全球首个吨级以上 eVTOL TC，2025-07 集齐「适航三证」，2026-06 获全球首张 eVTOL 境外适航证（印尼）；载人机型 V2000EM 取证冲刺，预计 2027 完成",
 "lastFunding": "2026-01",
 "latestFunding": "2026-01 · 2 亿美元增资，曾毓群个人出资 1 亿美元、创始人团队跟投 1 亿美元，投后估值 20 亿美元；V2000CG 已获三证。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('小鹏汇天', '—', 'aerospace', 'aircraft-oem', false, 'C 轮', null, null, '2026-03', $json${
 "rd": null,
 "rev": null,
 "seg": "aircraft-oem",
 "code": "—",
 "desc": "分体式飞行汽车「陆地航母」，依托小鹏整车产能降本。",
 "name": "小鹏汇天",
 "tech": [],
 "gross": null,
 "round": "C 轮",
 "listed": false,
 "funding": [
  {
   "inv": "红杉中国、达晨财智、高榕创投、高瓴创投",
   "date": "2026-03",
   "note": "C 轮近 2 亿美元（红杉中国、达晨财智、高榕创投、高瓴创投），累计融资约 65.17 亿元；全球订单超 7000 台，",
   "round": "C 轮"
  }
 ],
 "industry": "aerospace",
 "customers": "订单超 7000 台；工厂规划年产能 1 万台",
 "revGrowth": null,
 "valuation": 130,
 "latestTech": "2026-08 完成近 2 亿美元股权融资，历史累计近 10 亿美元",
 "lastFunding": "2026-03",
 "latestFunding": "2026-03 · C 轮近 2 亿美元（红杉中国、达晨财智、高榕创投、高瓴创投），累计融资约 65.17 亿元；全球订单超 7000 台，已聘请投行筹备港股 IPO。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('御风未来', '—', 'aerospace', 'aircraft-oem', false, 'B+ 轮', null, null, '2026-09', $json${
 "rd": null,
 "rev": null,
 "seg": "aircraft-oem",
 "code": "—",
 "desc": "复合翼路线，M1/M1B 载人 eVTOL；E40H 中型复合翼无人机已于 2025-12 获 TC。",
 "name": "御风未来",
 "tech": [],
 "gross": null,
 "round": "B+ 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-09",
   "note": "B+ 轮完成；2 吨级 M1B 货运型预计 2026 年内完成适航取证，已签 200 架意向订单、金额超 20 亿元。",
   "round": "B+ 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "电动系统、飞控、复合材料三个核心环节全国产化；M1B 预计 2026 年内完成取证",
 "lastFunding": "2026-09",
 "latestFunding": "2026-09 · B+ 轮完成；2 吨级 M1B 货运型预计 2026 年内完成适航取证，已签 200 架意向订单、金额超 20 亿元。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('零重力飞机工业', '—', 'aerospace', 'aircraft-oem', false, 'B 轮', null, null, '2026-06', $json${
 "rd": null,
 "rev": null,
 "seg": "aircraft-oem",
 "code": "—",
 "desc": "合肥系 eVTOL，梯度产品策略：先电动固定翼与 2 座多旋翼上量，再攻 6 座倾转旋翼。",
 "name": "零重力飞机工业",
 "tech": [],
 "gross": null,
 "round": "B 轮",
 "listed": false,
 "funding": [
  {
   "inv": "合肥国资、华安资产",
   "date": "2026-06",
   "note": "B 轮近 5 亿元（合肥国资领投、华安资产保险资金首次入局），累计融资约 17.6 亿元。",
   "round": "B 轮"
  }
 ],
 "industry": "aerospace",
 "customers": "ZG-ONE 意向 1700+ 架、ZG-T6 意向 50 架、RX1E 系列订单超 1800 架；新一轮近 5 亿元融资由合肥国资领投",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "ZG-ONE「鹊飞」2026-02 TC 受理但尚未进入实质审定；ZG-T6 倾转旋翼 TC 申请已受理",
 "lastFunding": "2026-06",
 "latestFunding": "2026-06 · B 轮近 5 亿元（合肥国资领投、华安资产保险资金首次入局），累计融资约 17.6 亿元。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('国星宇航', '—', 'aerospace', 'space-system', false, '港股递表', null, null, '2026-02', $json${
 "rd": null,
 "rev": null,
 "seg": "space-system",
 "code": "—",
 "desc": "AI 卫星，三递港交所招股书，冲刺「太空 AI 第一股」。",
 "name": "国星宇航",
 "tech": [],
 "gross": null,
 "round": "港股递表",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-02",
   "note": "港股招股书失效；历史累计融资超 54 亿元，AI 算力卫星「星算」计划。",
   "round": "港股递表"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "",
 "lastFunding": "2026-02",
 "latestFunding": "2026-02 · 港股招股书失效；历史累计融资超 54 亿元，AI 算力卫星「星算」计划。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('氦星光联', '—', 'aerospace', 'space-payload', false, 'A2 轮', null, null, '2026-09', $json${
 "rd": null,
 "rev": null,
 "seg": "space-payload",
 "code": "—",
 "desc": "空间激光通信终端制造与服务，产品覆盖星载、地面、机载。",
 "name": "氦星光联",
 "tech": [],
 "gross": null,
 "round": "A2 轮",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-09",
   "note": "A2 轮超 5 亿元，刷新国内空间激光通信单笔纪录，年内累计融资超 7 亿元。",
   "round": "A2 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "100Mbps、10Gbps、百 Gbps 级星间/星地终端产品矩阵，核心元器件自研；独家配套之江实验室「三体计算星座」首发十二星激光载荷",
 "milestones": [
  "2026-09 A2 轮超 5 亿元，刷新中国空间激光通信赛道单笔融资纪录，年内累计超 7 亿元"
 ],
 "lastFunding": "2026-09",
 "latestFunding": "2026-09 · A2 轮超 5 亿元，刷新国内空间激光通信单笔纪录，年内累计融资超 7 亿元。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('星思半导体', '—', 'aerospace', 'space-service', false, 'IPO 已备案', null, null, '2026-07', $json${
 "ipo": {
  "date": "2026-09-29",
  "note": "国合函〔2026〕2350 号，2026-09-29 出具、11-20 披露：拟发行不超 3.8754 亿股境外上市普通股，76 名股东合计 28.2292 亿股境内未上市股份转全流通——全流通规模为发行量的 7.28 倍，发行仅占扩大后股本约 12%。港交所披露易至今未挂出公开招股书，推测走科企专线保密提交。按 100 亿估值、28–30 亿股倒算，发行价约 3.4–3.9 港元/股、募资约 12–14 亿元。",
  "board": "港股主板（18C）",
  "stage": "已备案",
  "broker": [
   "待披露"
  ],
  "structure": "18C",
  "preIpoValuation": 100
 },
 "rev": null,
 "seg": "space-service",
 "code": "—",
 "desc": "国内唯一完成 3GPP 5G NTN 手机直连卫星宽带视频通话在轨验证的终端基带芯片公司，CS7620 支持 NR-NTN + RedCap + LTE 三模，全国产 RISC-V 内核。2026-09-29 获证监会境外上市备案，拟赴港主板（18C）上市。",
 "name": "星思半导体",
 "team": "华为系双核。创始人、董事长兼 CEO 夏庐生：清华经管硕士，华为 13 年，曾任数据通信产品线研发与解决方案总监、华为全球首批 8 名解决方案销售专家之一，后转任安信证券通信行业首席分析师，直接持股 18.1475%，为第一大股东。联合创始人兼 CTO 林庆：华为无线/标准/芯片部门 17 年，历任基站控制器、特种终端、标准等部门主管，主导多款产品研发。其余核心成员多来自华为、高通、联发科，研发人员占比约 80%，覆盖通信算法、芯片设计、协议栈、验证测试全流程。股权：嘉兴星思（员工持股平台）13.5869%、珠海洛恒（高瓴创投关联）11.58%，机构股东含经纬创投、鼎晖投资、纪源资本、松禾资本、沃赋创投、BAI Capital、策源资本及上海/四川/福建/山东/横琴等地国资。2025-09 完成股份制改造。",
 "tech": [
  {
   "date": "2026-10",
   "kind": "联调",
   "title": "与思朗科技联合展示星地融合通信系统，验证 NR-NTN 端到端业务贯通"
  },
  {
   "date": "2026-04",
   "kind": "合作",
   "title": "与中兴通讯签署战略合作：6G NTN 关键技术研究、芯片与基站兼容性测试、手机/汽车直连卫星与卫星物联网端到端拓展"
  },
  {
   "date": "2025-12",
   "kind": "量产",
   "title": "天翼物联基于 CS6610 的 CTR03-RV 模组通过无线电型号核准、进网许可与 3C 认证；同月 CS6610 通过中国联通芯片入库认证"
  },
  {
   "date": "2025-05",
   "kind": "在轨验证",
   "title": "搭载 CS7620 的智能手机完成全球首次基于 3GPP 5G NTN 标准的手机直连卫星宽带高清视频通话在轨验证，打通实验室—外场—在轨三级闭环"
  },
  {
   "date": "2024",
   "kind": "流片",
   "title": "CS7620 一次流片成功，攻克 ±480kHz 极限多普勒频偏自适应补偿与高速波束跟踪，下行峰值 120Mbps"
  },
  {
   "date": "2023",
   "kind": "验证",
   "title": "手机直连卫星方案完成实验室验证，2024 年推进至外场测试"
  }
 ],
 "round": "IPO 已备案",
 "listed": false,
 "orders": "目前仅小批量出货，未披露金额口径的规模订单。按卫星基带 18–24 个月客户验证周期推算，2025-05 在轨验证 + 24 个月，首批规模订单最早 2026 年底、实际大概率落在 2027 上半年。这是判断百亿估值能否兑现的唯一硬指标。",
 "funding": [
  {
   "inv": "高瓴创投（独家）",
   "date": "2020-12",
   "round": "天使轮",
   "amount": "1亿元"
  },
  {
   "inv": "未披露",
   "date": "2021",
   "round": "Pre-A轮",
   "amount": "近4亿元"
  },
  {
   "inv": "经纬创投、沃赋创投、鼎晖投资、纪源资本、松禾资本",
   "date": "2022-02",
   "note": "经纬创投、沃赋创投（领投）；鼎晖投资、纪源资本、松禾资本跟投（投后 48 亿元）",
   "round": "A轮",
   "amount": "超1亿美元"
  },
  {
   "inv": "蓝盾光电",
   "date": "2024-04",
   "note": "蓝盾光电（安徽蓝芯）等（投前 30 亿 / 投后约 36 亿元，主动下调至高点六折）",
   "round": "B轮",
   "amount": "超5亿元"
  },
  {
   "inv": "策源资本、福建产投、成都科创投、高榕创投、中金资本",
   "date": "2026-02",
   "round": "战略融资",
   "amount": "两轮合计约15亿元"
  },
  {
   "inv": "信峘投资、朱紫坊创投、满帮集团、新华网创投、通鼎集团、朗润利方、纪源资本、翩玄基金",
   "date": "2026-07",
   "note": "信峘投资（上海国资）、朱紫坊创投（福州鼓楼国投）、满帮集团、新华网创投、通鼎集团；朗润利方、纪源资本、翩玄基金跟投（投后突破 100 亿元）",
   "round": "C+轮",
   "amount": "未披露"
  }
 ],
 "industry": "aerospace",
 "customers": "已与国内 TOP 手机厂商完成产品认证并进入其低轨卫星通信基带选型；全球前六手机大厂中两家完成认证。车载方向与多家头部新能源车厂合作开发车载宽带卫星互联网系统。模组与运营商侧：天翼物联（CTR03-RV）、中国联通（CS6610 芯片入库）、中兴通讯（6G NTN 战略合作）、思朗科技（星地融合联调）。参股方蓝盾光电全资子公司安徽蓝芯曾持 5.0935%，2024 年拟追加 8000 万元受让 3.4783% 股权，该笔交易于 2025-12 终止（未交割、未付款）。",
 "valuation": 100,
 "financials": {
  "cumRnD": "近 20 亿元",
  "cumFunding": "超 30 亿元",
  "netLoss2024": "3.37 亿元",
  "netLoss2025H1": "1.41 亿元",
  "tapeoutSuccess": "三颗芯片一次流片成功率 100%"
 },
 "latestTech": "2026-10 与思朗科技验证 NR-NTN 端到端业务贯通",
 "execChanges": [
  {
   "date": "2025-09",
   "event": "完成股份制改造，变更为上海星思半导体股份有限公司，为境外上市做架构准备"
  },
  {
   "date": "2024-04",
   "event": "B 轮逆势下调估值（投前 30 亿，较高点六折），高管团队集体降薪、创始人夏庐生个人筹资兜底发薪"
  },
  {
   "date": "2022-02",
   "event": "A 轮超 1 亿美元，投后估值 48 亿元，为历史高点"
  },
  {
   "date": "2020-10",
   "event": "公司成立于上海张江，同年 12 月获高瓴创投 1 亿元独家天使投资"
  }
 ],
 "lastFunding": "2026-07",
 "productLine": [
  "CS7620 多模融合宽带卫星通信 SoC：NR-NTN + 5G RedCap + 4G LTE 三模，上下行理论峰值 120Mbps，面向手机、智能手表",
  "CM7810 Ku/Ka 频段超宽带卫星通信模组：面向船载、机载、应急与行业宽带接入终端",
  "CS6610 地面 5G RedCap 基带平台：面向工业物联网、模组与 MiFi"
 ],
 "latestFunding": "2026-07 · C+ 轮（投后估值突破 100 亿元）"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('天仪空间', '—', 'aerospace', 'space-system', false, '上市辅导', null, null, '2026-02', $json${
 "rd": null,
 "ipo": {
  "date": "2026-02-02",
  "note": "湖南证监局备案，辅导期 2026-01 至 2026-06；律所中伦、会计师立信。",
  "board": "科创板",
  "stage": "辅导备案",
  "broker": [
   "国泰海通"
  ]
 },
 "rev": null,
 "seg": "space-system",
 "code": "—",
 "desc": "天仪研究院，商业 SAR/InSAR 遥感卫星研制与数据服务。",
 "name": "天仪空间",
 "tech": [],
 "gross": null,
 "round": "上市辅导",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-02",
   "note": "完成 IPO 辅导备案；低成本 SAR 遥感卫星运营商，历史累计融资约 18.8 亿元。",
   "round": "上市辅导"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "2026-09 快舟十一号遥三发射天仪 51、52 星，组成商用中倾角 InSAR 遥感双星",
 "lastFunding": "2026-02",
 "latestFunding": "2026-02 · 完成 IPO 辅导备案；低成本 SAR 遥感卫星运营商，历史累计融资约 18.8 亿元。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('腾盾科创', '—', 'aerospace', 'aircraft-oem', false, 'IPO 已受理', null, null, '2026-06', $json${
 "rd": null,
 "ipo": {
  "date": "2026-06-16",
  "note": "拟募 30.21 亿元；适用创业板第四套标准。股东含国元、天风、方正、华西、广发、粤开等券商系资本合计约 4.91%。",
  "board": "创业板",
  "stage": "已问询",
  "broker": [
   "中金公司"
  ]
 },
 "rev": null,
 "seg": "aircraft-oem",
 "code": "—",
 "desc": "大型固定翼无人机，主打山区与海岛无人物流运输。",
 "name": "腾盾科创",
 "tech": [],
 "gross": null,
 "round": "IPO 已受理",
 "listed": false,
 "funding": [
  {
   "inv": "—",
   "date": "2026-06",
   "note": "创业板 IPO 获受理（第四套标准），拟募资 30.21 亿元，投后估值超 122 亿元；累计完成近 10 轮融资。",
   "round": "IPO 已受理"
  }
 ],
 "industry": "aerospace",
 "customers": "依托四川空域试点完成多条常态化货运航线试飞",
 "revGrowth": null,
 "valuation": 122,
 "latestTech": "",
 "lastFunding": "2026-06",
 "latestFunding": "2026-06 · 创业板 IPO 获受理（第四套标准），拟募资 30.21 亿元，投后估值超 122 亿元；累计完成近 10 轮融资。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('蓝星光域', '—', 'aerospace', 'space-payload', false, 'C+ 轮', null, null, '2026-09', $json${
 "rd": null,
 "rev": null,
 "seg": "space-payload",
 "code": "—",
 "desc": "星间激光通信终端，产品已在中国卫星互联网星座在轨验证。",
 "name": "蓝星光域",
 "tech": [],
 "gross": null,
 "round": "C+ 轮",
 "listed": false,
 "funding": [
  {
   "inv": "永鑫方舟、嘉禾资产、越剑智能、凯联资本",
   "date": "2026-09",
   "note": "C+ 轮数亿元（永鑫方舟、嘉禾资产、越剑智能、凯联资本），资金用于星载激光通信终端扩产。",
   "round": "C+ 轮"
  }
 ],
 "industry": "aerospace",
 "revGrowth": null,
 "valuation": null,
 "latestTech": "",
 "milestones": [
  "2026 上半年完成数亿元 C+ 轮（永鑫方舟、嘉禾资产等），用于产能扩建"
 ],
 "lastFunding": "2026-09",
 "latestFunding": "2026 上半年 · C+ 轮数亿元（永鑫方舟、嘉禾资产、越剑智能、凯联资本），资金用于星载激光通信终端扩产。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('沃飞长空', '—', 'aerospace', 'aircraft-oem', false, 'C+ 轮', null, null, '2026-04', $json${
 "rd": null,
 "rev": null,
 "seg": "aircraft-oem",
 "code": "—",
 "desc": "吉利科技集团低空出行载体，AE200 六座级倾转旋翼 eVTOL。",
 "name": "沃飞长空",
 "tech": [],
 "gross": null,
 "round": "C+ 轮",
 "listed": false,
 "funding": [
  {
   "inv": "中信建投",
   "date": "2026-04",
   "note": "C+ 轮近 10 亿元（中信建投领投）；2026-04-02 完成科创板 IPO 辅导备案，AE200 预计 2027 ",
   "round": "C+ 轮"
  }
 ],
 "industry": "aerospace",
 "customers": "华龙航空 50 架确认订单",
 "revGrowth": null,
 "valuation": 120,
 "latestTech": "2024 完成全尺寸全重量全包线倾转过渡飞行（国内首个）；2025-09 首架量产机下线；2026-02 近 10 亿元融资",
 "milestones": [
  "2026-04 启动 IPO 辅导备案，拟登科创板",
  "2026 年民航局首批载人 eVTOL 适航审定合规企业名录入选"
 ],
 "lastFunding": "2026-04",
 "latestFunding": "2026-02 · C+ 轮近 10 亿元（中信建投领投）；2026-04-02 完成科创板 IPO 辅导备案，AE200 预计 2027 年取证。"
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();

insert into research_companies (name, code, industry, seg, listed, round, cap, rev, last_funding, data, updated_at)
values ('紫微科技', '—', 'aerospace', 'space-system', false, 'B3轮', null, null, '2026-12', $json${
 "seg": "space-system",
 "desc": "紫微科技 完成B3轮，金额数亿元，投资方包括长江资本、中信建投资本、穗开资本、光谷科创投、毅达资本。",
 "name": "紫微科技",
 "tech": [],
 "round": "B3轮",
 "listed": false,
 "funding": [
  {
   "inv": "长江资本、中信建投资本、穗开资本、光谷科创投、毅达资本",
   "date": "2026-12",
   "note": "长江资本（领投）；中信建投资本；穗开资本；光谷科创投；毅达资本",
   "round": "B3轮",
   "amount": "数亿元"
  }
 ],
 "industry": "aerospace",
 "descDetail": "",
 "lastFunding": "2026-12",
 "productLine": [],
 "investorsStructured": [
  {
   "date": "2026-12",
   "name": "长江资本",
   "role": "lead",
   "round": "B3轮"
  },
  {
   "date": "2026-12",
   "name": "中信建投资本",
   "role": "follow",
   "round": "B3轮"
  },
  {
   "date": "2026-12",
   "name": "穗开资本",
   "role": "follow",
   "round": "B3轮"
  },
  {
   "date": "2026-12",
   "name": "光谷科创投",
   "role": "follow",
   "round": "B3轮"
  },
  {
   "date": "2026-12",
   "name": "毅达资本",
   "role": "follow",
   "round": "B3轮"
  }
 ]
}$json$::jsonb, now())
on conflict (name) do update set
  code = excluded.code, industry = excluded.industry, seg = excluded.seg, listed = excluded.listed,
  round = excluded.round, cap = excluded.cap, rev = excluded.rev, last_funding = excluded.last_funding,
  data = excluded.data, updated_at = now();
