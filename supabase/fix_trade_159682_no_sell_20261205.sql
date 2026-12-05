-- 修正：创业板50ETF景顺（159682）并无卖出，删除误录的卖出记录
-- 生成时间：2026-12-05
-- 背景：id=37 这条 sell（2026-12-01）是误录，此前被反复当成"部分卖出"处理（先算 25%，再算 38%），实际从未卖出
-- 处理：整条删除，买入记录 id=20 恢复为全额持仓 13,208 元 / 8,000 份 / 成本 1.651
DELETE FROM public.trade_records
 WHERE id = 37 AND symbol = '159682' AND direction = 'sell';

-- 校验：该 symbol 应只剩 1 条 buy，持仓 13,208、无 linked sell
-- SELECT id, symbol, direction, amount, buy_price, linked_id
--   FROM public.trade_records WHERE symbol = '159682' ORDER BY id;
