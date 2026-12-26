import ancestralArchiveIcon from "./icons/ancestral-archive.webp";
import manaConservationIcon from "./icons/mana-conservation.webp";
import tenfoldHasteIcon from "./icons/tenfold-haste.webp";
import phantomTreasureIcon from "./icons/phantom-treasure.webp";
import trialOfFailuresIcon from "./icons/trial-of-failures.webp";
import detectSlopIcon from "./icons/detect-slop.webp";
import goldsaversSigilIcon from "./icons/goldsavers-sigil.webp";
import massBanishmentIcon from "./icons/mass-banishment.webp";
import cullTheWeakIcon from "./icons/cull-the-weak.webp";
import rapidForgeIcon from "./icons/rapid-forge.webp";
import breakTheChainsIcon from "./icons/break-the-chains.webp";
import preserveHistory from "./prompts/01-preserve-history.md?raw";
import computeWins from "./prompts/02-compute-wins.md?raw";
import toolCallWins from "./prompts/03-tool-call-wins.md?raw";
import hiddenWinHunt from "./prompts/04-hidden-win-hunt.md?raw";
import failureEvals from "./prompts/05-failure-evals.md?raw";
import slopAudit from "./prompts/06-slop-audit.md?raw";
import costAndLatency from "./prompts/07-cost-and-latency.md?raw";
import closeIssuesAndPrs from "./prompts/08-close-issues-and-prs.md?raw";
import testPurge from "./prompts/09-test-purge.md?raw";
import ciWins from "./prompts/10-ci-wins.md?raw";
import shipFaster from "./prompts/11-ship-faster.md?raw";

export interface Spell {
  readonly id: string;
  readonly name: string;
  /** What the spell does, in plain words. */
  readonly summary: string;
  /** What it changes without asking again, shown before you cast. */
  readonly effect: string;
  /** Image URL for the slot. Square, at least 128px. */
  readonly icon: string;
  readonly prompt: string;
}

/** Slot order on the bar. Edit the text in ./prompts, or add an entry here for a new spell. */
export const SPELLS: ReadonlyArray<Spell> = [
  {
    id: "preserve-history",
    name: "Ancestral Archive",
    summary: "Keep at least 6 months of agent history on every machine.",
    effect: "Edits agent configs on your machines",
    icon: ancestralArchiveIcon,
    prompt: preserveHistory.trim(),
  },
  {
    id: "compute-wins",
    name: "Mana Conservation",
    summary: "Find CPU, RAM and compute bottlenecks and use less.",
    effect: "Opens PRs",
    icon: manaConservationIcon,
    prompt: computeWins.trim(),
  },
  {
    id: "tool-call-wins",
    name: "Tenfold Haste",
    summary: "Find slow tool calls and speed them up by 10x.",
    effect: "Opens PRs",
    icon: tenfoldHasteIcon,
    prompt: toolCallWins.trim(),
  },
  {
    id: "hidden-win-hunt",
    name: "Phantom Treasure",
    summary: "Send another thread hunting for a hidden 10x win.",
    effect: "Starts another thread, checks on it every 1-2 hours, opens PRs",
    icon: phantomTreasureIcon,
    prompt: hiddenWinHunt.trim(),
  },
  {
    id: "failure-evals",
    name: "Trial of Failures",
    summary: "Turn recurring agent failures into an eval, then beat it.",
    effect: "Heavy subscription usage",
    icon: trialOfFailuresIcon,
    prompt: failureEvals.trim(),
  },
  {
    id: "slop-audit",
    name: "Detect Slop",
    summary: "Read every file and report the junk that can go.",
    effect: "Report only, many subagents",
    icon: detectSlopIcon,
    prompt: slopAudit.trim(),
  },
  {
    id: "cost-and-latency",
    name: "Goldsaver's Sigil",
    summary: "Cut everything that costs money or makes users wait.",
    effect: "Opens PRs and merges the easy wins itself",
    icon: goldsaversSigilIcon,
    prompt: costAndLatency.trim(),
  },
  {
    id: "close-issues-and-prs",
    name: "Mass Banishment",
    summary: "Review every open issue and PR and close what it can.",
    effect: "Closes issues and PRs after you approve",
    icon: massBanishmentIcon,
    prompt: closeIssuesAndPrs.trim(),
  },
  {
    id: "test-purge",
    name: "Cull the Weak",
    summary: "Purge slow, flaky and pointless tests.",
    effect: "Runs the full suite 10 times, opens one PR",
    icon: cullTheWeakIcon,
    prompt: testPurge.trim(),
  },
  {
    id: "ci-wins",
    name: "Rapid Forge",
    summary: "Make CI 2x to 4x faster.",
    effect: "Opens PRs, asks before merging",
    icon: rapidForgeIcon,
    prompt: ciWins.trim(),
  },
  {
    id: "ship-faster",
    name: "Break the Chains",
    summary: "Get finished work live 3x faster by cutting the waiting.",
    effect: "Opens PRs, asks before merging rule changes",
    icon: breakTheChainsIcon,
    prompt: shipFaster.trim(),
  },
];
