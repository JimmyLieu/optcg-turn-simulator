import { createRoot } from 'react-dom/client'
import { TurnCurveBoard } from '../components/TurnCurveBoard'
import type { MatchupCurve } from '../types/curve'
import { downloadBoardImage, pixelRatioFor, type ExportFormat } from './exportMatchupPng'

export type CurveExportOptions = {
  compact: boolean
  /** Inclusive turn-number range to export. */
  fromTurn: number
  toTurn: number
  /** Turns per image; 0 = everything in one image. */
  turnsPerImage: number
  format: ExportFormat
}

export type CurveExportPart = { fromTurn: number; toTurn: number; data: MatchupCurve }

/** Splits the selected turn range into the images that will be downloaded. */
export function planCurveExport(data: MatchupCurve, opts: CurveExportOptions): CurveExportPart[] {
  const rows = data.turns.filter((r) => r.turn >= opts.fromTurn && r.turn <= opts.toTurn)
  if (rows.length === 0) return []
  const size = opts.turnsPerImage > 0 ? opts.turnsPerImage : rows.length
  const parts: CurveExportPart[] = []
  for (let i = 0; i < rows.length; i += size) {
    const slice = rows.slice(i, i + size)
    parts.push({
      fromTurn: slice[0]!.turn,
      toTurn: slice[slice.length - 1]!.turn,
      data: { ...data, turns: slice },
    })
  }
  return parts
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

/** Waits until the board has rendered and card lookups have resolved (no skeletons). */
async function waitForBoard(host: HTMLElement, timeoutMs = 8000): Promise<HTMLElement> {
  const start = performance.now()
  for (;;) {
    await nextFrame()
    const board = host.querySelector<HTMLElement>('.log-board')
    if (board && !host.querySelector('.log-card__art--skeleton')) return board
    if (performance.now() - start > timeoutMs) {
      if (board) return board
      throw new Error('Export board did not render')
    }
  }
}

/**
 * Renders each part offscreen (same width as the on-page preview) and downloads it.
 * The visible preview is never changed.
 */
export async function exportCurveImages(
  data: MatchupCurve,
  opts: CurveExportOptions,
  context: { widthPx: number; footerElement: HTMLElement | null; filenameBase: string },
): Promise<number> {
  const parts = planCurveExport(data, opts)
  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  Object.assign(host.style, {
    position: 'fixed',
    left: '-100000px',
    top: '0',
    width: `${Math.round(context.widthPx)}px`,
    pointerEvents: 'none',
  })
  document.body.appendChild(host)
  const root = createRoot(host)

  const isSubset =
    opts.fromTurn > (data.turns[0]?.turn ?? 1) || opts.toTurn < (data.turns.at(-1)?.turn ?? 0)
  const labelFor = (part: CurveExportPart, i: number): string | undefined => {
    const range =
      part.fromTurn === part.toTurn ? `Turn ${part.fromTurn}` : `Turns ${part.fromTurn}–${part.toTurn}`
    if (parts.length > 1) return `${range} · ${i + 1}/${parts.length}`
    return isSubset ? range : undefined
  }
  const renderPart = async (i: number) => {
    const part = parts[i]!
    root.render(
      <div className="preview-export-wrap">
        <TurnCurveBoard data={part.data} compact={opts.compact} forExport partLabel={labelFor(part, i)} />
      </div>,
    )
    return waitForBoard(host)
  }

  try {
    // Measure every part first so all images share one resolution (and width).
    const footerHeight = context.footerElement?.scrollHeight ?? 0
    let pixelRatio = Infinity
    for (let i = 0; i < parts.length; i++) {
      const board = await renderPart(i)
      pixelRatio = Math.min(pixelRatio, pixelRatioFor(board.scrollWidth, board.scrollHeight + footerHeight))
    }

    for (const [i, part] of parts.entries()) {
      const partLabel = labelFor(part, i)
      const board = await renderPart(i)
      const suffix = partLabel ? `-turns-${part.fromTurn}-${part.toTurn}` : ''
      await downloadBoardImage(board, `${context.filenameBase}${suffix}`, {
        footerElement: context.footerElement,
        format: opts.format,
        pixelRatio,
      })
      // Browsers drop rapid back-to-back downloads; space them out.
      if (i < parts.length - 1) await sleep(500)
    }
  } finally {
    root.unmount()
    host.remove()
  }
  return parts.length
}
