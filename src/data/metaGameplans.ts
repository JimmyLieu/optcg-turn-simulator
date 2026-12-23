/**
 * AI-drafted gameplan text for "Load this week's meta" — keyed by your leader's
 * card ID, then by opponent leader ID. Empty/missing entries just leave the
 * gameplan field blank (same as the normal manual-entry flow).
 *
 * These are best-effort strategic drafts based on general OPTCG color identity,
 * not verified line-by-line tech for these specific (recent) decklists — treat
 * them as a starting point to edit, not a finished guide.
 */
export const metaGameplans: Record<string, Record<string, string>> = {
  'OP17-079': {
    'OP14-020':
      'Mihawk is mono Green, leaning on big power stat-checks, durable blockers, and on-block counters. Straight fights favor them, so use your removal/KO effects to clear blockers instead of attacking into them raw, hold your own counters for their biggest threat, and look for a turn to go wide with DON!! rather than one big swing they can just block for free.',
    'OP05-001':
      'Sabo mixes Red aggression with Black removal, so this is partly a speed race and partly a fight over who lands removal first. Keep a spare threat in hand in case your board gets picked apart, don\'t overextend into an open removal window, and try to win the race to stripping their board before they finish stripping yours.',
    'OP09-062':
      'Nico Robin pairs Purple hand disruption with Yellow life gain — a control matchup that wants to grind you out. Front-load your pressure and removal early, before their stabilization kicks in, and hold one or two cards back specifically to play around a discard effect.',
    'OP15-058':
      'Enel is a disruption mirror — both sides want to strip hand resources with discard/KO effects. Sequence your plays so no single effect blanks your only answer (don\'t commit your one out to a bait character), and lean into the life race since Purple decks tend to grind rather than rush.',
    'OP17-039':
      'Rocks.D.Xebec is mono Blue, built around bounce/tempo disruption rather than straight removal. Expect your board to get reset instead of KO\'d, so avoid overcommitting DON!! onto a character that can be bounced for free tempo loss, and prioritize removal on their leader or finisher — bounce can\'t save them from combat damage.',
  },
}
