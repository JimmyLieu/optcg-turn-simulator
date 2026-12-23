/**
 * Snapshot of tournament leader meta share — all leaders, highest share first.
 * Manually refreshed from the source below (no live fetch); credit the source wherever it is shown.
 */
export type MetaLeaderEntry = {
  leaderCardId: string
  name: string
  /** Winning/top-cut decks counted for this leader in the snapshot window. */
  decks: number
  metaSharePct: number
}

/** How many leaders "Load this week's meta" seeds into a guide. */
export const META_TOP_N = 5

export const metaSnapshot = {
  asOf: '2026-12-23',
  format: 'OP18',
  source: 'gumgum.gg (Current Meta, 2 Weeks / Flagship+, 180 decks)',
  sourceUrl: 'https://gumgum.gg/',
  totalDecks: 180,
  leaders: [
    { leaderCardId: 'OP18-021', name: 'Franky', decks: 36, metaSharePct: 20.0 },
    { leaderCardId: 'OP09-042', name: 'Buggy', decks: 33, metaSharePct: 18.3 },
    { leaderCardId: 'OP17-039', name: 'Rocks.D.Xebec', decks: 32, metaSharePct: 17.8 },
    { leaderCardId: 'OP15-058', name: 'Enel', decks: 12, metaSharePct: 6.7 },
    { leaderCardId: 'ST10-002', name: 'Monkey.D.Luffy', decks: 12, metaSharePct: 6.7 },
    { leaderCardId: 'OP18-079', name: 'Spandam', decks: 10, metaSharePct: 5.6 },
    { leaderCardId: 'OP18-060', name: 'Saint Gunko', decks: 8, metaSharePct: 4.4 },
    { leaderCardId: 'EB05-010', name: 'Nico Robin', decks: 7, metaSharePct: 3.9 },
    { leaderCardId: 'OP13-001', name: 'Monkey.D.Luffy', decks: 6, metaSharePct: 3.3 },
    { leaderCardId: 'OP05-098', name: 'Enel', decks: 5, metaSharePct: 2.8 },
    { leaderCardId: 'OP13-004', name: 'Sabo', decks: 4, metaSharePct: 2.2 },
    { leaderCardId: 'OP12-061', name: 'Donquixote Rosinante', decks: 3, metaSharePct: 1.7 },
    { leaderCardId: 'OP09-081', name: 'Marshall.D.Teach', decks: 3, metaSharePct: 1.7 },
    { leaderCardId: 'OP14-001', name: 'Trafalgar Law', decks: 2, metaSharePct: 1.1 },
    { leaderCardId: 'OP10-003', name: 'Sugar', decks: 2, metaSharePct: 1.1 },
    { leaderCardId: 'OP11-022', name: 'Shirahoshi', decks: 1, metaSharePct: 0.6 },
    { leaderCardId: 'OP18-041', name: 'Ms. All Sunday', decks: 1, metaSharePct: 0.6 },
    { leaderCardId: 'OP17-099', name: 'Charlotte Linlin', decks: 1, metaSharePct: 0.6 },
    { leaderCardId: 'OP14-041', name: 'Boa Hancock', decks: 1, metaSharePct: 0.6 },
    { leaderCardId: 'OP16-079', name: 'Yamato', decks: 1, metaSharePct: 0.6 },
  ] as MetaLeaderEntry[],
}
