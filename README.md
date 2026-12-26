# Spellforge

A fantasy action bar for your coding agents. Click a spell and it opens a new thread and sends the prompt.

![The spell bar mid-cast](./docs/spellforge/casting.png)

> **Unofficial.** Spellforge is an unofficial fork based on the T3 Code source code. It is not affiliated with, endorsed by, or maintained by T3 Tools, Inc.

Spellforge is a web frontend. It connects to the [T3 Code](https://github.com/pingdotgg/t3code) app already running on your computer and opens in its own browser window, so your normal app stays as it is. Both show the same projects and threads.

## Run it

You need the T3 Code desktop app, version **0.1.11**, installed and open. Other versions may not match this frontend.

1. Install [Vite+](https://viteplus.dev/guide/), which also provides the right Node version.
2. Get the code and build it:

   ```sh
   git clone --depth 1 https://github.com/cryptofish7/spellforge.git
   cd spellforge
   vp i
   cd apps/web && vp build && cd ../..
   ```

3. Start it:

   ```sh
   vp exec node scripts/spellforge.mjs
   ```

4. The first time, it asks you to pair. In T3 Code, open **Settings → Sharing & access**, create a pairing link and paste it in.

Press Ctrl+C in the terminal to stop. It only accepts connections from your own computer.

## Cast spells

- **Click** a spell to cast it. After a 1.5 second cast bar, the prompt is sent in a new thread. Press Esc or click again to cancel.
- **Shift-click** to edit the prompt before sending it.
- **Hotkeys** are Ctrl plus the key shown on the spell on a Mac, and Alt plus that key elsewhere.
- **Target** picks the project. By default it follows the open thread.

![The spellbook](./docs/spellforge/spellbook.png)

| Key | Spell             | What it does                                | Watch out for                                                |
| --- | ----------------- | ------------------------------------------- | ------------------------------------------------------------ |
| 1   | Ancestral Archive | Keeps at least 6 months of agent history    | Edits agent configs on your machines                         |
| 2   | Mana Conservation | Finds CPU, RAM and compute savings          | Opens PRs                                                    |
| 3   | Tenfold Haste     | Speeds up slow tool calls                   | Opens PRs                                                    |
| 4   | Phantom Treasure  | Sends another thread after a hidden 10x win | Keeps running and opens PRs                                  |
| 5   | Trial of Failures | Turns recurring agent failures into an eval | Heavy usage. It says "resets in 4 hours", so edit that first |
| 6   | Detect Slop       | Reports junk code                           | Many subagents                                               |
| 7   | Goldsaver's Sigil | Cuts cost and waiting                       | **Merges easy wins without asking**                          |
| 8   | Mass Banishment   | Closes stale issues and PRs                 | Asks before closing                                          |
| 9   | Cull the Weak     | Purges weak tests                           | Runs the full suite 10 times                                 |
| 0   | Rapid Forge       | Speeds up CI                                | Opens PRs                                                    |
| -   | Break the Chains  | Cuts the waiting between finished and live  | Opens PRs. Asks before merging rule changes                  |

Spells run real agents with your subscriptions and your default permissions. Read a spell in the spellbook before you cast it.

## Make your own

Prompts are Markdown files in [`apps/web/src/spellforge/prompts`](./apps/web/src/spellforge/prompts). Names, icons and order are in [`spells.ts`](./apps/web/src/spellforge/spells.ts). Rebuild after a change.

## What differs from upstream

The spell bar, theme and artwork are in `apps/web/src/spellforge`. The icons and frames are original pieces made for this project with AI image generation. The name, logo and icons are replaced. The mobile and marketing apps, the release workflows and the upstream logo files are removed, so the desktop app does not package from this repo. Some settings text still says "T3 Code" where it describes the app Spellforge connects to. Files under `docs/` other than `docs/spellforge` are upstream's.

## License

[MIT](./LICENSE), copyright T3 Tools Inc. for the original source. The license does not cover T3 Tools' trademarks: see [TRADEMARK.md](./TRADEMARK.md). The Cinzel font is under the [SIL Open Font License](./apps/web/src/spellforge/font/LICENSE).
