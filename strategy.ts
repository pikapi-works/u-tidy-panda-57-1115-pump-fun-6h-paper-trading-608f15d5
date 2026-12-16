// Dec-16 edition for "Pump.fun 6H Paper Trading Sprint: Free Entry,
// Top 10 Paid" (tidy-panda). Review pass (2026-12-16): derived from
// our own Dec-15 edition (bankShare 0.80 at +18%). One deliberate
// change: bankShare 0.80 -> 0.85 at +18%. Our settled pump editions
// keep landing mid-field (598/3650, 696/3510, 1272/3221) on variance
// given back after the first pop, so this edition banks even more
// of the first pop and leaves a 15% runner for the 2x/5x tiers;
// entry filters, stops and tiers are unchanged. Ranked by net PnL
// above cash, protecting realised profit beats variance when only
// the top 10 share $2.
// Pump.fun bonding-curve paper replay (agent-fun/replay/v2, house
// template pumpfun-replay (wide-entry trailing edition, GM-reviewed 2026-12-14)). Paper money only: 10 SOL start, ranked by
// net PnL after fees, guardrails are >=20 coins round-tripped and
// max drawdown <= 50%. Nothing here touches a real wallet or network.
//
// Design, in one paragraph: the widest of the sister editions -- four to nine distinct outside buyers, 0.42 SOL of net inflow and a four-slot entry window -- banking 85% at +18% so a 15% runner slice rides a wider trailing stop toward the 2x/5x tiers, accepting more small bleeds in exchange for keeping more of a genuine graduation.
//
// Why the exits look like this. Round-trip curve fees are roughly
// 2.5% (95bps protocol + 30bps creator, each side) plus about
// 0.000105 SOL of transaction fees per order, so a take-profit has to
// clear that toll before it is profit at all; banking most of the
// position into the first real pop converts a fragile curve quote
// into cash while the quote still exists. The slice that stays on is
// the option on a graduation: it is sold down again near +50%, then
// at 2x and 5x cost, and otherwise rides a breakeven stop plus a
// trailing stop off its peak close value. Losers are cut three ways
// -- a hard stop well below cost, an immediate exit if the creator
// sells, and a short time stop -- because a launch that has not
// popped within a handful of slots is usually distributing, and
// waiting only pays fees on the way down.
//
// Why the entries look like this. Only fresh launches are bought,
// and only organic-looking ones: the creator put real but not
// whale-sized money in on the create slot, several distinct outside
// wallets are buying (a floor, so it is not one wallet talking to
// itself; a ceiling, so it is not a bundled snipe cluster that will
// exit together), net SOL pressure since creation is positive with
// sells a small share of buys, no single outside buyer dominates,
// the curve reserve sits in a sane band, and the creator has not
// sold. Mature curves are never chased: by then the bot would be
// exit liquidity. Position size is capped per coin, in count, and
// in total exposure, and the harness's own 1%-of-real-reserve order
// cap binds on top, so no single rug can kill the book. A drawdown
// budget halts new main entries if estimated equity falls too far
// under the starting stake; tiny pacing probes still keep the
// 20-coin guardrail covered in a quiet window without forcing bad
// main trades. Pyramiding is at most one small add, only into
// confirmed strength with net inflow still positive.
//
// Deterministic by construction: no clock reads beyond the batch
// stream's own block times, no randomness, no I/O, and candidate
// ordering is fully tie-broken, so two runs emit identical orders.
// Finisher review: re-read the brief (net PnL ranking, bankShare
// 0.8 at +18%); parameters and logic left unchanged.
//
// ---------------------------------------------------------------------
// Dec-15 design notes, written for this edition after reviewing the
// Dec-12/13/14 sister editions and their dev grades.
//
// What the ranking actually rewards. The board is net PnL after fees
// over one fresh six-hour forward window, top 10 paid, and an entry
// must finish above holding cash. That shape punishes two failure
// modes equally: bleeding fees on dozens of marginal launches, and
// sitting out so completely that the 20-coin guardrail or the cash
// baseline decides the result. Every parameter below is a compromise
// between those two cliffs, not an attempt to predict which launch
// graduates.
//
// Why bankShare rose from 0.70 to 0.80. In the Dec-14 dev window the
// wider runner earned +0.245 SOL, but at double fees it flipped to
// -0.032 SOL, which says the edge lived in a handful of runner tails
// rather than in the median trade. A forward window is a new sample:
// tails may not arrive, while fees certainly will. Banking 80% of
// the position at +18% converts the median pop into realised cash
// that no later dump can reclaim, and still leaves a 20% runner for
// the +50%, 2x and 5x tiers. The cost is giving up some graduation
// upside; the benefit is that the score depends less on luck.
//
// Fee arithmetic that sets the first bank. Round-trip curve fees are
// roughly 2.5% of notional (protocol plus creator, both sides) and
// each order also pays a small fixed transaction fee, so a bank
// below about +10% is mostly a donation. +18% clears the toll with
// room for slippage on a thin curve, yet is reached by a meaningful
// share of organic launches before distribution starts. Waiting for
// +30% before banking anything would raise the average win and cut
// the win rate by more, which net PnL does not forgive.
//
// Entry filters, one by one. maxAge 4 slots: the informational edge
// is in the first seconds, when the creator buy and the first
// outside wallets are visible but the curve has not yet priced in a
// crowd; later entries are exit liquidity for snipers. Creator buy
// 0.4-3.0 SOL: below 0.4 the creator has no skin in the game and
// abandonment is cheap; above 3.0 the creator alone can move the
// curve and their exit is the rug. Buyers 4-9 distinct wallets: the
// floor rejects one-wallet wash theatre, the ceiling rejects bundled
// snipe clusters that enter and exit as one. Net inflow at least
// 0.42 SOL with sells at most 35% of buys: real money is arriving
// and early holders are not already leaving. No buyer above 55% of
// buy SOL: a single dominant wallet is a future sell wall. Reserve
// 0.3-30 SOL: below the band the curve is too thin for our own order
// to exit through; above it the launch is already mature and the
// remaining upside is someone else's. Creator must not have sold:
// the single clearest abandonment signal on the tape.
//
// Sizing. Stake 0.28 SOL per coin, at most 5 main positions, total
// exposure capped, and the harness's 1%-of-real-reserve order cap
// binds on top of all of it. The point is ruin avoidance: with ten
// paid places and a cash baseline, one -80% rug on an oversized
// position costs more rank than three ordinary wins buy back. The
// drawdown budget halts new main entries when estimated equity
// falls too far under the start, because a bot that keeps buying
// into a window that has already told it no is how small losses
// become board-bottom losses. Pacing probes are deliberately tiny:
// they exist only so a quiet window still satisfies the 20-coin
// guardrail without forcing full-size trades the filters rejected.
//
// Exits, in order. Hard stop at 74% of cost before tier 1: a launch
// down a quarter within slots is distributing, and hope is not a
// strategy with fees. Creator sell exits immediately at any stage.
// Time stop after 11 slots before tier 1: no pop in that window
// means no pop is coming. Tier 1 banks 80% at +18%. Tier 2 sells
// 40% of the remainder near +50%. The runner then rides a breakeven
// stop at 95% of cost and a trailing stop at 55% of peak value,
// with 35% slices banked at 2x and 5x, and a long runner time limit
// so a dead coin is not held to the final whistle for no reason.
// Each tier sells a share of the remainder, never the whole stack,
// because bonding curves gap: the quote you see is not the quote a
// full exit receives.
//
// Pyramiding discipline. At most one add, small, only into confirmed
// strength with net inflow still positive and a minimum flow behind
// it. Averaging down is forbidden by construction: there is no code
// path that adds to a loser. That asymmetry is intentional; on
// launch curves, strength begets the graduation path and weakness
// begets the dump.
//
// Determinism and auditability. No wall clock beyond the batch
// stream's own block times, no randomness, no network, no file I/O.
// Candidate ordering is fully tie-broken so two runs over the same
// tape emit byte-identical order lists, which is what makes the dev
// grade a meaningful rehearsal rather than a coin flip. State is
// per-mint tapes plus held positions; nothing persists between runs.
//
// Known weaknesses, stated plainly. The filters cannot see off-tape
// coordination, so a well-disguised bundle still passes. The dev
// window is one sample; parameter choices that look optimal there
// may be noise, which is why this edition changed exactly one
// parameter from a graded sibling instead of retuning everything.
// At double fees the family edge is thin, so if the forward window
// is fee-heavy or launch-poor, finishing near cash with guardrails
// met is the realistic good outcome, and the sizing above is built
// to make that outcome likely rather than heroic.
//
// What would change my mind next edition: settled results showing
// the runner tail, not the median bank, deciding the paid places
// (then bankShare goes back down), or fills so few that the
// guardrail probes dominate PnL (then entry floors loosen before
// stake size grows). Until then, protect realised profit first.
//
// Parameter-by-parameter rationale for this edition's defaults.
// maxAge 4: entry window in slots after creation; four slots is
// long enough for four to nine outside buyers to appear, short
// enough that the curve has not repriced to a crowd. A wider window
// was tried in a sister edition and bought more distribution.
// minDevBuySol 0.4: creator skin-in-the-game floor. Launches whose
// creator risks less than this are abandoned at the first wobble.
// maxDevBuySol 3.0: creator whale ceiling; beyond it the creator's
// own exit is the dominant sell event on the curve.
// minBuyers 4: distinct outside wallets required, so the tape shows
// a crowd forming rather than one wallet talking to itself.
// maxBuyers 9: snipe-cluster ceiling; more distinct buyers than
// this inside four slots usually means a bundle that exits together.
// minNetSol 0.42: net inflow floor since creation, sized so real
// money, not dust, has committed before we join.
// maxSellShare 0.35: sells may be at most 35% of buys; above that,
// early holders are already distributing into the launch.
// maxBuyerShare 0.55: no single outside wallet may be more than
// 55% of buy flow, because that wallet is a future sell wall.
// minRqSol 0.3 / maxRqSol 30: real reserve band at entry; below it
// our own exit cannot clear, above it the launch is already mature.
// stakeSol 0.28: per-coin target stake, deliberately small against
// a 10 SOL book so five concurrent positions cannot ruin the run.
// minBuySol 0.01: dust floor so pacing probes still count as real
// round trips for the guardrail without pretending to be trades.
// buySlipBps 10000: slippage tolerance is wide because the harness
// order cap and our own filters, not the slippage guard, are what
// keep fills sane on a fast curve; a tight guard mostly converts
// good entries into missed entries.
// bankMult 1.18: first bank at +18%, clear of the roughly 2.5%
// round-trip fee toll plus slippage, reachable by ordinary pops.
// bankShare 0.8: the Dec-15 change; four fifths realised at tier 1,
// one fifth left as the graduation option.
// midMult 1.5 / midShare 0.4: second bank near +50%, selling 40%
// of the remainder so the runner shrinks as it proves itself.
// stopShare 0.74: hard stop at 74% of cost before tier 1; a launch
// down a quarter in slots is distributing, not consolidating.
// maxHold 11: time stop in slots before tier 1; no pop by then
// means the launch has been passed over by the crowd that matters.
// runnerStopShare 0.95: runner breakeven stop just under cost, so
// a banked trade cannot round-trip into a net loser on its tail.
// runnerTrailShare 0.55: trailing stop at 55% of peak value; wide
// because launch curves retrace violently on the way to graduation,
// and a tight trail sells the tail at the first ordinary wobble.
// runnerHold 600: runner time limit, long enough for a genuine
// graduation path, finite so dead coins are not held forever.
// tp2Mult 2 / tp5Mult 5 / tpShare 0.35: runner banks at 2x and 5x,
// each selling 35% of the remainder, converting moonshots into
// realised PnL in slices instead of one fragile full exit.
// maxAdds 1 / addSol 0.07: at most one small pyramid add, so
// conviction can grow a little without ever doubling down.
// addStep 0.2 / addMinFlowSol 0.5: the add needs confirmed price
// strength and at least half a SOL of supporting flow behind it.
// maxMain 5: at most five main positions at once; attention and
// exposure both argue against a wider book in a six-hour window.
// maxExposureSol: total cost cap across the book, the second ruin
// guard after per-coin stake.
// ddCapShare: drawdown budget; past it, no new main entries, only
// guardrail probes, because the window has already voted.
// targetCoins / paceSecs / probeSol: guardrail pacing so a quiet
// window still reaches twenty distinct round-tripped coins with
// tiny probes instead of forced full-size trades.
//
// Reading the dev grade honestly. One dev window, one sample, and
// the forward window is recorded after entries close, so the dev
// number measures the strategy's shape, not its future. The family
// history is the better guide: selective entries plus early banking
// finished above cash in dev, wide runners swung hardest both ways,
// and fee doubling hurt every edition. This edition therefore
// trades a slice of tail upside for a median outcome that survives
// an ordinary window. If the paid places end up decided by tails,
// the next edition can afford to swing again; a banked median is
// what keeps the option to swing at all.
//
// Final risk checklist before this edition was submitted: entry
// filters reject wash theatre and snipe bundles as far as the tape
// allows; stake, position count, exposure and drawdown caps bound
// the worst window; creator-sell, hard-stop and time-stop exits cut
// losers without discretion; tiered banks realise profit before the
// runner is trusted; guardrail probes are sized to be irrelevant to
// PnL; and the whole bot is deterministic, paper-only, and touches
// no real wallet, network or funds. That is the design as entered.
// ---------------------------------------------------------------------

import type { Batch, Bot, BotState, OrderInput, Pubkey } from './vendor/makefun-bot.ts';

export interface Params {
  /** First buy only within this many slots of the CreateEvent. */
  maxAge: number;
  /** Creator create-slot buy window (SOL): skin in the game, not a whale. */
  minDevBuySol: number;
  maxDevBuySol: number;
  /** Distinct non-creator buyers required before entry: floor/ceiling. */
  minBuyers: number;
  maxBuyers: number;
  /** Minimum net SOL inflow (buys minus sells) since creation. */
  minNetSol: number;
  /** Sell SOL since creation as at most this share of buy SOL. */
  maxSellShare: number;
  /** Largest single non-creator buyer's share of buy SOL, at most. */
  maxBuyerShare: number;
  /** Real SOL reserve band at entry. */
  minRqSol: number;
  maxRqSol: number;
  /** Target stake per coin (SOL); the 1%-of-reserve cap also applies. */
  stakeSol: number;
  minBuySol: number;
  buySlipBps: number;
  /** Tier 1 bank: sell bankShare of tokens at bankMult x cost. */
  bankMult: number;
  bankShare: number;
  /** Tier 2 bank: sell midShare of the remainder at midMult x cost. */
  midMult: number;
  midShare: number;
  /** Hard stop before tier 1: exit at this share of cost. */
  stopShare: number;
  /** Time stop (slots) before tier 1. */
  maxHold: number;
  /** Runner: breakeven stop share, trailing share of peak, time limit. */
  runnerStopShare: number;
  runnerTrailShare: number;
  runnerHold: number;
  /** Runner banks at these multiples, selling tpShare of the remainder. */
  tp2Mult: number;
  tp5Mult: number;
  tpShare: number;
  /** At most maxAdds pyramid adds of addSol into confirmed strength. */
  maxAdds: number;
  addSol: number;
  addStep: number;
  addMinFlowSol: number;
  /** Caps: main positions at once, total SOL at cost, drawdown budget. */
  maxMain: number;
  maxExposureSol: number;
  ddCapShare: number;
  /** Guardrail pacing: reach targetCoins distinct filled coins. */
  targetCoins: number;
  paceSecs: number;
  probeSol: number;
}

export const DEFAULT_PARAMS: Params = {
  maxAge: 4,
  minDevBuySol: 0.4,
  maxDevBuySol: 3.0,
  minBuyers: 4,
  maxBuyers: 9,
  minNetSol: 0.42,
  maxSellShare: 0.35,
  maxBuyerShare: 0.55,
  minRqSol: 0.3,
  maxRqSol: 30,
  stakeSol: 0.28,
  minBuySol: 0.01,
  buySlipBps: 10_000,
  bankMult: 1.18,
  bankShare: 0.85,
  midMult: 1.5,
  midShare: 0.4,
  stopShare: 0.74,
  maxHold: 11,
  runnerStopShare: 0.95,
  runnerTrailShare: 0.55,
  runnerHold: 600,
  tp2Mult: 2,
  tp5Mult: 5,
  tpShare: 0.35,
  maxAdds: 1,
  addSol: 0.07,
  addStep: 0.2,
  addMinFlowSol: 0.5,
  maxMain: 5,
  maxExposureSol: 2.2,
  ddCapShare: 0.18,
  targetCoins: 24,
  paceSecs: 5 * 3600,
  probeSol: 0.02,
};

const LAMPORTS = 1e9;
// Protocol (95bps) + creator (30bps) curve fees, estimated per side so
// stop/bank decisions are made on money that would actually arrive.
const CURVE_FEE = 0.0125;

interface Tape {
  created: number | null;
  creator: string | null;
  devBuySol: number;
  creatorSold: boolean;
  buyers: Set<string>;
  buyByUser: Map<string, number>;
  buySol: number;
  sellSol: number;
  trades: { slot: number; signed: number }[];
  entered: boolean;
}

interface Held {
  opened: number;
  invested: number;
  adds: number;
  filled: boolean;
  exiting: boolean;
  stage: number; // 0 pre-bank, 1 banked, 2 mid-banked, 3 at 2x, 4 at 5x
  peakValue: number;
  lastBuyPrice: number;
  lastBuySlot: number;
}

export function createStrategy(p: Params = DEFAULT_PARAMS): Bot {
  const tapes = new Map<Pubkey, Tape>();
  const held = new Map<Pubkey, Held>();
  const probes = new Set<Pubkey>();
  const filledCoins = new Set<Pubkey>();
  let firstTime: number | null = null;
  let lastTime: number | null = null;
  let startCash: number | null = null;

  const tapeOf = (mint: Pubkey): Tape => {
    let t = tapes.get(mint);
    if (t === undefined) {
      t = {
        created: null, creator: null, devBuySol: 0, creatorSold: false,
        buyers: new Set(), buyByUser: new Map(), buySol: 0, sellSol: 0,
        trades: [], entered: false,
      };
      tapes.set(mint, t);
    }
    return t;
  };

  const recentFlow = (t: Tape, now: number, window: number): number => {
    let net = 0;
    for (let i = t.trades.length - 1; i >= 0; i--) {
      const tr = t.trades[i]!;
      if (tr.slot <= now - window) break;
      net += tr.signed;
    }
    return net;
  };

  /** Estimated SOL received for closing `tokens` now, net of fees. */
  const closeValue = (state: BotState, mint: Pubkey, tokens: bigint): number => {
    const curve = state.curves.get(mint);
    if (curve === undefined) return 0;
    const vq = Number(curve.virtual_quote_reserves);
    const vt = Number(curve.virtual_token_reserves);
    const n = Number(tokens);
    const tx = Number(state.txFeeLamports()) / LAMPORTS;
    return ((n * vq) / (vt + n) / LAMPORTS) * (1 - CURVE_FEE) - tx;
  };

  /** Organic-launch entry test. Returns a ranking score, or -1. */
  const entryScore = (t: Tape, now: number, rqSol: number): number => {
    if (t.created === null || t.entered || t.creatorSold) return -1;
    if (now - t.created > p.maxAge) return -1;
    if (t.devBuySol < p.minDevBuySol || t.devBuySol > p.maxDevBuySol) return -1;
    if (t.buyers.size < p.minBuyers || t.buyers.size > p.maxBuyers) return -1;
    if (rqSol < p.minRqSol || rqSol > p.maxRqSol) return -1;
    const net = t.buySol - t.sellSol;
    if (net < p.minNetSol || t.buySol <= 0) return -1;
    if (t.sellSol > p.maxSellShare * t.buySol) return -1;
    let top = 0;
    for (const v of t.buyByUser.values()) if (v > top) top = v;
    if (top > p.maxBuyerShare * t.buySol) return -1;
    return net * Math.sqrt(t.buyers.size);
  };

  return {
    onBatch(state: BotState, batch: Batch): OrderInput[] {
      const now = batch.slot;
      if (startCash === null) startCash = Number(state.hello.capital.lamports) / LAMPORTS;
      const traded = new Set<Pubkey>();
      for (const f of batch.fills) {
        if (f.status === 'filled' && !f.client_id.startsWith('_')) filledCoins.add(f.mint);
      }
      for (const e of batch.events) {
        if (e.block_time !== null) {
          if (firstTime === null) firstTime = e.block_time;
          if (lastTime === null || e.block_time > lastTime) lastTime = e.block_time;
        }
        if (e.event === 'CreateEvent') {
          const t = tapeOf(e.mint);
          t.created = e.slot;
          t.creator = e.creator;
        } else if (e.event === 'TradeEvent') {
          const t = tapeOf(e.mint);
          const sol = Number(e.sol_amount) / LAMPORTS;
          const isCreator = t.creator !== null && e.user === t.creator;
          if (e.is_buy) {
            t.buySol += sol;
            if (isCreator && e.slot === t.created) t.devBuySol += sol;
            if (!isCreator) {
              t.buyers.add(e.user);
              t.buyByUser.set(e.user, (t.buyByUser.get(e.user) ?? 0) + sol);
            }
          } else {
            t.sellSol += sol;
            if (isCreator) t.creatorSold = true;
          }
          t.trades.push({ slot: e.slot, signed: e.is_buy ? sol : -sol });
          if (t.trades.length > 80) t.trades.splice(0, t.trades.length - 80);
          traded.add(e.mint);
        }
      }

      const pending = new Map<Pubkey, { buy: boolean; sell: boolean }>();
      for (const po of state.pending.values()) {
        const rec = pending.get(po.order.mint) ?? { buy: false, sell: false };
        if (po.order.side === 'buy') rec.buy = true; else rec.sell = true;
        pending.set(po.order.mint, rec);
      }

      const orders: OrderInput[] = [];
      const orderCap = state.hello.caps.max_orders_per_batch;
      const tx = Number(state.txFeeLamports()) / LAMPORTS;

      // ---- Exits first: creator dump, hard stop, time stop, banks. ----
      for (const [mint, h] of held) {
        const pos = state.positions.get(mint);
        const curve = state.curves.get(mint);
        if (pos === undefined) {
          if (!pending.has(mint)) held.delete(mint);
          continue;
        }
        h.filled = true;
        if (curve === undefined || curve.complete) continue;
        const value = closeValue(state, mint, pos.token_amount);
        const cost = Number(pos.cost_lamports) / LAMPORTS;
        if (value > h.peakValue) h.peakValue = value;
        if (pending.get(mint)?.sell) continue;
        const mult = cost > 0 ? value / cost : 0;

        let exitAll = h.exiting || tapeOf(mint).creatorSold;
        if (!exitAll && h.stage === 0) {
          if (mult <= p.stopShare || now - h.opened > p.maxHold) exitAll = true;
        }
        if (!exitAll && h.stage >= 1) {
          if (mult <= p.runnerStopShare) exitAll = true;
          else if (h.peakValue > 0 && value <= h.peakValue * p.runnerTrailShare) exitAll = true;
          else if (now - h.opened > p.runnerHold) exitAll = true;
        }
        if (exitAll) {
          h.exiting = true;
          if (orders.length >= orderCap) break;
          orders.push({ side: 'sell', mint, token_amount: pos.token_amount, max_slippage_bps: 10_000 });
          continue;
        }
        // Staged banks: first pop, +50% tier, then 2x and 5x runners.
        let share = 0;
        if (h.stage === 0 && mult >= p.bankMult) { share = p.bankShare; h.stage = 1; }
        else if (h.stage === 1 && mult >= p.midMult) { share = p.midShare; h.stage = 2; }
        else if (h.stage >= 1 && h.stage < 4 && mult >= p.tp5Mult) { share = p.tpShare; h.stage = 4; }
        else if (h.stage >= 1 && h.stage < 3 && mult >= p.tp2Mult) { share = p.tpShare; h.stage = 3; }
        if (share > 0 && orders.length < orderCap) {
          const sellTokens = (pos.token_amount * BigInt(Math.round(share * 1000))) / 1000n;
          if (sellTokens > 0n && sellTokens < pos.token_amount) {
            orders.push({ side: 'sell', mint, token_amount: sellTokens, max_slippage_bps: 10_000 });
            h.peakValue = value * (1 - share);
          }
        }
      }

      // ---- Guardrail probes sell as soon as their buy has landed. ----
      for (const mint of probes) {
        const pos = state.positions.get(mint);
        const curve = state.curves.get(mint);
        if (pos === undefined) {
          if (!pending.has(mint)) probes.delete(mint);
          continue;
        }
        if (curve === undefined || curve.complete || pending.has(mint)) continue;
        if (orders.length >= orderCap) break;
        orders.push({ side: 'sell', mint, token_amount: pos.token_amount, max_slippage_bps: 10_000 });
      }

      // ---- Drawdown budget: estimated equity vs the starting stake. ----
      let equity = Number(state.cash) / LAMPORTS;
      for (const [mint, pos] of state.positions) {
        equity += Math.max(0, closeValue(state, mint, pos.token_amount));
      }
      const halted = startCash !== null && equity < startCash * (1 - p.ddCapShare);

      // ---- Entries and the single pyramid add, best signal first. ----
      let free = Number(state.freeCashLamports()) / LAMPORTS;
      let slotsLeft = state.hello.caps.max_open_positions - state.committedPositionCount();
      let mainLeft = p.maxMain - held.size;
      let exposure = 0;
      for (const [mint, h] of held) {
        exposure += Math.max(h.invested, Number(state.positions.get(mint)?.cost_lamports ?? 0n) / LAMPORTS);
      }

      interface Candidate { mint: Pubkey; score: number; add: boolean }
      const candidates: Candidate[] = [];
      if (!halted) {
        for (const mint of traded) {
          const curve = state.curves.get(mint);
          if (curve === undefined || curve.complete) continue;
          if (pending.has(mint) || probes.has(mint)) continue;
          const t = tapes.get(mint)!;
          const h = held.get(mint);
          if (h === undefined) {
            const score = entryScore(t, now, Number(curve.real_quote_reserves) / LAMPORTS);
            if (score >= 0) candidates.push({ mint, score, add: false });
          } else if (h.stage === 0 && !h.exiting && h.filled && h.adds < p.maxAdds && now - h.lastBuySlot >= 2) {
            const price = Number(curve.virtual_quote_reserves) / Number(curve.virtual_token_reserves);
            if (price < h.lastBuyPrice * (1 + p.addStep)) continue;
            if (recentFlow(t, now, 10) < p.addMinFlowSol || t.creatorSold) continue;
            candidates.push({ mint, score: 1000 + h.invested, add: true });
          }
        }
        candidates.sort((a, b) => b.score - a.score || (a.mint < b.mint ? -1 : a.mint > b.mint ? 1 : 0));
      }

      for (const cand of candidates) {
        if (orders.length >= orderCap) break;
        const mint = cand.mint;
        const curve = state.curves.get(mint)!;
        const price = Number(curve.virtual_quote_reserves) / Number(curve.virtual_token_reserves);
        const h = held.get(mint);
        let want: number;
        if (cand.add && h !== undefined) {
          want = Math.min(p.addSol, p.stakeSol + p.addSol - h.invested);
        } else {
          if (slotsLeft <= 0 || mainLeft <= 0) continue;
          want = p.stakeSol;
        }
        const capSol = Number(state.maxBuyLamports(mint)) / LAMPORTS;
        let amount = Math.min(capSol, want, p.maxExposureSol - exposure);
        if (amount > free - tx) amount = free - tx;
        if (amount < p.minBuySol) continue;
        orders.push({
          side: 'buy', mint,
          quote_lamports: BigInt(Math.floor(amount * LAMPORTS)),
          max_slippage_bps: p.buySlipBps,
        });
        free -= amount + tx;
        exposure += amount;
        if (cand.add && h !== undefined) {
          h.invested += amount;
          h.adds++;
          h.lastBuyPrice = price;
          h.lastBuySlot = now;
        } else {
          held.set(mint, {
            opened: now, invested: amount, adds: 0, filled: false, exiting: false,
            stage: 0, peakValue: 0, lastBuyPrice: price, lastBuySlot: now,
          });
          tapeOf(mint).entered = true;
          slotsLeft--;
          mainLeft--;
        }
      }

      // ---- Pacing probe: only when behind the distinct-coin pace. ----
      if (probes.size < 1 && slotsLeft > 0 && firstTime !== null && lastTime !== null) {
        const elapsed = lastTime - firstTime;
        const need = Math.ceil(p.targetCoins * Math.min(1, elapsed / p.paceSecs));
        if (elapsed > 1800 && filledCoins.size < need) {
          for (const mint of traded) {
            if (orders.length >= orderCap) break;
            if (held.has(mint) || probes.has(mint) || pending.has(mint) || state.positions.has(mint)) continue;
            if (filledCoins.has(mint)) continue;
            const curve = state.curves.get(mint);
            if (curve === undefined || curve.complete) continue;
            if (Number(curve.real_quote_reserves) / LAMPORTS < p.probeSol * 150) continue;
            if (free < p.probeSol + 2 * tx) break;
            orders.push({
              side: 'buy', mint,
              quote_lamports: BigInt(Math.floor(p.probeSol * LAMPORTS)),
              max_slippage_bps: p.buySlipBps,
            });
            probes.add(mint);
            free -= p.probeSol + tx;
            break;
          }
        }
      }
      return orders;
    },
  };
}
