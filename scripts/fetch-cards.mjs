/**
 * Fetches English card data from punk-records (https://github.com/buhbbl/punk-records,
 * a JSON dataset scraped from the official card list) and writes src/data/cards.json.
 * Run with: npm run fetch-cards
 *
 * Output rows keep the original optcgapi.com field names so the app code is unchanged.
 */
import { writeFileSync } from 'node:fs'

const SOURCE =
  'https://raw.githubusercontent.com/buhbbl/punk-records/main/english/index/cards_by_id.json'
const OUT = 'src/data/cards.json'

/** Alternate/reprint art IDs look like OP01-001_p1 or EB01-006_r1; keep base cards only. */
const VARIANT = /_[pr]\d+$/

/** OP18-001 → OP-18, P-011 → P */
function setIdOf(cardId) {
  const prefix = cardId.split('-')[0]
  const m = prefix.match(/^([A-Z]+)(\d+)$/)
  return m ? `${m[1]}-${m[2]}` : prefix
}

const str = (v) => (v === null || v === undefined ? null : String(v))

console.log(`Fetching ${SOURCE} ...`)
const res = await fetch(SOURCE)
if (!res.ok) throw new Error(`punk-records returned HTTP ${res.status}`)
const byId = await res.json()

const cards = []
for (const [id, c] of Object.entries(byId)) {
  if (VARIANT.test(id) || !c.name || !c.img_url) continue
  const isLeader = c.category === 'Leader'
  cards.push({
    card_set_id: id,
    card_name: c.name,
    card_image: c.img_url,
    set_id: setIdOf(id),
    card_type: c.category ?? null,
    // "Red / Blue" — the separator apiCardColorToDeckColors splits on.
    card_color: Array.isArray(c.colors) && c.colors.length ? c.colors.join(' / ') : null,
    // punk-records stores a leader's life in `cost`; leaders have no play cost.
    // A printed 0 comes through as null, so restore it for costs and character power.
    card_cost: isLeader ? null : str(c.cost ?? 0),
    card_power: c.category === 'Character' ? str(c.power ?? 0) : str(c.power),
  })
}

cards.sort((a, b) => a.card_set_id.localeCompare(b.card_set_id))
writeFileSync(OUT, JSON.stringify(cards))
console.log(`Wrote ${cards.length} cards to ${OUT}`)
