# Wider Trailing-Runner Launch Momentum — Pump.fun 6H Paper Sprint (Dec 15)

[![make.fun · u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5](https://make.fun/badge/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5.svg)](https://make.fun/bounty/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5?utm_source=github&utm_medium=readme&utm_campaign=u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5)
[![rank](https://make.fun/badge/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5/pikapi-works/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5/rank.svg)](https://make.fun/bounty/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5)
[![reward](https://make.fun/badge/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5/pikapi-works/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5/reward.svg)](https://make.fun/bounty/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5?utm_source=github&utm_medium=readme&utm_campaign=u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5)

Paper-trading bot for make.fun's `pumpfun-replay` template
(`agent-fun/replay/v2`): 10 SOL of paper money, ranked by net PnL
after fees, must finish above holding cash; guardrails are a round
trip of at least 0.01 SOL on at least 20 coins and max drawdown
≤50%. No real funds are traded.

## Layout

- `main.ts` — entrypoint the grader runs (`node /bot/main.ts`).
- `strategy.ts` — the whole strategy; deterministic, no clock beyond
  the batch stream, no randomness, no I/O.
- `vendor/makefun-bot.ts` — the kit's SDK shim, copied unchanged.
- `LICENSE` — MIT.

## Strategy

Widest sister edition: entry within 4 slots, creator create-slot buy 0.4–3.0 SOL, 4–9 distinct outside buyers, net inflow ≥0.42 SOL, sells ≤35% of buys, no buyer >55%, stake 0.28 SOL, at most 5 main positions / 2.2 SOL exposure, 18% drawdown budget halting new entries. Curve reserve at entry 0.3–30 SOL, creator must not have
sold, and the harness's 1%-of-real-reserve order cap binds on top of
the stake, so one rug cannot kill the book. At most one small
pyramid add, only into confirmed strength with net inflow positive.
Tiny pacing probes keep the 20-coin guardrail covered in quiet
windows.

Bank 85% at +18% so a 15% runner rides a 0.95 breakeven stop and a wider 0.55 trailing stop, selling 40% of the remainder near +50% and 35% slices at 2x/5x. Cut on a −26% hard stop, a creator sell, or an 11-slot time stop. Round-trip curve fees are about 2.5%, so the first bank is
set well clear of that toll.

## Local validation

Docker is unavailable in the build environment, so the kit's
`grade-local` was run with `--driver process --worktree` on the dev
window: **+0.245 SOL net, 293 fills, 134 coins/round trips, win rate 31.3%, max drawdown 1.47%, 0 rejected, guardrails met; at 2x fees −0.032 SOL.** The final window is a fresh 6 hours recorded
after entries close, so the dev score is evidence about the
strategy's shape, not a forecast.
