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
