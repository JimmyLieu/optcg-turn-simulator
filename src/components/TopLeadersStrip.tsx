import { useState, type CSSProperties } from 'react'
import { metaSnapshot, type MetaLeaderEntry } from '../data/metaLeaders'
import { apiCardColorToDeckColors } from '../lib/apiCardColor'
import type { DeckColor } from '../lib/deckColors'
import { getCardBySetId } from '../lib/optcgApi'
import { proxiedOptcgImageUrl } from '../lib/optcgImageProxy'

/** Bright swatches for the avatar ring (readable on the dark theme). */
const RING: Record<DeckColor, string> = {
  red: '#e5484d',
  green: '#3fb950',
  blue: '#4493f8',
  purple: '#a371f7',
  black: '#8b8580',
  yellow: '#e3b341',
}

/** Color initials, as on most OPTCG sites (U = blue, B = black). */
const INITIAL: Record<DeckColor, string> = {
  red: 'R',
  green: 'G',
  blue: 'U',
  purple: 'P',
  black: 'B',
  yellow: 'Y',
}

const COLLAPSED_COUNT = 10

function formatAsOf(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function LeaderPill({
  entry,
  rank,
  added,
  disabled,
  onPick,
}: {
  entry: MetaLeaderEntry
  rank: number
  added: boolean
  disabled: boolean
  onPick?: (entry: MetaLeaderEntry) => void
}) {
  const topShare = metaSnapshot.leaders[0]?.metaSharePct || 1
  const row = getCardBySetId(entry.leaderCardId)
  const colors = apiCardColorToDeckColors(row?.card_color ?? '')
  const a = RING[colors.primary]
  const b = colors.secondary ? RING[colors.secondary] : a
  const art = proxiedOptcgImageUrl(row?.card_image)
  const style = {
    '--ring': `conic-gradient(${a} 0 50%, ${b} 50% 100%)`,
    '--art': art ? `url("${art}")` : 'none',
  } as CSSProperties

  const initials = INITIAL[colors.primary] + (colors.secondary ? INITIAL[colors.secondary] : '')
  const label = `${entry.name} (${entry.leaderCardId}) — ${entry.metaSharePct.toFixed(1)}% of ${metaSnapshot.totalDecks} decks${
    added ? ' (already in your guide)' : ''
  }`

  return (
    <button
      type="button"
      className={`top-leaders__pill${added ? ' is-added' : ''}`}
      style={style}
      disabled={disabled || added || !onPick}
      title={label}
      aria-label={label}
      onClick={() => onPick?.(entry)}
    >
      <span className="top-leaders__rank">{rank}</span>
      <span className="top-leaders__avatar" aria-hidden="true" />
      <span className="top-leaders__colors">{initials}</span>
      <span className="top-leaders__name">{entry.name}</span>
      <span className="top-leaders__bar" aria-hidden="true">
        <i style={{ width: `${Math.min(100, (entry.metaSharePct / topShare) * 100)}%` }} />
      </span>
      <span className="top-leaders__share">{Math.round(entry.metaSharePct)}%</span>
      {added ? (
        <span className="top-leaders__check" aria-hidden="true">
          ✓
        </span>
      ) : null}
    </button>
  )
}

type Props = {
  /** Called when a leader is clicked; omit for a read-only strip. */
  onPick?: (entry: MetaLeaderEntry) => void
  /** Leader IDs already used (shown as added and not clickable). */
  addedIds?: string[]
  /** Disable picking (e.g. until the user chooses their own leader). */
  disabled?: boolean
  hint?: string
}

export function TopLeadersStrip({ onPick, addedIds = [], disabled = false, hint }: Props) {
  const [expanded, setExpanded] = useState(false)
  const added = new Set(addedIds.map((id) => id.toUpperCase()))
  const leaders = expanded ? metaSnapshot.leaders : metaSnapshot.leaders.slice(0, COLLAPSED_COUNT)
  const hidden = metaSnapshot.leaders.length - COLLAPSED_COUNT

  return (
    <section className="top-leaders" aria-label="Top leaders">
      <header className="top-leaders__head">
        <h2 className="top-leaders__title">Top leaders</h2>
        <p className="top-leaders__meta">
          {metaSnapshot.format} · {metaSnapshot.totalDecks} decks · as of {formatAsOf(metaSnapshot.asOf)} ·{' '}
          <a href={metaSnapshot.sourceUrl} target="_blank" rel="noreferrer">
            gumgum.gg
          </a>
        </p>
      </header>
      {hint ? <p className="top-leaders__hint">{hint}</p> : null}
      <div className={`top-leaders__row${expanded ? ' is-expanded' : ''}`}>
        {leaders.map((entry, i) => (
          <LeaderPill
            key={entry.leaderCardId}
            entry={entry}
            rank={i + 1}
            added={added.has(entry.leaderCardId.toUpperCase())}
            disabled={disabled}
            onPick={onPick}
          />
        ))}
        {hidden > 0 ? (
          <button
            type="button"
            className="top-leaders__more"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
          >
            {expanded ? 'Show less' : `+${hidden} more`}
          </button>
        ) : null}
      </div>
    </section>
  )
}
