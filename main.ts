// Dec-16 edition for "Pump.fun 6H Paper Trading Sprint: Free Entry, Top 10 Paid".
// Banks 85% at +18% (up from 80% in our Dec-15 edition); see strategy.ts.
// The grader runs `node /bot/main.ts`. The strategy lives in
// strategy.ts; the wire protocol is the kit's sdk/ts/makefun-bot.ts,
// vendored byte for byte under vendor/ so the run needs nothing
// installed and no network. Paper money only (10 SOL), ranked by net
// PnL after fees against holding cash. See strategy.ts for the full
// design notes and README.md for the parameter summary.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot(createStrategy(DEFAULT_PARAMS));
