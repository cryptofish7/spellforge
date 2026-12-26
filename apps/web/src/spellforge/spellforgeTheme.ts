import { EMBER_THEME, type ThemeDefinition } from "@t3tools/shared/themePalettes";

const STONE = "oklch(0.175 0.014 60)";
const LEATHER = "oklch(0.215 0.022 58)";
const LEATHER_RAISED = "oklch(0.255 0.028 60)";
const PARCHMENT = "oklch(0.915 0.035 85)";
const PARCHMENT_DIM = "oklch(0.74 0.042 80)";
const GOLD = "oklch(0.82 0.15 85)";
const BRONZE = "oklch(0.42 0.055 72)";
const INK = "oklch(0.19 0.03 60)";

/** The only theme in this frontend. Status colors come from the app's dark Ember palette. */
export const SPELLFORGE_THEME: ThemeDefinition = {
  id: "spellforge",
  label: "Spellforge",
  appearance: "dark",
  colors: {
    ...(EMBER_THEME.variants?.dark ?? EMBER_THEME.colors),
    canvas: STONE,
    chrome: STONE,
    toolbar: STONE,
    toolbarForeground: PARCHMENT,
    toolbarBorder: BRONZE,
    toolbarControl: LEATHER,
    toolbarControlForeground: PARCHMENT,
    toolbarControlHover: LEATHER_RAISED,
    surface: LEATHER,
    surfaceRaised: LEATHER,
    surfaceOverlay: "oklch(0.2 0.02 60)",
    text: PARCHMENT,
    textMuted: PARCHMENT_DIM,
    border: "oklch(0.36 0.04 70)",
    input: BRONZE,
    focus: GOLD,
    accent: GOLD,
    accentForeground: INK,
    secondary: LEATHER,
    secondaryForeground: PARCHMENT,
    muted: LEATHER,
    mutedForeground: PARCHMENT_DIM,
    placeholder: PARCHMENT_DIM,
    secondaryLabel: PARCHMENT_DIM,
    iconMuted: PARCHMENT_DIM,
    update: GOLD,
    updateForeground: GOLD,
    accentSurface: "oklch(0.3 0.04 65)",
    accentSurfaceForeground: PARCHMENT,
    messageSurface: "oklch(0.29 0.045 62)",
    messageForeground: PARCHMENT,
    messageAction: GOLD,
    messageActionForeground: INK,
    messageActionHover: "oklch(0.87 0.14 88)",
    codeBackground: "oklch(0.15 0.012 60)",
    codeForeground: PARCHMENT,
    sidebar: "oklch(0.155 0.014 58)",
    sidebarForeground: PARCHMENT,
    sidebarMutedForeground: PARCHMENT_DIM,
    sidebarControlSurface: LEATHER,
    sidebarRowHover: LEATHER,
    sidebarRowActive: "oklch(0.3 0.05 68)",
    sidebarRowSelected: LEATHER_RAISED,
    sidebarBorder: BRONZE,
    terminalBackground: "oklch(0.15 0.012 60)",
    terminalForeground: PARCHMENT,
    terminalCursor: GOLD,
    terminalSelection: "oklch(0.38 0.06 72)",
  },
};
