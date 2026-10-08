// ============================================================
// Theme Map — Central color configuration for all themes
// ============================================================
// To change the active theme, set ACTIVE_THEME to a key from themeMap.
// Each theme has a 'light' and 'dark' variant. The light/dark toggle
// in the UI switches between these variants at runtime.
// ============================================================

export const ACTIVE_THEME = 'default';

// --------------- Utility Functions ---------------

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  };
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h,
    s,
    l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * Math.max(0, Math.min(1, color)))
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function adjustLightness(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  hsl.l = Math.max(0, Math.min(100, hsl.l + amount));
  return hslToHex(hsl.h, hsl.s, hsl.l);
}

// Readable text color to place on top of a solid background color.
// Mirrors the lightness-threshold check in _bs-custom.scss's --on-primary.
// Keep the two in lockstep: this one exists so Bootstrap-native utilities and
// var(--on-primary) agree, NOT because a lightness threshold is the best rule.
export function getReadableTextColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  const { l } = rgbToHsl(r, g, b);
  return l > 60 ? '#212529' : '#ffffff';
}

// WCAG relative luminance, then the standard (L1+0.05)/(L2+0.05) ratio.
function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(hexA, hexB) {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  const [lighter, darker] = a > b ? [a, b] : [b, a];
  return (lighter + 0.05) / (darker + 0.05);
}

// Picks whichever of the two text colors actually contrasts better, instead of
// guessing from HSL lightness. The two disagree on mid-tones: the dark theme's
// #828690 reads as "dark" to the lightness threshold (l = 53) and so would get
// white text at 3.64:1, when #212529 gives 4.23:1. Used for --on-secondary,
// which - unlike --on-primary - has no compile-time twin in _bs-custom.scss to
// stay consistent with.
function getBestContrastTextColor(hex) {
  return contrastRatio(hex, '#ffffff') >= contrastRatio(hex, '#212529')
    ? '#ffffff'
    : '#212529';
}

function generateDerivedColors(colors) {
  const { primary, secondary, accent, success, info, warning, danger } = colors;
  const pRgb = hexToRgb(primary);
  const sRgb = hexToRgb(secondary);
  const wRgb = hexToRgb(warning);
  const successRgb = hexToRgb(success);
  const dangerRgb = hexToRgb(danger);
  const infoRgb = hexToRgb(info);
  const derived = {};

  // Primary rgba variants (0.1 – 0.9)
  for (let i = 1; i <= 9; i++) {
    derived[`--rgba-primary-${i}`] =
      `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, ${(i * 0.1).toFixed(1)})`;
  }

  // Secondary rgba variants (0.1 – 0.9)
  for (let i = 1; i <= 9; i++) {
    derived[`--rgba-secondary-${i}`] =
      `rgba(${sRgb.r}, ${sRgb.g}, ${sRgb.b}, ${(i * 0.1).toFixed(1)})`;
  }

  // Warning rgba variants (0.1 – 0.9) — for tinted warning surfaces (banners,
  // alerts) that need a translucent wash of --warning rather than a solid
  // fill. e.g. UnpostedVoucherAlert uses --rgba-warning-1/2/3 for its
  // background/badge/border instead of a separately hand-picked amber.
  for (let i = 1; i <= 9; i++) {
    derived[`--rgba-warning-${i}`] =
      `rgba(${wRgb.r}, ${wRgb.g}, ${wRgb.b}, ${(i * 0.1).toFixed(1)})`;
  }

  // Success / danger / info rgba variants (0.1 – 0.9) — same shape as
  // primary/secondary/warning above, added to cover soft tint backgrounds
  // (e.g. ConfirmActionModal's success/warning/danger info boxes,
  // BudgetReport's info highlight, BudgetAllocationTable's success total row)
  // that previously hardcoded their own `rgb(227,241,232)`-style tints
  // instead of deriving them from the theme's actual semantic colors.
  for (let i = 1; i <= 9; i++) {
    derived[`--rgba-success-${i}`] =
      `rgba(${successRgb.r}, ${successRgb.g}, ${successRgb.b}, ${(i * 0.1).toFixed(1)})`;
  }
  for (let i = 1; i <= 9; i++) {
    derived[`--rgba-danger-${i}`] =
      `rgba(${dangerRgb.r}, ${dangerRgb.g}, ${dangerRgb.b}, ${(i * 0.1).toFixed(1)})`;
  }
  for (let i = 1; i <= 9; i++) {
    derived[`--rgba-info-${i}`] =
      `rgba(${infoRgb.r}, ${infoRgb.g}, ${infoRgb.b}, ${(i * 0.1).toFixed(1)})`;
  }

  // Hover / dark adjustments (match SCSS color.adjust $lightness offsets)
  derived['--primary-hover'] = adjustLightness(primary, -10);
  derived['--primary-dark'] = adjustLightness(primary, -30);
  derived['--secondary-hover'] = adjustLightness(secondary, -10);
  derived['--secondary-dark'] = adjustLightness(secondary, -10);
  derived['--success-hover'] = adjustLightness(success, -10);
  derived['--info-hover'] = adjustLightness(info, -10);
  derived['--warning-hover'] = adjustLightness(warning, -10);
  derived['--danger-hover'] = adjustLightness(danger, -10);

  // Readable text/icon color for elements with a solid --primary background
  // (buttons, badges) — recomputes automatically if primary changes again.
  derived['--on-primary'] = getReadableTextColor(primary);

  // Same guarantee for a solid --accent background. Needed because
  // `_table-basic.scss`'s `.thead-child th` (the expanded-row sub-table
  // header) pairs `background-color: var(--accent)` with what used to be a
  // hardcoded `$white` — fine while accent is dark, silently invisible the
  // moment accent becomes a light color, with nothing to catch it.
  derived['--on-accent'] = getReadableTextColor(accent);

  // And for a solid --danger background: `DataTable.jsx`'s close-filters
  // button sets `backgroundColor: var(--danger)` inline and used to hardcode
  // `#fff` beside it.
  //
  // NO visual change at present — --danger is currently mode-independent
  // (#D23F3A, 52.5% lightness) so this derives #ffffff in both modes, the
  // same 4.65:1 the hardcode gave. It is purely defensive: the PREVIOUS dark
  // --danger was #F3438F at 60.8% lightness, where white text managed only
  // 3.49:1 — i.e. the moment anyone reintroduces a light danger tone, the
  // hardcode silently degrades and this does not.
  derived['--on-danger'] = getReadableTextColor(danger);

  // Same idea for --secondary, so it can back a solid badge/chip. White is NOT
  // a safe assumption: secondary is a dark navy in the light theme (#053148,
  // 13.64:1 against white) but a mid grey in the dark one (#828690, only
  // 3.64:1). Contrast-derived per variant, so it follows the palette.
  derived['--on-secondary'] = getBestContrastTextColor(secondary);

  return derived;
}

// --------------- Theme Definitions ---------------

export const themeMap = {
  default: {
    label: 'Default',
    light: {
      // --- Odoo palette (see .claude/skills/odo-skill.md "Colour and Design Token Rules") ---
      '--primary': '#3276BF',
      '--secondary': '#6C757D',
      '--accent': '#20A8D8',
      '--success': '#4DBD74',
      '--info': '#63C2DE',
      '--warning': '#FFC107',
      '--danger': '#F86C6B',
      '--light': '#F0F3F5',
      '--nav-headbg': '#141414',
      '--sidebar-bg': '#141414',
      '--headerbg': 'transparent',
      '--sidebar-menu-text': '#ffffff',
      '--sidebar-menu-icon': '#ffffff',
      '--sidebar-info-text': '#393939',
      '--sidebar-dropdown-text': '#000',
      '--sidebar-search-icon': '#6e6e6e',
      '--sidebar-search-close': '#000',
      '--header-pulse-bg': '#fe8630',
      '--header-pulse-ring': '#d8b9c3',
      '--sidebar-menu-hover-bg': 'rgba(255, 255, 255, 0.15)',
      '--sidebar-menu-hover-text': '#ffffff',
      '--sidebar-popup-border': 'rgba(255, 255, 255, 0.25)',
      '--table-body-text': '#000000',
      '--table-highlight-bg': 'rgba(244, 244, 20, 0.4)',
      '--table-row-muted-bg': '#f8f9fa',
      '--card-bg': '#ffffff',
      '--body-bg': '#F9FAFB',
      // Legacy `.page-titles`/`.breadcrumb` markup is no longer rendered on
      // this branch (both PageTitle components now use OdooControlPanel, whose
      // active crumb reads --text-main), so this only feeds the dormant
      // _ui-breadcrumb.scss. Kept for parity with the oceanBlue variants and
      // valued to MATCH --text-main, so the two never disagree if that markup
      // is ever revived. Was #053148 (the old brand navy) before the redesign.
      '--breadcrumb-active-text': '#111827',
      '--focus-highlight': '#3276BF',

      // --- Odoo structural tokens (new concepts this app previously lacked;
      // added rather than repurposing --secondary/--light, which are brand
      // colors wired into unrelated UI) ---
      '--border-color': '#DEE2E6',
      '--text-main': '#212529',
      '--text-muted': '#73818F',
      '--btn-secondary-bg': '#E7E9ED',
      '--btn-secondary-text': '#111827',
      '--table-selected-bg': '#D1ECF1',
      '--badge-success-bg': '#4DBD74',
      '--badge-warning-bg': '#FFC107',
      '--badge-danger-bg': '#F86C6B',
      '--badge-info-bg': '#17A2B8',
      '--field-invalid-border': '#D44C59',
      '--focus-ring': '0 0 0 4px rgba(50, 118, 191, 0.5)',
      '--dropdown-shadow': '0 8px 16px rgba(0, 0, 0, 0.15)',
      // Level-2 group panel inside a navbar dropdown (OdooMenuDropdown.jsx).
      // Deliberately stronger than --body-bg (#F9FAFB), which was too faint on
      // the white menu, yet still lighter than the item hover
      // (--btn-secondary-bg) so a hovered row inside a group still shows.
      '--menu-group-bg': '#F0F2F5',

      // Deliberate design decision (not a contrast computation): status
      // badges/pills and icons on btn-warning/btn-success/btn-info/etc. use
      // WHITE text/icon color regardless of that background's own computed
      // contrast — e.g. `.odoo-badge`'s success/warning/danger/info variants,
      // FiscalYearSetup.jsx's action icons. Sourced from Uddogi's own "White"
      // swatch (#FFFFFF), same literal in both modes, so this is still ONE
      // global token to change rather than white/#fff/$white scattered across
      // components. See git history for --on-warning/--on-success/--on-info/
      // --on-badge-info — those were the WCAG-contrast-derived alternative
      // (dark text), rejected in favor of this fixed white by design.
      '--on-status': '#FFFFFF',

      // --- Tile tint swatches (Uddogi palette) — solid pastel backgrounds for
      // module/app grid tiles, not diluted via color-mix. Same literal in both
      // light and dark, matching the --badge-*-bg precedent above. ---
      '--tile-tint-purple': '#F3E8FF',
      '--tile-tint-orange': '#FFEDD5',
      '--tile-tint-green': '#DCFCE7',
      '--tile-tint-blue': '#DBEAFE',
      '--tile-tint-red': '#FEE2E2',

      // --- Tile icon foregrounds — paired with --tile-tint-* backgrounds for
      // dashboard KPI icon circles (HomePage.jsx, ProductTiles.jsx), replacing
      // hardcoded per-component color arrays. The Uddogi xlsx's tile-tint rows
      // only document the pastel BACKGROUND ("purple-100 — icon circle behind
      // Accounts"), not a paired foreground, so these reuse the xlsx's own
      // Semantic-group swatches of the same hue: Purple #6F42C1, Orange
      // #F8CB00 ("Custom orange — NOT Bootstrap default"), Cyan #17A2B8
      // (= --badge-info-bg), Success #4DBD74 (= --success), Danger #F86C6B
      // (= --danger). Same literal in both modes as the tints above.
      '--tile-icon-purple': '#6F42C1',
      '--tile-icon-orange': '#F8CB00',
      '--tile-icon-green': '#4DBD74',
      '--tile-icon-blue': '#17A2B8',
      '--tile-icon-red': '#F86C6B',

      // --- Tooltip surface — a fixed dark chrome regardless of theme mode
      // (the conventional tooltip treatment; matches Bootstrap's own default
      // of staying dark in both light/dark UIs). Values are Uddogi's own
      // "Dark" (#2F353A, "Darkest brand neutral") and "White" (#FFFFFF)
      // swatches, not invented.
      '--tooltip-bg': '#2F353A',
      '--tooltip-text': '#FFFFFF'
    },
    dark: {
      // --- Odoo dark palette (Uddogi brand swap) ---
      // Every semantic color is MODE-INDEPENDENT, per CLAUDE.md's "brand
      // colors apply mode-independently" convention — same literal hex as
      // the light variant above. (Prior to the Uddogi swap, only --primary
      // differed by mode; the previous dark values for --success/--info had
      // drifted into greys, both #828690, which made status semantics
      // unreadable in dark mode — that issue doesn't apply here since these
      // are now identical to light in both modes.)
      '--primary': '#3276BF',
      '--secondary': '#6C757D',
      '--accent': '#20A8D8',
      '--success': '#4DBD74',
      '--info': '#63C2DE',
      '--warning': '#FFC107',
      '--danger': '#F86C6B',
      '--light': '#F0F3F5',
      '--nav-headbg': '#141414',
      '--sidebar-bg': '#141414',
      '--headerbg': '#141414',
      '--sidebar-menu-text': '#ddd',
      '--sidebar-menu-icon': '#828690',
      '--sidebar-info-text': '#ddd',
      '--sidebar-dropdown-text': '#ddd',
      '--sidebar-search-icon': '#828690',
      '--sidebar-search-close': '#ddd',
      '--header-pulse-bg': '#430e18',
      '--header-pulse-ring': '#411d2b',
      '--sidebar-menu-hover-bg': 'rgba(255, 255, 255, 0.15)',
      '--sidebar-menu-hover-text': '#ffffff',
      '--sidebar-popup-border': 'rgba(255, 255, 255, 0.2)',
      '--table-body-text': '#ddd',
      '--table-highlight-bg': 'rgba(255, 193, 7, 0.25)',
      '--table-row-muted-bg': 'rgba(255, 255, 255, 0.05)',
      '--card-bg': '#262A36',
      '--body-bg': '#1B1D26',
      // See the light variant: mirrors --text-main, not a hardcoded #ffffff.
      '--breadcrumb-active-text': '#E4E4E4',
      '--focus-highlight': '#73A5DA',

      // --- Odoo structural tokens (dark variant) ---
      '--border-color': '#3C3E4B',
      '--text-main': '#E4E4E4',
      '--text-muted': 'rgba(228, 228, 228, 0.72)',
      '--btn-secondary-bg': '#343846',
      '--btn-secondary-text': '#E4E4E4',
      '--table-selected-bg': '#254651',
      '--badge-success-bg': '#4DBD74',
      '--badge-warning-bg': '#FFC107',
      '--badge-danger-bg': '#F86C6B',
      '--badge-info-bg': '#17A2B8',
      '--field-invalid-border': '#D44C59',
      '--focus-ring': '0 0 0 4px rgba(115, 165, 218, 0.5)',
      '--dropdown-shadow': '0 8px 16px rgba(0, 0, 0, 0.45)',
      // Same role as in light. The page tone reads clearly against the dark
      // menu (--card-bg), so it is reused as-is.
      '--menu-group-bg': '#1B1D26',

      // --on-status — same literal as light, see note there.
      '--on-status': '#FFFFFF',

      // --- Tile tint swatches (Uddogi palette) — same literal as light, see note there. ---
      '--tile-tint-purple': '#F3E8FF',
      '--tile-tint-orange': '#FFEDD5',
      '--tile-tint-green': '#DCFCE7',
      '--tile-tint-blue': '#DBEAFE',
      '--tile-tint-red': '#FEE2E2',

      // --- Tile icon foregrounds — same literal as light, see note there. ---
      '--tile-icon-purple': '#6F42C1',
      '--tile-icon-orange': '#F8CB00',
      '--tile-icon-green': '#4DBD74',
      '--tile-icon-blue': '#17A2B8',
      '--tile-icon-red': '#F86C6B',

      // --- Tooltip surface — same literal as light, see note there. ---
      '--tooltip-bg': '#2F353A',
      '--tooltip-text': '#FFFFFF'
    }
  },

  oceanBlue: {
    label: 'Ocean Blue',
    light: {
      '--primary': '#0077b6',
      '--secondary': '#023e8a',
      '--accent': '#2b2d42',
      '--success': '#2a9d8f',
      '--info': '#48cae4',
      '--warning': '#f4a261',
      '--danger': '#e63946',
      '--light': '#f1faee',
      '--nav-headbg': '#ffffff',
      '--sidebar-bg': '#ffffff',
      '--headerbg': 'transparent',
      '--sidebar-menu-text': '#6c757d',
      '--sidebar-menu-icon': '#90a4ae',
      '--sidebar-info-text': '#2b2d42',
      '--sidebar-dropdown-text': '#000',
      '--sidebar-search-icon': '#6c757d',
      '--sidebar-search-close': '#000',
      '--header-pulse-bg': '#48cae4',
      '--header-pulse-ring': '#ade8f4',
      '--sidebar-menu-hover-bg': 'rgba(0, 119, 182, 0.1)',
      '--sidebar-menu-hover-text': '#0077b6',
      '--sidebar-popup-border': 'rgba(0, 119, 182, 0.35)',
      '--table-body-text': '#000000',
      '--table-highlight-bg': 'rgba(244, 244, 20, 0.4)',
      '--table-row-muted-bg': '#f8f9fa',
      '--card-bg': '#ffffff',
      '--breadcrumb-active-text': '#023e8a',
      '--focus-highlight': '#0077b6'
    },
    dark: {
      '--primary': '#0096c7',
      '--secondary': '#023e8a',
      '--accent': '#caf0f8',
      '--success': '#2a9d8f',
      '--info': '#48cae4',
      '--warning': '#f4a261',
      '--danger': '#e63946',
      '--light': '#f1faee',
      '--nav-headbg': '#03071e',
      '--sidebar-bg': '#03071e',
      '--headerbg': '#03071e',
      '--sidebar-menu-text': '#caf0f8',
      '--sidebar-menu-icon': '#90e0ef',
      '--sidebar-info-text': '#caf0f8',
      '--sidebar-dropdown-text': '#caf0f8',
      '--sidebar-search-icon': '#90e0ef',
      '--sidebar-search-close': '#caf0f8',
      '--header-pulse-bg': '#023e8a',
      '--header-pulse-ring': '#0077b6',
      '--sidebar-menu-hover-bg': 'rgba(255, 255, 255, 0.15)',
      '--sidebar-menu-hover-text': '#ffffff',
      '--sidebar-popup-border': 'rgba(202, 240, 248, 0.3)',
      '--table-body-text': '#828690',
      '--table-highlight-bg': 'rgba(255, 193, 7, 0.25)',
      '--table-row-muted-bg': 'rgba(255, 255, 255, 0.05)',
      '--card-bg': '#03071e',
      '--breadcrumb-active-text': '#ffffff',
      '--focus-highlight': '#F3438F'
    }
  }
};

// --------------- Apply Theme ---------------

export function applyTheme(themeId, mode) {
  const theme = themeMap[themeId];
  if (!theme) {
    console.warn(
      `[themeMap] Unknown theme "${themeId}", falling back to default`
    );
    return applyTheme('default', mode);
  }

  const variant = theme[mode];
  if (!variant) {
    console.warn(
      `[themeMap] Unknown mode "${mode}" for theme "${themeId}", falling back to light`
    );
    return applyTheme(themeId, 'light');
  }

  const root = document.documentElement;

  // 1. Apply all explicit color variables from the theme variant
  for (const [prop, value] of Object.entries(variant)) {
    root.style.setProperty(prop, value);
  }

  // 2. Apply derived colors (rgba variants, hover/dark shades)
  const derived = generateDerivedColors({
    primary: variant['--primary'],
    secondary: variant['--secondary'],
    accent: variant['--accent'],
    success: variant['--success'],
    info: variant['--info'],
    warning: variant['--warning'],
    danger: variant['--danger']
  });
  for (const [prop, value] of Object.entries(derived)) {
    root.style.setProperty(prop, value);
  }

  // 3. Derive focus-highlight ring color from --focus-highlight
  const focusHighlight = variant['--focus-highlight'];
  if (focusHighlight) {
    const fRgb = hexToRgb(focusHighlight);
    root.style.setProperty(
      '--focus-highlight-ring',
      `rgba(${fRgb.r}, ${fRgb.g}, ${fRgb.b}, 0.25)`
    );
  }

  // 3b. Readable text tone for a translucent --warning wash (banners/alerts
  // over --rgba-warning-N, e.g. UnpostedVoucherAlert). A solid-background
  // rule like getReadableTextColor doesn't apply here — the surface is
  // translucent over the page's own --body-bg — so darken on light (text
  // reads on a near-white wash) and lighten on dark (text reads on a
  // near-black wash), both derived from the theme's own --warning.
  const warningColor = variant['--warning'];
  if (warningColor) {
    const warningTintText =
      mode === 'dark'
        ? adjustLightness(warningColor, 20)
        : adjustLightness(warningColor, -25);
    root.style.setProperty('--warning-tint-text', warningTintText);

    // 3c. Readable contrast counterpart for anything using --warning-tint-text
    // as a SOLID background (e.g. UnpostedVoucherAlert's count badge). Unlike
    // --on-primary/--on-danger, --warning-tint-text isn't a fixed brand color
    // — it flips from dark (light mode) to light gold (dark mode) — so a
    // hardcoded white would read fine in light mode and go unreadable in dark
    // mode. Computed the same way as getReadableTextColor, just against this
    // derived value instead of a theme-declared one.
    root.style.setProperty(
      '--warning-tint-text-on',
      getReadableTextColor(warningTintText)
    );
  }

  // 4. Set the theme-version attribute (triggers SCSS dark structural rules)
  document.body.setAttribute('data-theme-version', mode);
}
