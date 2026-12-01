-- ============================================================
-- ETF 关注列表新增：稀土ETF嘉实（516150）
-- 生成时间：2026-12-01
-- 幂等：ON CONFLICT (symbol) DO UPDATE，可重复执行
-- ------------------------------------------------------------
-- 标的信息（2026-12-01）：
--   全称   嘉实中证稀土产业 ETF（场内简称「稀土基金」，扩位「稀土ETF基金」）
--   跟踪   中证稀土产业指数（930598.CSI）
--   规模   45.73 亿元（2026-11-30）；份额 33.94 亿份
--   前十大 北方稀土 13.50%、中国稀土 6.26%、包钢股份 5.36%、中国铝业 5.32%、
--          格林美 4.98%、领益智造 4.95%、金风科技 4.74%、盛和资源 4.52%、
--          厦门钨业 4.47%、有研新材 4.41%，合计 59.66%
--   行情   2026-12-01 收 1.430 元（+5.69%），换手 9.81%，成交 4.66 亿元
-- ------------------------------------------------------------
-- 说明：etf_info 即「关注ETF列表」的数据源。写入后 etf-data-processor
--       每日流程（run_analysis 遍历 etf_info）会自动补齐 730 天日线、
--       技术指标（MA/MACD/KDJ/RSI/BOLL/DMI）、策略信号与动量评分。
--       category 为营运分类，strategy_type 决定看板顶部筛选分组，
--       稀土属资源品，与有色（512400）、化工（516020）同组。
-- ============================================================

INSERT INTO public.etf_info
  (symbol, name, category, tracking_index_name, tracking_index_code, is_focused, strategy_type)
VALUES
  ('516150', '稀土ETF嘉实', '行业主题', '稀土产业', '930598.CSI', false, '资源能源消费红利')
ON CONFLICT (symbol) DO UPDATE SET
  name                = EXCLUDED.name,
  category            = EXCLUDED.category,
  tracking_index_name = EXCLUDED.tracking_index_name,
  tracking_index_code = EXCLUDED.tracking_index_code,
  strategy_type       = EXCLUDED.strategy_type,
  updated_at          = now();

-- 校验：应为 1 条
-- SELECT symbol, name, category, tracking_index_name, tracking_index_code, strategy_type, is_focused
--   FROM public.etf_info WHERE symbol = '516150';

-- 数据落地后校验（每日流程跑完再执行）：
-- SELECT symbol, count(*), min(trade_date), max(trade_date)
--   FROM public.etf_daily_data WHERE symbol = '516150' GROUP BY symbol;
-- SELECT symbol, max(trade_date) FROM public.etf_indicators WHERE symbol = '516150' GROUP BY symbol;
-- SELECT symbol, latest_date, composite_signal FROM public.etf_signals WHERE symbol = '516150'
--   ORDER BY latest_date DESC LIMIT 3;
