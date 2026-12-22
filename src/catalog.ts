/**
 * The archive's catalog. Sample data, written for this demo — twenty-four short
 * field notes on how people work, each with the finding that matters.
 * The visitor's model reads these through the tools in `tools.ts`; the site
 * itself never calls a model and holds no provider key.
 */

export interface FieldNote {
  id: string;
  title: string;
  topic: string;
  year: number;
  minutes: number;
  /** The one number the note is remembered by — shown on its wall cell. */
  signal: string;
  /** Catalog IDs this note argues with or builds on. */
  related: string[];
  finding: string;
  detail: string;
}

export const CATALOG: FieldNote[] = [
  {
    id: 'FN-001',
    title: 'The handoff is where quality dies',
    topic: 'design systems',
    year: 2024,
    minutes: 6,
    signal: '−20% handoff rework',
    related: ['FN-006', 'FN-013', 'FN-003'],
    finding:
      'Teams that documented rationale inside the design file cut handoff rework by a fifth, without adding a single meeting.',
    detail:
      'Across five enterprise platforms, the screens that survived handoff intact were the ones whose files answered "why" next to "what". A shared token system made the answer checkable: if a value was not a token, it was a question. Rework fell 20% in the first quarter after the tokens landed.',
  },
  {
    id: 'FN-002',
    title: 'Density is not power',
    topic: 'enterprise UX',
    year: 2024,
    minutes: 8,
    signal: '−38% time-on-task',
    related: ['FN-011', 'FN-005', 'FN-017'],
    finding:
      'Rebuilding a form-first ERP screen around the operator\u2019s actual task cut average time-on-task by 38%.',
    detail:
      'The old screens mirrored the database: every field, every table, equal weight. The redesign inverted it — task first, with 50+ operational indicators as a scannable layer instead of buried reports. Stakeholders equated density with power until one prototyped workflow was timed with the operators who live in it daily.',
  },
  {
    id: 'FN-003',
    title: 'Async works when decisions are findable',
    topic: 'remote work',
    year: 2023,
    minutes: 5,
    signal: '0 context-loss meetings',
    related: ['FN-001', 'FN-018', 'FN-021'],
    finding:
      'Distributed teams lose context at handoffs, not in meetings. Written rationale in the artifact itself is the fix that scales.',
    detail:
      'Leading design for US-based operations from Islamabad, the failures were never time zones — they were decisions that lived in a call nobody else attended. Documenting the reason inside the design file, and overlapping deliberately for the conversations that need to be live, removed most of the loss.',
  },
  {
    id: 'FN-004',
    title: 'A/B tests on a marketplace listing',
    topic: 'e-commerce',
    year: 2025,
    minutes: 7,
    signal: '+31% add-to-cart',
    related: ['FN-011', 'FN-019'],
    finding:
      'Title structure and first-image clarity lifted add-to-cart by 31% across Amazon and eBay listings.',
    detail:
      'The winning variants were boring: the part number first, the fitment years spelled out, one clean image of the actual part. Buyers of auto parts are checking compatibility under time pressure; every design choice that shortened that check converted.',
  },
  {
    id: 'FN-005',
    title: 'Task completion, measured honestly',
    topic: 'research',
    year: 2025,
    minutes: 9,
    signal: '61% → 83% completion',
    related: ['FN-011', 'FN-002', 'FN-020'],
    finding:
      'A robotics console redesign moved measured task completion from 61% to 83% — after the team agreed what "done" meant.',
    detail:
      'The first usability round argued about the metric instead of the interface. Once completion was defined as finishing without assistance or a wrong turn, the redesign targets became obvious: fewer modes, state always visible, recovery one step back instead of a restart.',
  },
  {
    id: 'FN-006',
    title: 'Tokens before components',
    topic: 'design systems',
    year: 2023,
    minutes: 6,
    signal: '5 products, 1 system',
    related: ['FN-001', 'FN-008', 'FN-013'],
    finding:
      'Naming colours by role instead of appearance is what lets one system serve five products without forking.',
    detail:
      'A token called "surface-raised" survives a rebrand; a token called "light-grey-2" does not. The archive rule: if a name describes how it looks, it will be wrong within a year. Role names also made dark mode a mapping exercise instead of a redesign.',
  },
  {
    id: 'FN-007',
    title: 'The empty state is a screen, not an apology',
    topic: 'product design',
    year: 2024,
    minutes: 4,
    signal: 'first screen = empty state',
    related: ['FN-012', 'FN-022', 'FN-020'],
    finding:
      'Empty, error and loading states are where new users decide whether a product is trustworthy.',
    detail:
      'Most products design the happy path and improvise the rest. The notes argue the opposite order: design the first-run empty state and the failure state first, because those are the screens a new user actually meets, and they carry the product\u2019s tone when nothing is working yet.',
  },
  {
    id: 'FN-008',
    title: 'Colour by role, 60:30:10',
    topic: 'visual design',
    year: 2025,
    minutes: 5,
    signal: '60 : 30 : 10',
    related: ['FN-006', 'FN-010', 'FN-023'],
    finding:
      'Sixty percent neutral, thirty percent one hue family doing structural work, ten percent accent where attention is the point.',
    detail:
      'Richness comes from assignment, not variety. When the accent appears only where a decision is needed, users learn to read it in one session. When everything is accented, nothing is — and the interface has to shout with size and weight instead.',
  },
  {
    id: 'FN-009',
    title: 'Motion that earns its place',
    topic: 'interaction',
    year: 2024,
    minutes: 6,
    signal: '<300ms, always',
    related: ['FN-020', 'FN-024', 'FN-007'],
    finding:
      'One focal motion per section, drawn from the product\u2019s own instruments, beats a fade on everything.',
    detail:
      'Lines drawing, marks accumulating, a rule extending to show progress — motion that carries information. Entrance fades carry none, and after the third section they read as delay. Every animation in the archive\u2019s products has a reduced-motion variant and stays under 300ms.',
  },
  {
    id: 'FN-010',
    title: 'Wide layouts, honest margins',
    topic: 'visual design',
    year: 2023,
    minutes: 4,
    signal: '0 dead margins',
    related: ['FN-008', 'FN-017'],
    finding:
      'A narrow centred column with dead margins is a defect on a working screen, whatever it does for a landing page.',
    detail:
      'Working surfaces — catalogs, consoles, archives — should use the screen: index on the left, work on the right, rules instead of boxes. The reading measure still governs prose; it does not govern the whole page.',
  },
  {
    id: 'FN-011',
    title: 'Research with the people who live in it',
    topic: 'research',
    year: 2025,
    minutes: 7,
    signal: '80 operators > 8 opinions',
    related: ['FN-002', 'FN-005', 'FN-004'],
    finding:
      'Eighty daily operators beat eight stakeholder opinions. Prototype one workflow, time it, let the numbers argue.',
    detail:
      'Pushback on redesigns usually comes from people who approve screens rather than use them. Timing a single real workflow with real operators settles arguments that opinion cannot, and it gives the team a baseline every later change is measured against.',
  },
  {
    id: 'FN-012',
    title: 'Whose account answers?',
    topic: 'AI products',
    year: 2026,
    minutes: 6,
    signal: '$0.00 per answer',
    related: ['FN-007', 'FN-022', 'FN-016'],
    finding:
      'A site that runs its AI on each visitor\u2019s own account pays nothing per answer and holds no provider key.',
    detail:
      'The conventional model makes the site pay for every visitor\u2019s tokens, rate-limit everyone on one key, and carry the cost of abuse. The alternative: the visitor connects the AI account they already pay for, the site exposes its data as tools, and the answer counts against the visitor\u2019s own plan. This page is built that way.',
  },
  {
    id: 'FN-013',
    title: 'A design system is a treaty, not a library',
    topic: 'design systems',
    year: 2025,
    minutes: 6,
    signal: '1 treaty, 4 teams',
    related: ['FN-001', 'FN-006', 'FN-021'],
    finding:
      'Systems die from unowned exceptions, not missing components. The fix is a written rule for when breaking the system is allowed, and who signs it.',
    detail:
      'Every fork started as a reasonable one-off. The treaty model: components are law, exceptions are amendments — proposed in writing, time-boxed, and either merged back into the system or deleted on schedule. Adoption stopped being a persuasion problem once the cost of an exception was visible.',
  },
  {
    id: 'FN-014',
    title: 'The model is not the interface',
    topic: 'AI products',
    year: 2026,
    minutes: 7,
    signal: 'tools > prompts',
    related: ['FN-012', 'FN-016', 'FN-022'],
    finding:
      'AI features that expose structured tools over real data age well; features that paste data into a prompt rot with every model release.',
    detail:
      'A prompt stuffed with catalog text breaks silently when the catalog grows. Tools — search, read, list — keep the contract explicit: the model asks, the site answers, and both sides can be tested. The interface the user sees should show that contract working, not hide it behind a spinner.',
  },
  {
    id: 'FN-015',
    title: 'Dashboards lie by aggregation',
    topic: 'enterprise UX',
    year: 2024,
    minutes: 5,
    signal: '50+ KPIs, 1 layer',
    related: ['FN-002', 'FN-017', 'FN-011'],
    finding:
      'An average is a place where problems hide. Operators need the worst case and the count, not the mean.',
    detail:
      'The KPI layer that worked showed distribution, not averages: how many orders are stuck, how old the oldest one is, which warehouse owns it. Every number on the screen had to answer "so what do I do next" or it was demoted to a report.',
  },
  {
    id: 'FN-016',
    title: 'Show the tool call',
    topic: 'AI products',
    year: 2026,
    minutes: 4,
    signal: 'trust = visible work',
    related: ['FN-014', 'FN-012', 'FN-007'],
    finding:
      'Users trust an AI answer more when they can see what it looked at. Hiding the retrieval makes citations read as decoration.',
    detail:
      'When the interface showed each search and read as it happened — query, hits, the note opened — users checked citations instead of doubting them. Visibility turned the wait into evidence. This page is built on that finding: watch the wall while you ask.',
  },
  {
    id: 'FN-017',
    title: 'Rules instead of boxes',
    topic: 'visual design',
    year: 2024,
    minutes: 4,
    signal: '1px > 12px radius',
    related: ['FN-010', 'FN-002', 'FN-015'],
    finding:
      'On working screens, a hairline rule separates without enclosing. Boxes inside boxes is how density turns into clutter.',
    detail:
      'Card grids spend their budget on padding and borders. A ruled index — rows, hairlines, aligned columns — carries twice the information at the same calm. The archive wall on this page is cells and rules, not cards, for exactly this reason.',
  },
  {
    id: 'FN-018',
    title: 'Overlap is a design material',
    topic: 'remote work',
    year: 2025,
    minutes: 5,
    signal: '4h live, 20h written',
    related: ['FN-003', 'FN-021'],
    finding:
      'Async teams still need live hours — but few, chosen, and defended. Everything else belongs in writing.',
    detail:
      'Four overlapping hours carried every decision that needed argument; the written record carried the rest. The failure mode was not too little overlap but unplanned overlap — meetings scattered across the day so nobody got a deep-work block in any time zone.',
  },
  {
    id: 'FN-019',
    title: 'Compatibility is the conversion',
    topic: 'e-commerce',
    year: 2025,
    minutes: 6,
    signal: 'fitment first',
    related: ['FN-004', 'FN-005'],
    finding:
      'In parts commerce the buyer\u2019s only question is "does it fit my car". Every pixel not answering it is friction.',
    detail:
      'Fitment years in the title, the part number first, one honest image. The redesigns that converted were information-architecture fixes wearing a visual costume — which is most conversion work, once you measure it.',
  },
  {
    id: 'FN-020',
    title: 'State, always visible',
    topic: 'interaction',
    year: 2024,
    minutes: 5,
    signal: '0 hidden modes',
    related: ['FN-005', 'FN-009', 'FN-007'],
    finding:
      'Every mode the user cannot see is a bug waiting for a support ticket. Connected, busy, stopped, failed — say it on the surface.',
    detail:
      'The robotics console and this archive share a rule: the system\u2019s state is part of the interface, not a tooltip. If the AI is searching, the wall shows searching. If it stopped, the answer says stopped. Silence is the only unforgivable state.',
  },
  {
    id: 'FN-021',
    title: 'Write the decision where it lives',
    topic: 'remote work',
    year: 2023,
    minutes: 4,
    signal: 'rationale in situ',
    related: ['FN-003', 'FN-001', 'FN-013'],
    finding:
      'A decision documented in a wiki is a decision nobody finds. Document it in the artifact it changes.',
    detail:
      'Design files, code, catalog entries — the rationale belongs next to the thing it justifies, where the next person is already looking. Wikis are where context goes to be technically preserved and practically lost.',
  },
  {
    id: 'FN-022',
    title: 'The connect moment is a design problem',
    topic: 'AI products',
    year: 2026,
    minutes: 6,
    signal: '1 breath to explain',
    related: ['FN-012', 'FN-007', 'FN-016'],
    finding:
      'Asking a visitor to connect their own AI account fails unless the empty state explains, in one breath, whose account answers and who pays.',
    detail:
      'Unexplained, a connect button reads as a paywall or a credential grab. Explained — your account, your plan, the site holds no key and pays nothing — it reads as what it is: the visitor bringing their own intelligence to the site\u2019s data. That sentence is the product.',
  },
  {
    id: 'FN-023',
    title: 'Accent is a verb',
    topic: 'visual design',
    year: 2025,
    minutes: 3,
    signal: 'orange = happening',
    related: ['FN-008', 'FN-009', 'FN-016'],
    finding:
      'Reserve the accent colour for events, not elements. If it means "something is happening", users learn to read it instantly.',
    detail:
      'On this page orange never decorates: a lit cell was touched by the AI, a live trace entry is running, a citation is wired to its source. One colour, one meaning, zero legend needed after the first question.',
  },
  {
    id: 'FN-024',
    title: 'Keyboard is the fastest pointer',
    topic: 'interaction',
    year: 2024,
    minutes: 4,
    signal: '⌘K, j, k, /',
    related: ['FN-009', 'FN-020', 'FN-002'],
    finding:
      'Operators who live in a tool all day navigate by keyboard. Command bars and j/k movement are respect, not power-user garnish.',
    detail:
      'Every working surface in the archive supports the same grammar: slash or command-K to ask, j and k to move, enter to open, escape to step back. Mouse users lose nothing; daily operators gain minutes an hour.',
  },
];

export const TOPICS: string[] = [...new Set(CATALOG.map((note) => note.topic))];

export function searchCatalog(query: string, limit?: number): FieldNote[] {
  const words = query.toLowerCase().split(/\W+/).filter(Boolean);
  if (words.length === 0) return CATALOG;
  const scored = CATALOG.map((note) => {
    const title = `${note.id} ${note.title} ${note.topic}`.toLowerCase();
    const body = `${note.finding} ${note.detail}`.toLowerCase();
    let score = 0;
    for (const word of words) {
      if (title.includes(word)) score += 3;
      else if (body.includes(word)) score += 1;
    }
    return { note, score };
  })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
  const results = scored.map(({ note }) => note);
  return limit ? results.slice(0, limit) : results;
}

export function getNote(id: string): FieldNote | undefined {
  return CATALOG.find((note) => note.id.toLowerCase() === id.trim().toLowerCase());
}
