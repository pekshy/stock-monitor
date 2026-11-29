-- 硅光五段拆分：光模块 / 光器件环节的进一步拆解
-- 2026-11-29；树侧改动 src/research/data.ts 的 TREE.hw：
--   「光模块 / 光器件」保持为一个节点（中间层 stage，id=opto），其下再分五段：
--   PIC 设计与器件 / 硅光晶圆代工与 PDK / 光源与光芯片 / 光模块与光引擎 / 光电测试与耦合设备；
--   与 OCS 光交换 / AI 服务器 / 液冷 / IDC 平级混排（层级：行业 › 环节 › 光模块·光器件 › 五段）
-- 本文件只补三家公司（其余 40+ 家属既有记录，无需改动）：
--   罗博特科（300757.SZ，测试设备）· 联合微电子（CUMEC，硅光代工）· 云岭光电（光芯片）
-- 数据源：公司公告与官网、LightCounting、TrendForce、CignalAI、公开报道

-- 罗博特科
INSERT INTO research_companies
  (name, code, industry, seg, listed, round, data, updated_at)
VALUES
  ('罗博特科', '300757.SZ', 'semiconductor', 'equipment', true, '已上市',
   $sp_罗博特科${
  "seg": "equipment",
  "code": "300757.SZ",
  "desc": "光伏自动化设备起家，2025 年完成对德国 ficonTEC 的收购，切入光芯片与 CPO 的光纤耦合、封装设备，是 A 股唯一具备晶圆级光耦合能力的公司。",
  "name": "罗博特科",
  "tech": [
    {
      "date": "2025",
      "kind": "并购",
      "title": "完成对德国 ficonTEC 的收购，获得亚微米级光纤耦合与封装设备能力"
    },
    {
      "date": "2026",
      "kind": "验证",
      "title": "面向 CPO 光引擎的耦合封装设备在国内头部模块厂推进验证"
    }
  ],
  "round": "已上市",
  "detail": "【行业地位】主业原为光伏电池片自动化设备，2025 年通过发行股份及支付现金完成对德国 ficonTEC 的收购后，获得亚微米级光纤对准、晶圆级光耦合与封装设备能力。ficonTEC 是全球少数能为硅光 PIC、CPO 光引擎提供量产级耦合封装设备的厂商，客户覆盖光模块厂与晶圆厂，与是德科技（测试仪表）、FormFactor（探针台）共同构成海外把持的测试设备三件套。\n【商业化】逻辑不在当期收入，而在位置：CPO 把光引擎挪到芯片旁，耦合精度要求从微米级推到亚微米级，人工产线无法支撑量产，设备从「可选」变成「必选」。国产化率仅约 10%，是硅光五段里最低的一段。\n【风险】①并购整合与商誉减值；②ficonTEC 原有欧美客户占比高，国内订单放量取决于国产 CPO 何时上量；③光伏主业仍处下行周期，业绩弹性被拖累。跟踪指标：CPO 耦合设备在国内头部模块厂的验收台数、单台价值量与交付周期。",
  "listed": true,
  "industry": "semiconductor",
  "latestTech": "收购 ficonTEC 后具备晶圆级光耦合与封装设备能力"
}$sp_罗博特科$::jsonb, now())
ON CONFLICT (name) DO UPDATE SET
  code = EXCLUDED.code, industry = EXCLUDED.industry, seg = EXCLUDED.seg,
  listed = EXCLUDED.listed, round = EXCLUDED.round,
  data = EXCLUDED.data, updated_at = now();

-- 联合微电子
INSERT INTO research_companies
  (name, code, industry, seg, listed, round, data, updated_at)
VALUES
  ('联合微电子', '—', 'semiconductor', 'fab', false, '国资平台',
   $sp_联合微电子${
  "seg": "fab",
  "code": "—",
  "desc": "重庆，国内首个开放的 8 英寸硅光代工平台（180/110nm 工艺），自研 EPDA 设计工具链，是国产硅光流片的主要本土通道。",
  "name": "联合微电子",
  "round": "国资平台",
  "detail": "【定位】联合微电子中心（CUMEC）是国内唯一对外开放的 8 英寸硅光代工平台，提供 180nm / 110nm 硅光工艺与 PDK，配套自研 EPDA 工具链，承担了国内多数硅光初创与高校团队的首次流片。与上海工研院（SITRI）的 8 英寸中试线一起，构成国产硅光的「第二来源」。\n【差距】硅光代工的壁垒不是制程节点，而是三件事的组合：100G/200G per lane 调制器的量产经验、异质集成 InP 激光器、低损氮化硅波导。台积电 COUPE 走 65nm 光子 + 3nm 电芯片异构集成但不开放代工；Tower 的 PH18/PH18DA 是海外最成熟的开放平台。国内 12 英寸硅光产线整体仍在起步，2026 年底月产能仅数千片量级。\n【判断】2026–2027 年国产 1.6T/3.2T 仍高度依赖海外代工，本土平台是第二来源而非主供，缺的是良率曲线不是产能数字。跟踪指标：CUMEC 的 200G/lane 调制器工艺开放时点、国内 12 英寸硅光线的设备搬入与通线。",
  "listed": false,
  "industry": "semiconductor",
  "latestTech": "8 英寸硅光开放平台 + 自研 EPDA"
}$sp_联合微电子$::jsonb, now())
ON CONFLICT (name) DO UPDATE SET
  code = EXCLUDED.code, industry = EXCLUDED.industry, seg = EXCLUDED.seg,
  listed = EXCLUDED.listed, round = EXCLUDED.round,
  data = EXCLUDED.data, updated_at = now();

-- 云岭光电
INSERT INTO research_companies
  (name, code, industry, seg, listed, round, data, updated_at)
VALUES
  ('云岭光电', '—', 'semiconductor', 'design', false, '未披露',
   $sp_云岭光电${
  "seg": "design",
  "code": "—",
  "desc": "武汉光芯片企业，覆盖 DFB / EML / PD 全谱系，华工科技参股 13.65%，100G EML 小批量交付、200G 在研，第一大客户为华工正源。",
  "name": "云岭光电",
  "round": "未披露",
  "detail": "【行业地位】国内少数同时具备 DFB、EML 与 PD（探测器）能力的独立光芯片厂，产品覆盖接入网到数据中心。华工科技持股 13.65%，华工正源是其第一大客户，属于「模块厂参股上游芯片」的绑定结构。\n【进度】100G EML 已小批量交付，200G EML 在研；与母公司体系内的模块业务协同，验证周期短于独立芯片厂，但受限于体量，产能与良率爬坡慢于源杰、长光华芯。\n【判断】这类「模块厂参股 + 自供优先」的芯片厂，价值不在对外销售规模，而在供应链安全——模块厂用它压价、保供。跟踪指标：200G EML 送样节点、华工正源对其采购占比。",
  "listed": false,
  "industry": "semiconductor",
  "latestTech": "100G EML 小批量交付，200G EML 在研"
}$sp_云岭光电$::jsonb, now())
ON CONFLICT (name) DO UPDATE SET
  code = EXCLUDED.code, industry = EXCLUDED.industry, seg = EXCLUDED.seg,
  listed = EXCLUDED.listed, round = EXCLUDED.round,
  data = EXCLUDED.data, updated_at = now();
