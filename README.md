# Field Notes — the archive is a sky your model navigates

A research archive that answers from itself, on each visitor's own AI
account, through [TensorPass AI Connect](https://github.com/tensorpass/aiconnect).
The site holds no provider key and pays nothing per answer; it exposes its
catalog as tools, and the visitor's model calls them from the page.

The interface is built around one idea: **the AI's reasoning is made visible
in the material itself.** The catalog is a living constellation of 24 notes
threaded to the notes they argue with, and the visitor's model sits at the
hub — orange means exactly one thing: the AI touched this. The ruled wall
from v2 survives as the second view (`V` toggles SKY/WALL).

**Live:** https://field-notes-shaharyarnasirs-projects.vercel.app — try the labelled sample trace (`?trace=sample`) to watch the constellation perform a retrieval before connecting an account.

## What happens when you ask

1. **Scan** — while `search_notes` runs, rings leave the hub and pulses
   wander the threads.
2. **Ignite** — a pulse travels from the hub to each matched note; it lights
   in signal orange, threads between lit notes burn.
3. **Read** — the note opened with `get_note` pulls toward the hub under
   spring physics and takes a focus halo.
4. **Cite** — every catalog ID in the streaming answer is a live citation:
   hover it and its node answers; click it and the note opens in the readout.
5. **Trace** — a rail above the console logs every tool call with its
   arguments, hit count and elapsed time. Nothing the model does is hidden.

All of it is derived from `useAiChat`'s turn state (tool call name,
arguments, result) — what lights up is exactly what the model touched.

**No account handy?** "Watch a sample trace" runs a scripted, clearly
labelled SAMPLE over the real catalog search, so the instrument can be
watched before connecting. Deep link: `?trace=sample`.

Idle, the field breathes: spring drift and cursor gravity — nodes lean away
from your hand. Keyboard grammar throughout: `⌘K` or `/` to ask, `j`/`k` to
walk the archive, `V` for sky/wall,
`Esc` to step back. The masthead readouts (NOTES · TOPICS · ACCOUNT ·
SITE COST $0.00 · STATE) are live, not decoration.

## How it works

- **Custom interface, not the drop-in module** — `useAiChat` +
  `ConnectButton` from `@tensorpass/aiconnect-react`, themed through the
  `--aic-*` tokens so AI Connect's connect window joins the panel.
- **Tools over real data** (`src/tools.ts`) — `search_notes` (scored,
  title/topic-weighted, top 6), `get_note`, `related_notes`, `list_topics`,
  handed to AI Connect as a plain `{ listTools, callTool }` object. A
  production site with a server would expose the same tools over MCP; the
  shape the model sees is identical.
- **Catalog** (`src/catalog.ts`) — 24 sample field notes on how people work,
  each with a finding, a detail, the one number it's remembered by
  (`signal`), and the notes it argues with (`related`). Sample data, written
  for this demo and labelled as such in the footer.
- **System prompt** requires search-before-answer, citation by catalog ID,
  and honest "not covered" answers. The model is told citations light up
  their cells — because they do.

## Design

Direction, exemplars (Obsidian graph view, Teenage Engineering, Nothing,
Linear) and the
adopt/break grammar are in [DESIGN.md](DESIGN.md). Colour by role, 60:30:10 —
graphite body, bone structure, signal orange reserved for live AI activity.
Semantic tokens only; no gradients except the wall view's scan sweep, which
is the progress indicator. Canvas draws threads, pulses and rings; nodes
are real buttons. Reduced-motion holds the field still and turns ignitions
into instant state changes.

States designed: not-connected (explains whose account answers before asking
to connect), sample trace, empty conversation with three real suggestions,
streaming with Stop and caret, tool trace, stopped/failed/error in place,
catalog filter with dimming and empty state, visible keyboard focus.

## Run it

```bash
npm install
cp .env.example .env.local   # add your public tpk_ site key
npm run dev
```

The site key is public and belongs in the page; it enables free answers for
visitors without a wallet, the TensorPass sign-in option, and Explore
listing. It works on localhost. Without a key the page still renders and the
sample trace runs; connecting needs the key.

```bash
npm run typecheck
npm run build
npm run preview
```

## Limits, stated plainly

- The catalog is sample data in the page bundle; a real archive would serve
  the same tools from its own backend over MCP.
- Search is scored keyword matching, not embeddings — honest for 24 notes,
  and the trace shows exactly what it returned.
- The connected flow needs a TensorPass site key plus AI Wallet with a
  connected account; until then the sample trace is the demonstration.
