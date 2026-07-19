import { ACTIVE_THEME, themeMap, getReadableTextColor } from '../../context/themeMap';

// PDF/Excel exports render on white paper regardless of the app's light/dark
// mode, so they always source from the active theme's light variant.
const activeColors = themeMap[ACTIVE_THEME].light;

export const REPORT_PRIMARY_BG = activeColors['--primary'];
export const REPORT_PRIMARY_TEXT = getReadableTextColor(REPORT_PRIMARY_BG);

export const REPORT_SECONDARY_BG = activeColors['--secondary'];
export const REPORT_SECONDARY_TEXT = getReadableTextColor(REPORT_SECONDARY_BG);
