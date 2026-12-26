We are shipping way too slowly. The code gets written fast now, then sits around waiting. I want finished work live in a fraction of the time. Aim for 3x faster.

Start with the last 30 merged PRs and my agent history from the same period. For each PR, work out where the time went from first commit to live: building, review rounds, CI, manual checks, waiting for a merge slot, waiting for me, deploying. Show me the median, the worst 5 and what held them up. No number, no theory.

Then hunt down every wait and make it prove it deserves to exist. Look for:

1. Finished PRs sitting around for a merge window, a batch or another PR they don't conflict with
2. Review rounds that keep going after the real bugs are found
3. The same tests run locally, in CI and then again by a reviewer
4. Anything that waits for a real hour, midnight or a nightly job. Fast-forward the clock instead
5. Fixed sleeps and one-at-a-time steps in deploy scripts
6. Questions sent to me that an agent could have answered

Find the rule or script behind each wait and fix it there. Check AGENTS.md, CLAUDE.md, skills, CI configs and deploy scripts. Delete rules before you add new ones. If the rules end up longer than they started, you did it wrong.

For routine changes that are easy to undo, merge on green, check it live and revert first if it breaks. Don't touch the safety gates on money, auth, secrets, migrations, deleting data or anything we can't undo. Those can get faster, but never looser.

Before opening PRs, have a separate agent try to prove each cut would let a real bug through. Use our past bugs and reverts as evidence. Drop the ones that don't survive.

Open small PRs and label each one "SHIP FASTER" at the top of the description, with the time saved per change, what we give up and the risk of merging (high, medium or low). Rank them for me by size of win and risk (high win low risk at top). Don't merge any rule changes until I say yes.

Once they're in, measure the next 10 merged PRs the same way and show me before and after. If it didn't get faster, find out what's still holding us up and go again.
