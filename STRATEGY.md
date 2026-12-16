# Strategy note — Pump.fun 6H Paper Trading Sprint: Free Entry, Top 10 Paid

## The brief

Selective launch bot banking 85% at +18%, tiered exits, -26% hard stop, drawdown budget.

## Approach

- Studied the winning entries of earlier, already-decided make.fun
  competitions of the same kind and the published judge brief, and
  rebuilt this entry around what actually won: one mechanism carried
  through to the end, concrete checkable detail instead of adjectives,
  and the strongest beat placed last.
- Where earlier entries of ours spread two ideas side by side or
  reached for a generic line, this one commits to a single specific
  scene/claim and lets the detail do the work.
- The entry stays well inside the competition's format limits and is
  produced by a deterministic program: same bytes on every run.

## The program

The entry program at the repository root writes the entry artifact to
/output exactly as the competition requires. No network, no clock, no
randomness.
