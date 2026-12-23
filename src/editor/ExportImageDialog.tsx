import { useId, useState } from 'react'
import type { ExportFormat } from '../lib/exportMatchupPng'
import type { CurveExportOptions } from '../lib/exportCurveImages'

/** Render only while open — each opening starts with fresh settings for the current curve. */
type Props = {
  onClose: () => void
  /** Turn numbers available in the curve; omit for boards without turns (MU guide). */
  turnNumbers?: number[]
  onExport: (opts: CurveExportOptions) => Promise<void>
}

const SPLIT_CHOICES = [0, 5, 8, 10] as const

function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string; hint?: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="export-dialog__field">
      <span className="mu-editor__label">{label}</span>
      <div className="export-dialog__seg" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={o.value === value}
            className={`export-dialog__seg-btn${o.value === value ? ' is-active' : ''}`}
            onClick={() => onChange(o.value)}
          >
            {o.label}
            {o.hint ? <small>{o.hint}</small> : null}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ExportImageDialog({ onClose, turnNumbers, onExport }: Props) {
  const ids = useId()
  const hasTurns = !!turnNumbers && turnNumbers.length > 0
  const first = turnNumbers?.[0] ?? 1
  const last = turnNumbers?.at(-1) ?? 1

  const [compact, setCompact] = useState(true)
  const [format, setFormat] = useState<ExportFormat>('jpg')
  const [fromTurn, setFromTurn] = useState(first)
  const [toTurn, setToTurn] = useState(last)
  const [turnsPerImage, setTurnsPerImage] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selected = hasTurns ? turnNumbers.filter((t) => t >= fromTurn && t <= toTurn).length : 0
  const imageCount =
    !hasTurns || selected === 0 ? 1 : turnsPerImage > 0 ? Math.ceil(selected / turnsPerImage) : 1

  const run = async () => {
    setBusy(true)
    setError(null)
    try {
      await onExport({ compact, format, fromTurn, toTurn, turnsPerImage })
      onClose()
    } catch (e) {
      console.error(e)
      setError('Could not create the image. Wait for card art to finish loading, then try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mu-import" role="dialog" aria-modal="true" aria-labelledby={`${ids}-title`}>
      <div className="mu-import__backdrop" onClick={busy ? undefined : onClose} />
      <div className="mu-import__panel export-dialog">
        <h2 id={`${ids}-title`} className="mu-import__title">
          Download image
        </h2>

        {hasTurns ? (
          <>
            <Segmented
              label="Layout"
              value={compact ? 'compact' : 'full'}
              onChange={(v) => setCompact(v === 'compact')}
              options={[
                { value: 'compact', label: 'Compact', hint: 'no hands, tighter' },
                { value: 'full', label: 'Full', hint: 'same as preview' },
              ]}
            />

            <div className="export-dialog__field">
              <span className="mu-editor__label">Turns</span>
              <div className="export-dialog__range">
                <select
                  className="mu-editor__select"
                  aria-label="From turn"
                  value={fromTurn}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setFromTurn(v)
                    if (v > toTurn) setToTurn(v)
                  }}
                >
                  {turnNumbers.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <span>to</span>
                <select
                  className="mu-editor__select"
                  aria-label="To turn"
                  value={toTurn}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setToTurn(v)
                    if (v < fromTurn) setFromTurn(v)
                  }}
                >
                  {turnNumbers.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {fromTurn !== first || toTurn !== last ? (
                  <button
                    type="button"
                    className="mu-editor__btn"
                    onClick={() => {
                      setFromTurn(first)
                      setToTurn(last)
                    }}
                  >
                    All
                  </button>
                ) : null}
              </div>
            </div>

            <Segmented
              label="Split into images"
              value={turnsPerImage}
              onChange={setTurnsPerImage}
              options={SPLIT_CHOICES.map((n) => ({
                value: n,
                label: n === 0 ? 'One image' : `Every ${n} turns`,
              }))}
            />
          </>
        ) : null}

        <Segmented
          label="Format"
          value={format}
          onChange={setFormat}
          options={[
            { value: 'jpg', label: 'JPG', hint: 'smaller file' },
            { value: 'png', label: 'PNG', hint: 'sharpest' },
          ]}
        />

        {error ? <p className="mu-import__error">{error}</p> : null}

        <div className="mu-import__actions">
          <button
            type="button"
            className="mu-editor__btn mu-editor__btn--primary"
            disabled={busy || (hasTurns && selected === 0)}
            onClick={() => void run()}
          >
            {busy
              ? 'Creating…'
              : imageCount > 1
                ? `Download ${imageCount} images`
                : 'Download image'}
          </button>
          <button type="button" className="mu-editor__btn" disabled={busy} onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
