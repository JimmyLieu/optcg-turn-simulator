/**
 * Site themes. Each theme is a CSS skin keyed by `data-theme` on <html> (see themes.css);
 * layout and features are identical across themes.
 */
export type ThemeId = 'stone' | 'arcade' | 'manga' | 'glass'

/** How the Top leaders strip renders (CSS keyed by `data-strip` on <html>). */
export type StripStyle = 'pills' | 'tiles' | 'list'

export type ThemeDef = {
  id: ThemeId
  label: string
  tagline: string
  /** Preview swatches for the picker: background, surface, accent, highlight. */
  swatches: [string, string, string, string]
  /** Google Fonts stylesheet for this theme, loaded only when the theme is active. */
  fontsHref?: string
  strip: StripStyle
}

export const THEMES: ThemeDef[] = [
  {
    id: 'stone',
    label: 'Stone',
    tagline: 'Minimal dark, monospace',
    swatches: ['#0c0a09', '#292524', '#e5484d', '#e7e5e4'],
    strip: 'pills',
  },
  {
    id: 'arcade',
    label: 'Arcade',
    tagline: 'CRT scanlines, pixel type, character select',
    swatches: ['#05010d', '#1c1238', '#ff2a6d', '#ffe14d'],
    fontsHref: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap',
    strip: 'tiles',
  },
  {
    id: 'manga',
    label: 'Manga panel',
    tagline: 'Inked panels, halftone paper, bounty posters',
    swatches: ['#f2ecdf', '#fffdf7', '#d7261e', '#111111'],
    fontsHref:
      'https://fonts.googleapis.com/css2?family=Bangers&family=Kalam:wght@400;700&display=swap',
    strip: 'tiles',
  },
  {
    id: 'glass',
    label: 'iPhone / Mac',
    tagline: 'Frosted glass over leader art, rounded, system font',
    swatches: ['#1b1b22', '#3a3a44', '#0a84ff', '#ffffff'],
    strip: 'list',
  },
]

export const DEFAULT_THEME: ThemeId = 'stone'
const STORAGE_KEY = 'ps-theme'

export function getTheme(id: string | null | undefined): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === DEFAULT_THEME)!
}

export function readStoredTheme(): ThemeId {
  try {
    return getTheme(window.localStorage.getItem(STORAGE_KEY)).id
  } catch {
    return DEFAULT_THEME
  }
}

export function storeTheme(id: ThemeId): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, id)
  } catch {
    /* private mode etc. — theme just won't persist */
  }
}

/** Applies a theme to <html>: data attributes, and its font stylesheet (once). */
export function applyTheme(id: ThemeId): void {
  const theme = getTheme(id)
  const root = document.documentElement
  root.dataset.theme = theme.id
  root.dataset.strip = theme.strip
  if (theme.fontsHref && !document.querySelector(`link[data-theme-fonts="${theme.id}"]`)) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = theme.fontsHref
    link.dataset.themeFonts = theme.id
    document.head.appendChild(link)
  }
}
