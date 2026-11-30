-- 研究池新增：星空科技（广东星空科技装备，iStar），2026-11-30
-- 归属：semiconductor / equipment；未上市，控股中旗新材（001212.SZ）24.97%（八点零三亿元受让）
-- 幂等：ON CONFLICT (name) DO UPDATE，可重复执行
-- 口径：IPO早知道 2026-07-30、百度百科、上海证券报 2026-09-05（泰晶科技公告）

INSERT INTO public.research_companies
  (name, code, industry, seg, listed, round, cap, valuation, rev, last_funding, data, updated_at)
VALUES (
  '星空科技',
  '—',
  'semiconductor',
  'equipment',
  false,
  'B 轮',
  NULL,
  40.5,
  NULL,
  '2026-07',
  $json${"name": "星空科技", "code": "—", "industry": "semiconductor", "seg": "equipment", "listed": false, "round": "B 轮", "cap": null, "valuation": 40.5, "rev": null, "last_funding": "2026-07", "data": {"name": "星空科技", "code": "—", "industry": "semiconductor", "seg": "equipment", "listed": false, "desc": "广州增城，2021 年由原上海微电子（SMEE）创始人贺荣明创办。国内唯一实现「大芯片先进封装专用光刻机」整机定型的厂商，同时布局混合键合（D2D/D2W/W2W）、纳米压印光刻与精密量测，并代理德国 AeroLas 气浮轴承。2025-06 起控股 A 股中旗新材（001212.SZ），形成「未上市主体 + 已控盘上市平台」结构。", "valuation": 40.5, "round": "B 轮", "lastFunding": "2026-07", "latestFunding": "2026-07 · 新一轮融资启动（投前估值约 40.5 亿元，规模数亿元级）", "execChanges": [{"date": "2025-05", "event": "创始人贺荣明重返上海微电子（SMEE）出任董事长兼总经理，同时为星空科技实控人"}], "latestTech": "大芯片先进封装光刻机完成整机定型，混合键合与纳米压印进入客户工艺验证；上海 6.5 亿元装备产业化基地 2026 年投产", "tech": [{"date": "2026-07", "kind": "融资", "title": "启动新一轮融资，投前估值 40.5 亿元，用于 2.5D/3D 封装测试设备研发与量产交付"}, {"date": "2026-07", "kind": "产能", "title": "上海 6.5 亿元装备产业化基地推进建设，目标 2026 年投产"}, {"date": "2025-06", "kind": "资本", "title": "受让中旗新材（001212.SZ）24.97% 股份完成过户，实控人变更为贺荣明"}, {"date": "2024-12", "kind": "产品动态", "title": "国内首台大芯片先进封装专用光刻机整机定型，填补国产 AI 大芯片封装光刻空白"}, {"date": "2024-01", "kind": "公司", "title": "由深圳智达星空科技更名为广东星空科技装备，注册地迁至广州增城"}], "funding": [{"date": "2026-07", "round": "新一轮融资（进行中）", "amount": "投前估值约 40.5 亿元", "inv": "未披露，规模数亿元级"}, {"date": "2025-03", "round": "战略融资", "amount": "约 3 亿元", "inv": "浦东科创集团、海望资本领投；腾讯、国投（广东）科技成果转化创业投资基金、三七互娱旗下基金跟投"}, {"date": "2025-04", "round": "并购（控盘上市平台）", "amount": "约 8.03 亿元", "inv": "受让中旗新材（001212.SZ）3,049.89 万股，占总股本 24.97%，2025-06 完成过户"}], "investorsStructured": [{"name": "浦东科创集团 / 海望资本", "role": "lead", "round": "战略融资", "date": "2025-03", "kind": "gov", "note": "领投方"}, {"name": "国投（广东）科技成果转化创业投资基金", "role": "financial", "round": "战略融资", "date": "2025-03", "kind": "gov", "note": "国投系基金"}, {"name": "腾讯投资（广西腾讯创业投资）", "role": "financial", "round": "战略融资", "date": "2025-03", "kind": "cvc", "note": "产业资本跟投"}, {"name": "三七互娱旗下基金", "role": "financial", "round": "战略融资", "date": "2025-03", "kind": "cvc", "note": "跟投"}, {"name": "贺荣明", "role": "founder", "round": "出资设立", "date": "2021-03", "kind": "person", "note": "创始人、董事长；原上海微电子（SMEE）董事长兼总经理，两家公司同源"}]}}$json$::jsonb,
  now()
)
ON CONFLICT (name) DO UPDATE SET
  code = EXCLUDED.code,
  industry = EXCLUDED.industry,
  seg = EXCLUDED.seg,
  listed = EXCLUDED.listed,
  round = EXCLUDED.round,
  valuation = EXCLUDED.valuation,
  last_funding = EXCLUDED.last_funding,
  data = EXCLUDED.data,
  updated_at = now();
