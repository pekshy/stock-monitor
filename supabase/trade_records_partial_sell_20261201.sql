-- 交易记录：支持部分卖出（数据语义说明 + 一致性校验）
-- 日期：2026-12-01
--
-- 表结构不变。改造的是 trade_records.amount 在 direction='sell' 时的语义：
--   旧：卖出记录的 amount 恒等于被平仓买入记录的 amount（一对一，全额平仓）
--   新：卖出记录的 amount 表示「本次卖出金额」，同一买入记录可被多条 sell 引用（linked_id 多对一）
-- 买入记录的 status：
--   'open'   — 仍有剩余份额（含部分卖出后的持仓）
--   'closed' — 累计卖出金额已覆盖买入金额
--
-- 剩余金额 = buy.amount - SUM(sell.amount WHERE sell.linked_id = buy.id)

-- ============ 1. 校验：是否存在超卖（累计卖出 > 买入金额） ============
-- 期望返回 0 行
SELECT
  b.id            AS buy_id,
  b.symbol,
  b.name,
  b.amount        AS buy_amount,
  SUM(s.amount)   AS sold_amount,
  SUM(s.amount) - b.amount AS over_sold
FROM public.trade_records b
JOIN public.trade_records s
  ON s.direction = 'sell' AND s.linked_id = b.id
WHERE b.direction = 'buy'
GROUP BY b.id, b.symbol, b.name, b.amount
HAVING SUM(s.amount) > b.amount + 0.005;

-- ============ 2. 校验：status 与卖出累计是否一致 ============
-- 期望返回 0 行（'closed' 应已卖满，'open' 应未卖满）
SELECT
  b.id, b.symbol, b.status, b.amount,
  COALESCE(SUM(s.amount), 0) AS sold_amount
FROM public.trade_records b
LEFT JOIN public.trade_records s
  ON s.direction = 'sell' AND s.linked_id = b.id
WHERE b.direction = 'buy'
GROUP BY b.id, b.symbol, b.status, b.amount
HAVING (b.status = 'closed' AND COALESCE(SUM(s.amount), 0) < b.amount - 0.005)
    OR (b.status = 'open'   AND COALESCE(SUM(s.amount), 0) >= b.amount - 0.005);

-- ============ 3. 校验：孤儿卖出记录（linked_id 指向不存在的买入） ============
-- 期望返回 0 行
SELECT s.id, s.symbol, s.trade_date, s.amount, s.linked_id
FROM public.trade_records s
LEFT JOIN public.trade_records b ON b.id = s.linked_id AND b.direction = 'buy'
WHERE s.direction = 'sell' AND s.linked_id IS NOT NULL AND b.id IS NULL;

-- ============ 4. 当前账本快照（改造时的基线，11 条，全部为全额平仓） ============
-- id=8  buy  513120  9986.2  @1.019  closed  <- sell 10  9986.2
-- id=9  buy  159208 11600    @1.16   closed  <- sell 13 11600
-- id=11 buy  159208 10500    @1.05   closed  <- sell 12 10500
-- id=14 buy  159611 10150    @1.015  closed  <- sell 21 10150
-- id=15 buy  513050 10970    @1.097  open
-- id=19 buy  588080 13368    @1.671  open
-- id=20 buy  159682 13208    @1.651  open
-- 全部为空仓（remaining = 0）或满仓（remaining = amount），没有中间态，
-- 因此改造不需要数据迁移。
