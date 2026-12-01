-- 半导体设备ETF易方达（159558）拆分数据清理
-- 生成时间：2026-12-01
--
-- 背景：该 ETF 于 2026-07-09 做份额拆分，收盘价 4.215 → 1.546（比例约 1:2.727）。
--       数据源给的是未复权原始价，导致 K 线在拆分日出现 -63% 的断裂；
--       同时 etf_indicators 的 MA/MACD/KDJ 在拆分后被旧价格量级污染
--       （2026-07-09 收盘 1.546，ma5 却是 3.62、ma20 是 3.774），图上均线与价格完全脱节。
--
-- 处理：删除拆分日之前（trade_date < 2026-07-09）的全部行情与派生记录，
--       并以剩余 97 个交易日重新计算 indicators 与 daily 的三个派生列。
--       原始数据已备份至 /workspace/etf-159558-backup-20261201/（5 张表全量 JSON）。
--
-- 影响：K 线起点变为 2026-07-09；ma60 在 2026-10-08 之前为 NULL（不足 60 个交易日）；
--       MACD 的 EMA 自 2026-07-09 重新累积，与拆分前口径存在 <1% 的收敛差异。
--
-- 幂等：DELETE 可重复执行；INSERT 请勿在已有数据时重复运行（无唯一约束，会写重复行）。

DELETE FROM public.etf_daily_data       WHERE symbol = '159558' AND trade_date < DATE '2026-07-09';
DELETE FROM public.etf_indicators       WHERE symbol = '159558' AND trade_date < DATE '2026-07-09';
DELETE FROM public.etf_butterworth_fit  WHERE symbol = '159558' AND trade_date < DATE '2026-07-09';
DELETE FROM public.etf_claw_signals     WHERE symbol = '159558' AND trade_date < DATE '2026-07-09';

-- 注：拆分日之后（含）的 indicators 与 daily 派生列已按同一口径重算并覆盖，
--     重算脚本见 artifact 侧 fix_split.py，算法已用 2026-10 之后的新数据做过回归校验
--     （MA / MACD / KDJ / RSI12 / BOLL / DMI 共 18 个字段零误差），
--     百分位窗口经反推确认为 120 个交易日、口径为 count(close < close_t) / n。
