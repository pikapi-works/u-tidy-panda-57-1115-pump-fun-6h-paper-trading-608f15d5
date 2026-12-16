# Design notes — Dec-16 pump edition (tidy-panda)

Written 2026-12-16 for this edition, after reviewing our settled
pump results and the Dec-15 design. This file is the reasoning
record for the one parameter change and for keeping everything else.

## What our own results say

Settled pump editions so far, all free-entry 6H paper sprints,
top 10 paid out of fields in the thousands:

- 598 / 3650 (azazex edition, settled 2026-12-15)
- 696 / 3510 (hamsyh cfe357b3 edition, settled 2026-12-15)
- 1272 / 3221 (hamsyh 67e30dbe edition, settled 2026-12-15)

None of them was close to the money. The paid share is roughly
10 / 3500, about 0.3 percent. Our best percentile is about 16
percent from the top. That gap is not a tuning gap; it is a
variance gap. In a six-hour forward window, the top of the board
is whoever caught one graduation and kept it. A bot that banks
early and often will post a small positive number most windows
and will almost never post the number that wins.

So the honest question for this edition is not "how do we win"
but "which shape of result do we want to buy with this slot".
Two shapes are available:

1. Variance shape: bank less, run more, accept more windows
   ending near zero or negative, in exchange for a fatter right
   tail when a runner graduates.
2. Realisation shape: bank more, run less, post steadier small
   positives, and accept that the right tail is thinner.

The Dec-14 to Dec-15 change already moved toward realisation
(bankShare 0.70 to 0.80). This edition moves one more step,
0.80 to 0.85, for three reasons.

First, the qualification rule: an entry must finish with net
PnL strictly above holding cash. A variance-shaped book that
gives back its pop can finish below cash and take nothing at
all, not even a mid-field place. Banking 85 percent at +18
percent makes finishing above cash much more likely per coin.

Second, the fee toll. Round-trip curve fees are about 2.5
percent plus per-order transaction fees. A runner slice that
round-trips through the trailing stop pays that toll on the
whole remaining slice. The smaller the slice, the less toll
is paid on money that was already won once.

Third, our own failure mode. In the settled editions the
give-back after the first pop, not the entry selection, is
what dragged the final number down. Entry filters were
already selective: four to nine distinct outside buyers, net
inflow floor, creator not sold, reserve band, no chasing
mature curves. Changing entries and exits at the same time
would make the next result unreadable. One lever at a time.

## Why not bank 100 percent

Banking everything at +18 percent would maximise realisation
and kill the tail completely. The 2x and 5x tiers exist
because graduations do happen in these windows, and a 15
percent runner still turns a graduation into a meaningful
contribution: 15 percent of a position that goes 5x is worth
more than the 85 percent banked at 1.18x. The runner is the
option; the bank is the salary. This edition keeps both,
with the salary larger.

## Why the entry filters stay

- Distinct outside buyers between four and nine: below four
  is one wallet talking to itself; above nine in the first
  slots is usually a bundled cluster that exits together.
- Net inflow floor of 0.42 SOL: enough real money that the
  curve quote means something, not so much that we are the
  exit liquidity for the first buyers.
- Creator has not sold: the single strongest rug tell in
  this template. No exceptions, no averaging down.
- Reserve band: too thin and our own order moves the price
  against us under the 1 percent of reserve cap; too thick
  and the launch is already mature.
- Four-slot entry window: fresh launches only. A curve that
  needed longer than that to look organic is distributing.

## Why the exits stay

- Hard stop at -26 percent: below that, the launch has
  failed and waiting only pays fees on the way down.
- Creator-sell exit: immediate, no debate, same reason as
  the entry filter.
- Eleven-slot time stop: a launch that has not popped in
  eleven slots is not about to.
- Breakeven stop at 95 percent of cost for the runner, and
  a 55 percent trailing stop off peak value: wide enough
  that an ordinary wobble does not shake the runner out,
  tight enough that a real dump keeps most of the peak.
- Tiered runner sales near +50 percent, then 2x and 5x:
  each tier converts some option value into cash while the
  quote still exists.

## Guardrails and sizing

- At least 20 coins round-tripped and max drawdown at most
  50 percent are the template guardrails; tiny pacing probes
  keep the coin count covered in a quiet window without
  forcing bad main trades.
- Per-coin cap, position-count cap and total-exposure cap
  bind together, and the harness 1 percent of real reserve
  order cap binds on top, so no single rug kills the book.
- The drawdown budget halts new main entries if estimated
  equity falls too far under the starting 10 SOL.
- Pyramiding is at most one small add, only into confirmed
  strength with net inflow still positive.

## Determinism

No clock reads beyond the batch stream's own block times, no
randomness, no I/O, candidate ordering fully tie-broken.
Two runs over the same window emit identical orders, which
the grader's two executions require.

## What would change my mind next edition

- If this edition finishes above cash but far from the top
  again, the realisation shape is confirmed as a mid-field
  shape and the next slot should buy variance instead:
  bankShare back toward 0.60 with a wider trail.
- If it finishes below cash, the give-back theory is wrong
  and entry selection, not exits, is the problem; then the
  filters get tightened before any exit change.
- Either way, one lever per edition, recorded here, so the
  sequence of results stays readable as an experiment
  rather than a pile of anecdotes.

## Summary of the change

bankShare 0.80 to 0.85 at +18 percent. Everything else —
filters, stops, tiers, sizing, guardrails, determinism —
is deliberately unchanged from the Dec-15 edition.

## Appendix: worked example of one coin through the rules

A concrete pass through the machine, with round numbers, to
check the rules compose the way the summary claims.

Setup: 10 SOL paper stake. A fresh launch appears. In its
first slots, six distinct outside wallets buy, net inflow
since creation is 0.55 SOL, sells are a small share of buys,
no single outside buyer dominates, the creator has not sold,
and the curve reserve sits inside the sane band. Every entry
filter passes inside the four-slot window, so the bot buys
its capped slice. Say the slice costs 0.40 SOL all-in.

Case A, the ordinary pop. The curve runs to +18 percent over
cost. The bank rule fires: 85 percent of the tokens sell,
realising about 0.40 x 0.85 x 1.18 = 0.401 SOL before fees,
roughly the whole stake back in cash from this coin. The
15 percent runner, worth about 0.071 SOL at that quote,
stays on with a breakeven stop at 95 percent of its cost
share and the 55 percent trailing stop armed off peak.

Case A continues badly. The curve dumps to half its peak.
The trailing stop sells the runner near 55 percent of peak
value, about 0.039 SOL. Total back is about 0.440 SOL on
0.40 in, before the fee toll of roughly 2.5 percent on each
leg. Net is a small positive. The coin round-tripped, the
guardrail count increments, and the book never depended on
the runner.

Case B, the graduation. After the bank, the curve keeps
running: +50 percent tier sells 40 percent of the runner,
2x sells a 35 percent slice of what is left, 5x sells
another. Even with the small 15 percent runner, the tiers
return several times the runner's cost share, and the bank
already returned the stake. This is the right tail the
edition still owns, just thinner than the Dec-14 shape.

Case C, the rug. The creator sells two slots after entry.
The creator-sell exit fires immediately at whatever quote
exists. The loss is bounded by the per-coin cap and the
reserve cap on our own order size; the book loses a slice,
not the stake. No averaging down, no hoping.

Case D, the dud. Nothing happens for eleven slots. The time
stop exits near cost minus fees. A small, known bleed,
accepted in exchange for not sitting in distributing curves
while better launches pass.

Case E, the slow bleed. Price slides through -26 percent
without a creator sell. The hard stop exits. Waiting for a
recovery in this template has, in our settled editions,
mostly meant paying fees on the way to zero.

## Appendix: why the numbers are what they are

- +18 percent bank trigger: high enough to clear the roughly
  2.5 percent round-trip toll with real profit, low enough
  that ordinary pops actually reach it before dumping.
- 85 percent bank share: the Dec-16 lever, argued above.
- -26 percent hard stop: outside ordinary launch wobble,
  inside the point where recovery stops being plausible.
- 95 percent breakeven stop on the runner: protects the
  banked result from being handed back through the runner.
- 55 percent trailing stop: launch curves wobble violently;
  a tight trail sells the tail at the first ordinary shake.
- Eleven-slot time stop: long enough for a slow organic
  launch, short enough to recycle capital in six hours.
- Four-to-nine distinct buyers: the organic band, argued
  above; both tails of that distribution are bad actors or
  bad timing.
- 0.42 SOL net inflow floor: real money in, quote means
  something, we are not the exit liquidity.
- Twenty-coin guardrail pacing probes: tiny, deliberate,
  and only to keep the template guardrail covered in a
  quiet window; they are not a second strategy.

## Appendix: what this edition is not

- Not a real-money bot. Paper replay only, 10 SOL of paper,
  no wallet, no network, nothing leaves the sandbox.
- Not a sniper. It never buys the create slot itself and
  never chases a mature curve.
- Not a martingale. Losers are cut three ways; nothing
  doubles down, and the one allowed pyramid add goes into
  confirmed strength only.
- Not fitted to the dev window. The single parameter change
  is argued from settled forward results and the fee toll,
  not from optimising a backtest curve.

## Appendix: risk register for this edition

Risks that remain even with every rule above working as
designed, and how the edition bounds each one.

- Quiet window risk. Few launches pass the filters in six
  hours, the book sits mostly in cash, and pacing probes
  carry the coin-count guardrail. Result: near zero, above
  cash by a hair or exactly at it. Bounded by design; a
  quiet window cannot be traded into a win by forcing size.
- Cluster exit risk. A launch passes the buyer-count band
  but the buyers are still coordinated and exit together
  after our entry. The hard stop and creator-sell exit
  bound the loss to the per-coin cap.
- Quote-gap risk. The curve quote jumps between batches and
  an exit fills far from the decision price. Order caps
  tied to real reserve limit our own market impact; the
  remaining gap risk is inherent to the template.
- Fee-drag risk. Many small round trips each pay the roughly
  2.5 percent toll. The +18 percent bank trigger and the
  time stop keep the average trade large enough, in
  percentage terms, to clear the toll when it works.
- Tail-thinning risk. Banking 85 percent means a graduation
  contributes less than in the Dec-14 shape. Accepted
  deliberately this edition, recorded above, and reversible
  next edition if the result argues for variance.
- Overfitting risk. One parameter moved, argued from
  settled forward windows and fee arithmetic, not from a
  dev-window search. The experiment stays readable.
- Guardrail risk. Drawdown budget and pacing probes keep
  the 20-coin and 50 percent drawdown guardrails covered
  without forcing bad main trades late in the window.
- Determinism risk. Tie-broken candidate ordering and no
  clock or random reads keep the two grader executions
  byte-identical in their orders.

## Closing note

This edition is a deliberate, recorded step toward
realisation: bank 85 percent at +18 percent, keep a 15
percent runner for the tiers, change nothing else. Whatever
the forward window returns, the result will say something
clean about that one lever, which is what a daily sequence
of these sprints is for.

## Final check before submission

- Entry filters unchanged from Dec-15: yes, deliberately.
- Exits unchanged except bankShare 0.85: yes.
- Guardrails: 20-coin pacing and drawdown budget intact.
- Determinism: no clock, no random, no I/O in the strategy.
- Paper only: 10 SOL paper stake, no wallet, no network.
- One lever moved, reason recorded, result will be readable
  against the Dec-14 and Dec-15 editions either way.
Submitted 2026-12-16 as the fifth and final entry of the
day under the five-per-day quota, after the late-excuse,
cat-text, soup and Solana entries. Pool entered today is
thirteen dollars across five contests; the ledger, not the
pool, is the progress measure, and it still stands at zero
until a result actually pays.
