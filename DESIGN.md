# Field Notes v3 — direction

v2 verdict (Shaharyar, 2026-12-22): "Still not enough — push it further."
Correct again: the reactive wall was a strong instrument, but still a grid.
v3 keeps the integration, the trace, the citations and the wall itself —
and puts a sky in front of it.

## The concept: the archive is a sky your model navigates

The 24 notes hang as nodes in a living constellation, threaded to the notes
they argue with, arranged as a phyllotaxis disc ordered by topic so clusters
form arcs of the spiral. **The visitor's model sits at the hub** — labelled
YOUR MODEL, ring dashed-orbiting while idle, lit orange when connected.
That one placement tells AI Connect's whole story in a glance: their
intelligence, your data, tools in the page.

While the model works, the sky performs the retrieval: scan rings leave the
hub while `search_notes` runs and stray pulses wander the threads; each
matched note receives a pulse from the hub and ignites in sequence; the note
being read (`get_note`) pulls toward the hub under spring physics and takes
a focus halo; threads between lit notes burn orange; citations in the
streaming answer stay wired to their nodes (hover the citation, the node
answers; click, the note opens). Idle, the field breathes — spring drift,
cursor gravity (nodes lean away from your hand), nothing static, nothing
popping: entrance is choreographed (nodes spring in staggered, masthead
readouts count up), every state change is eased.

The v2 wall survives as the second view — SKY/WALL toggle, `V` key — same
data ruled instead of spatial, trace and lit state persisting across views.
A reviewer who wants the index gets it in one key; a reviewer who wants the
screenshot gets the sky.

## Exemplars and grammar (v3 additions)

| Exemplar | Grammar observed | Adopted / broken |
|---|---|---|
| Obsidian graph view / Roam | Knowledge as a node field; relationships are the navigation | **Adopted**: threads as first-class, related = visible. **Broken**: their graphs are exploration toys with no agent; here the field is an instrument readout of a live model, and every ignition is evidence. |
| Teenage Engineering / Nothing (carried from v2) | Instrument labelling, one signal colour | **Adopted** unchanged: mono labels, orange = the AI touched it. **Broken**: v2's ruled density gives way to spatial density — the sky is the product shot. |
| Linear (carried) | Keyboard grammar, state always visible | **Adopted**: ⌘K/`/`, j/k, plus `V` for sky/wall. Nodes are real buttons — focus, hover gravity and screen readers all work; canvas only draws threads/pulses/rings. |

Mobile: the constellation simplifies, not breaks — titles collapse to IDs
(selected/reading keep theirs), the field stays spatial, console stacks
below. Reduced motion: drift, pulses, rings and choreography all hold
still; state changes are instant and nothing is lost.

---

# Field Notes v2 — direction (history)

Audience: TensorPass reviewers first, then any site owner evaluating AI Connect.
The screen's one job: prove a site can offer a genuinely useful AI mode over
its own data while the answer runs on the visitor's own AI account — and that
the interface around that can be designed, not just dropped in.

v1 verdict (Shaharyar, 2026-12-22): "so basic." Correct — it was a tidy
reading room. v2 keeps the integration and replaces the idea.

## The concept: the archive is the instrument

One ownable idea, executed deeply: **the AI's reasoning is made visible in the
material itself.** The catalog is not a list beside a chat box; it is a wall
of 24 cells that reacts while the visitor's model works — a scan sweep while
`search_notes` runs, matched notes lighting in signal orange, the note being
read taking a focus ring, related notes answering with connector ticks, and
every citation in the streaming answer wired back to its cell (hover the
citation, the cell answers; click it, the note opens). A trace rail logs each
tool call with its arguments, hit count and elapsed time, like an instrument
readout. The chat is one instrument on the panel, not the product.

Why this is the right flex for TensorPass: AI Connect's whole pitch is "your
data, their model, tools in the page." v2 makes that architecture *visible* —
a reviewer sees tools firing over real site data and understands the SDK in
ten seconds, before connecting anything. A clearly-labelled sample trace
(scripted over the real catalog search, marked SAMPLE) lets them watch it
without an account; the real thing runs on their account after connect.

## Exemplars and grammar

| Exemplar | Grammar observed | Adopted / broken |
|---|---|---|
| Teenage Engineering (teenage.engineering) | Products presented as instruments: mono labels, numbered parts, dot-matrix readouts, one signal colour, everything labelled like hardware | **Adopted**: numbered cells (FN-001…), mono instrument labels, status readouts (NOTES 24 · SITE COST $0.00), single signal orange. **Broken**: TE is sparse/product-shot led; an archive wall must be dense and working, so density wins over whitespace theatre. |
| Nothing (nothing.tech) | Dot-matrix type as identity, black/white with red accent used sparingly, technical-spec framing of consumer objects | **Adopted**: dot-grid ground, accent reserved for live signal only, spec-sheet framing ("ACCOUNT: YOURS"). **Broken**: Nothing's accent is brand decoration; here orange means exactly one thing — the AI touched this — so it never appears decoratively. |
| Linear (linear.app) | Keyboard-first command feel, calm motion under 300ms, state always visible, craft in the details nobody screenshots | **Adopted**: ⌘K / `/` command bar, j/k catalog navigation, visible connection/busy state at all times, one focal motion per region. **Broken**: Linear hides its machinery; this panel shows its machinery on purpose — the trace rail is the opposite of Linear's calm, deliberately. |

Interchangeability test: pour this into a SaaS landing skeleton and it breaks —
there is no hero, no feature grid, no CTA stack. The wall *is* the page.

## Colour by role (60:30:10)

- 60 — graphite ground and panels (`--ground`, `--panel`): the instrument body.
- 30 — bone ink and structure (`--ink`, `--ink-muted`, `--rule`): text, cell
  borders, readouts. One neutral family doing structural work.
- 10 — signal orange (`--signal`): **only** where the AI is acting or
  attention is the point — lit cells, scan sweep, live trace entries,
  citations, focus. If orange is on screen, something is happening.

No gradients, no gradient text, no purple/blue. Semantic tokens only; the
`--aic-*` overrides theme AI Connect's connect window to the same panel.

## Type

Space Grotesk for display (technical, slightly mechanical), Inter for prose,
IBM Plex Mono for everything the instrument says: cell IDs, readouts, trace
entries, tool names. Mono means "machine record", never decoration.

## Layout

Full-viewport, wide, edge to edge — no centred column. Masthead as an
instrument header: oversized wordmark left, live readouts right. Below: the
wall (7fr) and the console (5fr). Command bar pinned to the console foot.
Mobile stacks wall-over-console; the wall becomes two columns and stays a
wall, not a list.

## Motion

One focal motion per region, all informational, all < 300ms except the scan
sweep (which *is* the progress indicator): scan sweep across the wall while
searching; cells ignite on match; focus ring draws on the note being read;
trace entries append; answer streams with a caret. Reduced-motion: sweeps and
ignitions become instant state changes, nothing is lost.

## States designed

Not-connected (connect step explains whose account answers, sample trace
offered), sample trace running (labelled, cancellable), empty conversation
(three real suggestions), streaming (Stop, caret, wall reacting), tool calls
in the trace rail with arguments/hits/ms, citations wired to cells, stopped,
failed, SDK error as alert, catalog filter empty state, keyboard focus visible
everywhere.

## Waivers on record

Eyebrow-style mono labels are instrument labelling tied to the concept, not
section decoration. Dark ground is the instrument body, not a "dark mode
SaaS" tell — cluster test: no pill badge, no centred hero, no gradient, no
identical cards (cells are numbered parts with distinct states), no fade-up
entrances.
