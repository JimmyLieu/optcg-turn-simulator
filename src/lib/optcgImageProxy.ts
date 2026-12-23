/**
 * Rewrites card image URLs to same-origin paths so images are not
 * cross-origin (needed for canvas / html-to-image without tainting).
 * Neither image host sends CORS headers.
 *
 * Dev: Vite proxies these paths (vite.config.ts).
 * Prod: Vercel rewrites the same paths (vercel.json).
 *   /optcg-media/*    → optcgapi.com/media/*                 (older saved image URLs)
 *   /optcg-official/* → en.onepiece-cardgame.com/images/*    (current card data)
 */
const OPTCG_MEDIA = /^https?:\/\/optcgapi\.com\/media\/(.+)$/i
const OFFICIAL_IMAGES = /^https?:\/\/en\.onepiece-cardgame\.com\/images\/(.+)$/i

export function proxiedOptcgImageUrl(url: string | undefined): string | undefined {
  if (!url) return url
  const media = url.match(OPTCG_MEDIA)
  if (media) return `/optcg-media/${media[1]}`
  const official = url.match(OFFICIAL_IMAGES)
  if (official) return `/optcg-official/${official[1]}`
  return url
}
