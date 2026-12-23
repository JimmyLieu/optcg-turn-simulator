import { useEffect, useRef, useState } from 'react'
import { applyTheme, getTheme, readStoredTheme, storeTheme, THEMES, type ThemeId } from './themes'

/** Toolbar button + menu for switching site themes (applies instantly, remembered per browser). */
export function ThemePicker() {
  const [themeId, setThemeId] = useState<ThemeId>(readStoredTheme)
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const current = getTheme(themeId)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const choose = (id: ThemeId) => {
    setThemeId(id)
    applyTheme(id)
    storeTheme(id)
  }

  return (
    <div className="theme-picker" ref={wrapRef}>
      <button
        type="button"
        className="app-toolbar__reset theme-picker__btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="theme-picker__dots" aria-hidden="true">
          {current.swatches.slice(1, 4).map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </span>
        Theme
      </button>
      {open ? (
        <div className="theme-picker__menu" role="menu" aria-label="Site theme">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="menuitemradio"
              aria-checked={t.id === themeId}
              className={`theme-picker__item${t.id === themeId ? ' is-active' : ''}`}
              onClick={() => choose(t.id)}
            >
              <span
                className="theme-picker__preview"
                aria-hidden="true"
                style={{ background: t.swatches[0], borderColor: t.swatches[1] }}
              >
                <i style={{ background: t.swatches[1] }} />
                <i style={{ background: t.swatches[2] }} />
                <i style={{ background: t.swatches[3] }} />
              </span>
              <span className="theme-picker__text">
                <strong>{t.label}</strong>
                <small>{t.tagline}</small>
              </span>
              {t.id === themeId ? <span className="theme-picker__check">✓</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
