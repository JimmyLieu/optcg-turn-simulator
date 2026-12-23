import { toCanvas } from 'html-to-image'

/** Page background of the active theme (--bg-deep), so exports match what's on screen. */
function exportBackground(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--bg-deep').trim()
  return v || '#0c0a09'
}

/** Preferred export sharpness (2× device pixels). */
const MAX_PIXEL_RATIO = 2

/**
 * Upper bound on total canvas pixels. iOS Safari refuses canvases above ~16.7M px,
 * so long boards are exported at a lower pixel ratio instead of failing.
 */
const MAX_CANVAS_PIXELS = 16_000_000

const JPEG_QUALITY = 0.9

export type ExportFormat = 'jpg' | 'png'

/** Resolves once every <img> under root has loaded or failed (or after timeoutMs). */
export function waitForImages(root: HTMLElement, timeoutMs = 20_000): Promise<void> {
  const imgs = root.querySelectorAll('img')
  const pending = [...imgs].map(
    (img) =>
      new Promise<void>((resolve) => {
        if (img.complete && img.naturalHeight > 0) {
          resolve()
          return
        }
        const done = () => resolve()
        img.addEventListener('load', done, { once: true })
        img.addEventListener('error', done, { once: true })
      }),
  )
  const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs))
  return Promise.race([Promise.all(pending).then(() => undefined), timeout])
}

export function safeFilename(raw: string): string {
  const s = raw
    .replace(/[^\w\s.-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
  return s.length > 0 ? s : 'matchup-curve'
}

export function pixelRatioFor(cssWidth: number, cssHeight: number): number {
  const area = Math.max(1, cssWidth * cssHeight)
  const fit = Math.sqrt(MAX_CANVAS_PIXELS / area)
  return Math.max(0.5, Math.min(MAX_PIXEL_RATIO, Math.floor(fit * 4) / 4))
}

/** Renders the element (plus optional footer underneath) into one canvas. */
async function renderToCanvas(
  element: HTMLElement,
  footerElement: HTMLElement | null | undefined,
  pixelRatio?: number,
): Promise<HTMLCanvasElement> {
  await waitForImages(element)
  if (footerElement) await waitForImages(footerElement)

  const width = Math.max(element.scrollWidth, footerElement?.scrollWidth ?? 0)
  const height = element.scrollHeight + (footerElement?.scrollHeight ?? 0)
  const opts = {
    pixelRatio: pixelRatio ?? pixelRatioFor(width, height),
    // Card images are same-origin (see optcgImageProxy), so cached copies don't taint the canvas.
    cacheBust: false,
    backgroundColor: exportBackground(),
  }

  const board = await toCanvas(element, opts)
  if (!footerElement) return board

  const foot = await toCanvas(footerElement, opts)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(board.width, foot.width)
  canvas.height = board.height + foot.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return board
  ctx.fillStyle = exportBackground()
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(board, 0, 0)
  ctx.drawImage(foot, 0, board.height)
  return canvas
}

function canvasToBlob(canvas: HTMLCanvasElement, format: ExportFormat): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the image'))),
      format === 'jpg' ? 'image/jpeg' : 'image/png',
      format === 'jpg' ? JPEG_QUALITY : undefined,
    )
  })
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.download = filename
  a.href = url
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export type DownloadBoardImageOptions = {
  /** Site footer (below the board); composited under the board in the image. */
  footerElement?: HTMLElement | null
  format?: ExportFormat
  /** Force a resolution (e.g. so every part of a split export matches); defaults to auto. */
  pixelRatio?: number
}

/** Captures an on-page element (plus footer) and downloads it as one image. */
export async function downloadBoardImage(
  element: HTMLElement,
  filenameBase: string,
  options?: DownloadBoardImageOptions,
): Promise<void> {
  const format = options?.format ?? 'jpg'
  const canvas = await renderToCanvas(element, options?.footerElement, options?.pixelRatio)
  const blob = await canvasToBlob(canvas, format)
  triggerDownload(blob, `${safeFilename(filenameBase)}.${format}`)
}
