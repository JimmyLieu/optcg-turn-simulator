import { useCallback, useEffect, useRef, useState } from 'react'
import type { OptcgCardRow } from '../lib/optcgApi'
import { fetchCardBySetId, searchCardsByName } from '../lib/optcgApi'
import { CardPreviewFromId, CardSearchResultButton } from './CardPreview'

const DEBOUNCE_MS = 320

type Props = {
  cardId: string
  onCardIdChange: (id: string) => void
  /** Unique id for labels / a11y (e.g. `turn-0-first-card-1`) */
  fieldId: string
  /** Fallback name when the catalog has no row (replay logs). */
  titleHint?: string
}

export function CardPickField({ cardId, onCardIdChange, fieldId, titleHint }: Props) {
  const [nameQuery, setNameQuery] = useState(titleHint ?? '')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState<OptcgCardRow[]>([])
  const [searching, setSearching] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  /** Name of the card last picked/resolved, so its own follow-up search doesn't reopen the list. */
  const pickedNameRef = useRef('')
  const [lookupError, setLookupError] = useState<string | null>(null)

  const searchWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(nameQuery.trim()), DEBOUNCE_MS)
    return () => window.clearTimeout(t)
  }, [nameQuery])

  /** Resolve display name from id when id is pasted or updated (debounced — avoids fetch per keystroke). */
  useEffect(() => {
    const raw = cardId.trim()
    if (!raw) {
      setNameQuery('')
      return
    }
    let cancelled = false
    const t = window.setTimeout(() => {
      fetchCardBySetId(raw.toUpperCase()).then((row) => {
        if (cancelled) return
        if (row) {
          pickedNameRef.current = row.card_name
          setNameQuery(row.card_name)
        }
        else if (titleHint) setNameQuery(titleHint)
      })
    }, 450)
    return () => {
      cancelled = true
      window.clearTimeout(t)
    }
  }, [cardId, titleHint])

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([])
      setSearching(false)
      return
    }
    let cancelled = false
    setSearching(true)
    searchCardsByName(debouncedQuery, 28).then((rows) => {
      if (cancelled) return
      setResults(rows)
      setSearching(false)
      // Only pop the list open for the field being typed in (not when a name is set programmatically).
      setListOpen(
        rows.length > 0 &&
        !!searchWrapRef.current?.contains(document.activeElement) &&
        // Don't reopen for the search triggered by picking a result (query = picked name).
        debouncedQuery.toLowerCase() !== pickedNameRef.current.toLowerCase(),
      )
    })
    return () => {
      cancelled = true
    }
  }, [debouncedQuery])

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!searchWrapRef.current?.contains(e.target as Node)) setListOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const applyRow = useCallback(
    (row: OptcgCardRow) => {
      setLookupError(null)
      onCardIdChange(row.card_set_id)
      pickedNameRef.current = row.card_name
      setNameQuery(row.card_name)
      setListOpen(false)
    },
    [onCardIdChange],
  )

  const onIdBlur = () => {
    const raw = cardId.trim()
    setLookupError(null)
    if (!raw) {
      onCardIdChange('')
      setNameQuery('')
      return
    }
    const normalized = raw.toUpperCase()
    fetchCardBySetId(normalized).then((row) => {
      if (row) applyRow(row)
      else {
        setLookupError('Card not found')
        onCardIdChange(normalized)
      }
    })
  }

  const searchInputId = `${fieldId}-search`
  const idInputId = `${fieldId}-id`

  const hasCard = cardId.trim().length > 0

  return (
    <div className={`mu-editor__card-pick${hasCard ? ' mu-editor__card-pick--has-card' : ''}`}>
      {hasCard ? (
        <CardPreviewFromId cardId={cardId} titleHint={titleHint} size="sm" />
      ) : null}
      <div className="mu-editor__card-pick-fields">
      <div className="mu-editor__card-pick-search" ref={searchWrapRef}>
        <label className="mu-editor__label mu-editor__label--compact" htmlFor={searchInputId}>
          Search by name
        </label>
        <input
          id={searchInputId}
          className="mu-editor__input"
          type="search"
          autoComplete="off"
          value={nameQuery}
          onChange={(e) => {
            setNameQuery(e.target.value)
            if (e.target.value.trim().length >= 2) setListOpen(true)
          }}
          onFocus={() => {
            if (results.length > 0) setListOpen(true)
          }}
          placeholder="Card name…"
          spellCheck={false}
        />
        {searching ? (
          <p className="mu-editor__card-pick-meta">Searching…</p>
        ) : null}
        {listOpen && results.length > 0 ? (
          <ul className="mu-editor__leader-results mu-editor__leader-results--compact" role="listbox">
            {results.map((row) => (
              <li key={row.card_set_id} role="presentation">
                <CardSearchResultButton row={row} onSelect={() => applyRow(row)} compact />
              </li>
            ))}
          </ul>
        ) : null}
        {listOpen && !searching && debouncedQuery.length >= 2 && results.length === 0 ? (
          <p className="mu-editor__card-pick-meta">No matches — try card ID below.</p>
        ) : null}
      </div>

      <label className="mu-editor__label mu-editor__label--compact" htmlFor={idInputId}>
        Or card ID
      </label>
      <input
        id={idInputId}
        className="mu-editor__input mu-editor__input--mono"
        type="text"
        value={cardId}
        onChange={(e) => onCardIdChange(e.target.value)}
        onBlur={onIdBlur}
        placeholder="OP01-001"
        spellCheck={false}
      />

      {lookupError ? <p className="mu-editor__card-pick-error">{lookupError}</p> : null}
      </div>
    </div>
  )
}
