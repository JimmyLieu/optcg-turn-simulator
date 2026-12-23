/**
 * Snapshot of the current top-5 leaders by tournament meta share.
 * Manually refreshed — re-check the source and update this file (no live fetch).
 */
export type MetaLeaderEntry = {
  leaderCardId: string
  name: string
  metaSharePct: number
}

export const metaSnapshot = {
  asOf: '2026-09-28',
  format: 'OP17',
  source: "gumgum.gg (Current Meta Decklists, 2 Weeks / Flagship+, 556 decks)",
  leaders: [
    { leaderCardId: 'OP14-020', name: 'Dracule Mihawk', metaSharePct: 24 },
    { leaderCardId: 'OP05-001', name: 'Sabo', metaSharePct: 21 },
    { leaderCardId: 'OP09-062', name: 'Nico Robin', metaSharePct: 12 },
    { leaderCardId: 'OP15-058', name: 'Enel', metaSharePct: 7 },
    { leaderCardId: 'OP17-039', name: 'Rocks.D.Xebec', metaSharePct: 6 },
  ] as MetaLeaderEntry[],
}
