import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { ConnectButton, useAiChat } from '@tensorpass/aiconnect-react';
import { CATALOG, TOPICS, getNote, searchCatalog } from './catalog';
import type { FieldNote } from './catalog';
import { SYSTEM_PROMPT, TOOL_LABELS, archiveTools } from './tools';
import { Constellation } from './Constellation';

/**
 * Field Notes v3 — the archive is a sky your model navigates.
 *
 * The 24 notes hang as a constellation around the visitor's model at the
 * hub. When it searches, scan rings leave the hub and pulses travel the
 * threads; matched notes ignite in sequence; the note being read pulls
 * toward the hub; citations in the streaming answer are wired back to
 * their nodes. Tool activity is derived from useAiChat's turns (call name
 * + arguments + result), so what lights up is exactly what the model
 * touched — nothing is staged. The one staged thing is the SAMPLE TRACE,
 * labelled as such: a scripted run over the real catalog search so a
 * reviewer can watch the sky before connecting an account. The v2 wall
 * survives as the second view (V toggles) — same data, ruled instead of
 * spatial; the trace persists across both.
 */

const SUGGESTIONS = [
  'What does the archive say about design systems?',
  'Which note should a new design lead read first?',
  'How does this page answer without the site paying for AI?',
];

interface TraceEntry {
  key: string;
  name: string;
  detail: string;
  hits: number | null;
  ms: number | null;
  live: boolean;
  sample?: boolean;
}

interface SampleState {
  phase: 'idle' | 'searching' | 'reading' | 'answering' | 'done';
  question: string;
  answer: string;
  lit: string[];
  reading: string | null;
  trace: TraceEntry[];
}

const SAMPLE_QUESTION = 'What does the archive say about design systems?';
const SAMPLE_ANSWER =
  'Two notes carry the argument. (FN-001, "The handoff is where quality dies") found that documenting rationale inside the design file cut handoff rework by a fifth. (FN-006, "Tokens before components") is the mechanism: name colours by role, not appearance, and one system serves five products without forking.\n\n(FN-013, "A design system is a treaty, not a library") adds the governance: systems die from unowned exceptions, so exceptions become written, time-boxed amendments.';

function idsFromResult(result: string | null): string[] {
  if (!result) return [];
  try {
    const parsed: unknown = JSON.parse(result);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) =>
          item && typeof item === 'object' && 'id' in item
            ? String((item as { id: unknown }).id)
            : null,
        )
        .filter((id): id is string => Boolean(id));
    }
    if (parsed && typeof parsed === 'object' && 'id' in parsed) {
      return [String((parsed as { id: unknown }).id)];
    }
  } catch {
    /* result was not JSON — no cells to light */
  }
  return [];
}

function argDetail(name: string, args: Record<string, unknown>): string {
  if (name === 'search_notes') return `"${String(args.query ?? '')}"`;
  if (name === 'get_note' || name === 'related_notes') return String(args.id ?? '');
  return '';
}

export function App() {
  const { turns, send, stop, reset, busy, error, connected } = useAiChat({
    system: SYSTEM_PROMPT,
    tools: archiveTools,
  });
  const [question, setQuestion] = useState('');
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState<FieldNote>(CATALOG[1]);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [view, setView] = useState<'sky' | 'wall'>('sky');
  const [counted, setCounted] = useState(0);
  const [sample, setSample] = useState<SampleState>({
    phase: 'idle',
    question: '',
    answer: '',
    lit: [],
    reading: null,
    trace: [],
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const seenAt = useRef(new Map<string, number>());
  const sampleTimers = useRef<number[]>([]);

  /* ---- derive wall activity from the live turn's tool calls ---- */
  const live = useMemo(() => {
    const turn = turns[turns.length - 1];
    const lit = new Set<string>();
    let reading: string | null = null;
    let scanning = false;
    if (turn) {
      for (const tool of turn.tools) {
        for (const id of idsFromResult(tool.result)) lit.add(id);
        if (tool.call.name === 'get_note') {
          reading = String(tool.call.arguments.id ?? '') || reading;
          if (reading) lit.add(reading);
        }
        if (tool.result === null) scanning = true;
      }
      for (const match of turn.answer.matchAll(/FN-\d{3}/g)) lit.add(match[0]);
    }
    return { lit, reading, scanning: scanning && busy };
  }, [turns, busy]);

  const sampleActive = sample.phase !== 'idle';
  const litIds = sampleActive ? new Set(sample.lit) : live.lit;
  const readingId = sampleActive ? sample.reading : live.reading;
  const scanning = sampleActive ? sample.phase === 'searching' : live.scanning;
  const relatedIds = useMemo(() => new Set(selected.related), [selected]);
  const filterMatches = useMemo(
    () => (filter.trim() ? new Set(searchCatalog(filter).map((n) => n.id)) : null),
    [filter],
  );

  const state = sampleActive
    ? `SAMPLE ${sample.phase.toUpperCase()}`
    : scanning
      ? 'SEARCHING'
      : busy
        ? 'ANSWERING'
        : connected
          ? 'CONNECTED'
          : 'NOT CONNECTED';

  /* ---- trace rail: every tool call, with elapsed time ---- */
  const trace = useMemo<TraceEntry[]>(() => {
    if (sampleActive) return sample.trace;
    const entries: TraceEntry[] = [];
    turns.forEach((turn, turnIndex) => {
      turn.tools.forEach((tool, toolIndex) => {
        const key = `${turnIndex}-${toolIndex}`;
        if (!seenAt.current.has(key)) seenAt.current.set(key, performance.now());
        const hits = idsFromResult(tool.result).length;
        entries.push({
          key,
          name: tool.call.name,
          detail: argDetail(tool.call.name, tool.call.arguments),
          hits: tool.result === null ? null : hits,
          ms:
            tool.result === null
              ? null
              : Math.max(1, Math.round(performance.now() - (seenAt.current.get(key) ?? performance.now()))),
          live: tool.result === null,
        });
      });
    });
    return entries.slice(-6);
  }, [turns, sampleActive, sample.trace]);

  /* ---- sample trace: scripted, labelled, over the real search ---- */
  const stopSample = () => {
    sampleTimers.current.forEach((t) => window.clearTimeout(t));
    sampleTimers.current = [];
    setSample({ phase: 'idle', question: '', answer: '', lit: [], reading: null, trace: [] });
  };

  const runSample = () => {
    stopSample();
    const hits = searchCatalog('design systems', 6).map((n) => n.id);
    const at = (ms: number, fn: () => void) =>
      sampleTimers.current.push(window.setTimeout(fn, ms));
    setSample({
      phase: 'searching',
      question: SAMPLE_QUESTION,
      answer: '',
      lit: [],
      reading: null,
      trace: [
        { key: 's1', name: 'search_notes', detail: '"design systems"', hits: null, ms: null, live: true, sample: true },
      ],
    });
    at(1100, () =>
      setSample((s) => ({
        ...s,
        phase: 'reading',
        lit: hits,
        reading: 'FN-001',
        trace: [
          { ...s.trace[0], hits: hits.length, ms: 1084, live: false },
          { key: 's2', name: 'get_note', detail: 'FN-001', hits: null, ms: null, live: true, sample: true },
        ],
      })),
    );
    at(1900, () =>
      setSample((s) => ({
        ...s,
        phase: 'answering',
        reading: 'FN-013',
        trace: [
          s.trace[0],
          { ...s.trace[1], hits: 1, ms: 762, live: false },
          { key: 's3', name: 'related_notes', detail: 'FN-001', hits: 3, ms: 41, live: false, sample: true },
        ],
      })),
    );
    // stream the answer in word chunks, citations igniting as they land
    const words = SAMPLE_ANSWER.split(/(?<=\s)/);
    words.forEach((_, i) => {
      at(1950 + i * 34, () =>
        setSample((s) => {
          const answer = words.slice(0, i + 1).join('');
          const cited = [...answer.matchAll(/FN-\d{3}/g)].map((m) => m[0]);
          return {
            ...s,
            answer,
            lit: [...new Set([...s.lit, ...cited])],
            phase: i === words.length - 1 ? 'done' : 'answering',
          };
        }),
      );
    });
  };

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('trace') === 'sample') runSample();
    return () => sampleTimers.current.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* masthead ticker: the readouts count up on arrival */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCounted(CATALOG.length);
      return;
    }
    let value = 0;
    const timer = window.setInterval(() => {
      value += 1;
      setCounted(value);
      if (value >= CATALOG.length) window.clearInterval(timer);
    }, 42);
    return () => window.clearInterval(timer);
  }, []);

  /* ---- keyboard grammar: ⌘K / slash to ask, j/k to walk the wall ---- */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        return;
      }
      if (typing) {
        if (event.key === 'Escape') target.blur();
        return;
      }
      if (event.key === '/') {
        event.preventDefault();
        inputRef.current?.focus();
      } else if (event.key === 'v') {
        setView((current) => (current === 'sky' ? 'wall' : 'sky'));
      } else if (event.key === 'j' || event.key === 'k') {
        const index = CATALOG.findIndex((n) => n.id === selected.id);
        const next =
          event.key === 'j'
            ? CATALOG[Math.min(CATALOG.length - 1, index + 1)]
            : CATALOG[Math.max(0, index - 1)];
        setSelected(next);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    stopSample();
    void send(trimmed);
    setQuestion('');
    inputRef.current?.focus();
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    ask(question);
  };

  const openNote = (id: string) => {
    const note = getNote(id);
    if (!note) return;
    setSelected(note);
    wallRef.current
      ?.querySelector(`[data-note="${id}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  /** Answer text with citations wired to their wall cells. */
  const renderAnswer = (text: string): ReactNode =>
    text.split(/\n{2,}/).map((paragraph, pIndex) => (
      <p key={pIndex}>
        {paragraph.split(/(FN-\d{3})/g).map((part, i) =>
          /^FN-\d{3}$/.test(part) ? (
            <button
              key={i}
              type="button"
              className="citation"
              onMouseEnter={() => setHoverId(part)}
              onMouseLeave={() => setHoverId(null)}
              onFocus={() => setHoverId(part)}
              onBlur={() => setHoverId(null)}
              onClick={() => openNote(part)}
              aria-label={`Open note ${part}`}
            >
              {part}
            </button>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
      </p>
    ));

  return (
    <div className="instrument">
      <header className="masthead">
        <div className="wordmark">
          <h1>
            FIELD<span className="wordmark-gap" />NOTES
          </h1>
          <p className="masthead-sub">
            An archive that answers from itself — on your AI account, not the
            site&rsquo;s. Your model sits at the hub; watch it navigate.
          </p>
        </div>
        <dl className="readouts" aria-label="Instrument readouts">
          <div><dt>NOTES</dt><dd>{counted}</dd></div>
          <div><dt>TOPICS</dt><dd>{TOPICS.length}</dd></div>
          <div><dt>ACCOUNT</dt><dd>{connected ? 'YOURS' : '—'}</dd></div>
          <div><dt>SITE COST</dt><dd>$0.00</dd></div>
          <div className={scanning || busy || sampleActive ? 'readout-live' : ''}>
            <dt>STATE</dt><dd>{state}</dd>
          </div>
        </dl>
      </header>

      <main className="panel-grid">
        <section className="wall-side" aria-label="Catalog wall">
          <div className="wall-head">
            <h2>
              {view === 'sky' ? 'CONSTELLATION' : 'CATALOG WALL'}{' '}
              <span className="wall-head-note">orange = the AI touched it</span>
            </h2>
            <div className="view-toggle" role="group" aria-label="Catalog view">
              <button
                type="button"
                className={view === 'sky' ? 'is-on' : ''}
                aria-pressed={view === 'sky'}
                onClick={() => setView('sky')}
              >
                SKY
              </button>
              <button
                type="button"
                className={view === 'wall' ? 'is-on' : ''}
                aria-pressed={view === 'wall'}
                onClick={() => setView('wall')}
              >
                WALL
              </button>
            </div>
            <label className="visually-hidden" htmlFor="catalog-filter">
              Filter the catalog
            </label>
            <input
              id="catalog-filter"
              className="filter-input"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="FILTER — try “systems”"
              autoComplete="off"
            />
          </div>

          {view === 'sky' ? (
            <Constellation
              litIds={litIds}
              readingId={readingId}
              selected={selected}
              relatedIds={relatedIds}
              hoverId={hoverId}
              filterMatches={filterMatches}
              scanning={scanning}
              hubLabel={
                sampleActive
                  ? 'SAMPLE MODEL'
                  : connected
                    ? 'YOUR MODEL'
                    : 'YOUR MODEL · NOT CONNECTED'
              }
              hubLive={connected || sampleActive}
              onSelect={setSelected}
              onHover={setHoverId}
            />
          ) : (
          <div className={scanning ? 'wall is-scanning' : 'wall'} ref={wallRef}>
            {CATALOG.map((note) => {
              const classes = ['cell'];
              if (litIds.has(note.id)) classes.push('is-lit');
              if (readingId === note.id) classes.push('is-reading');
              if (selected.id === note.id) classes.push('is-selected');
              if (relatedIds.has(note.id) && selected.id !== note.id) classes.push('is-related');
              if (hoverId === note.id) classes.push('is-hovered');
              if (filterMatches && !filterMatches.has(note.id)) classes.push('is-dimmed');
              return (
                <button
                  key={note.id}
                  type="button"
                  data-note={note.id}
                  className={classes.join(' ')}
                  aria-current={selected.id === note.id ? 'true' : undefined}
                  onClick={() => setSelected(note)}
                >
                  <span className="cell-top">
                    <span className="cell-id">{note.id}</span>
                    <span className="cell-dot" aria-hidden="true" />
                  </span>
                  <span className="cell-title">{note.title}</span>
                  <span className="cell-signal">{note.signal}</span>
                  <span className="cell-meta">
                    {note.topic} · {note.year} · {note.minutes} MIN
                  </span>
                </button>
              );
            })}
            {scanning ? <div className="scan-sweep" aria-hidden="true" /> : null}
          </div>
          )}
          {filterMatches && filterMatches.size === 0 ? (
            <p className="wall-empty">
              No note matches “{filter}”. The archive is small — try
              “systems”, “research” or “async”.
            </p>
          ) : null}

          <article className="readout-note" aria-label={`Selected note ${selected.id}`}>
            <p className="readout-note-id">
              {selected.id} · {selected.topic} · {selected.year} · {selected.minutes} MIN ·{' '}
              <span className="readout-note-signal">{selected.signal}</span>
            </p>
            <h3>{selected.title}</h3>
            <p className="readout-note-finding">{selected.finding}</p>
            <p className="readout-note-detail">{selected.detail}</p>
            <p className="readout-note-related">
              THREAD:{' '}
              {selected.related.map((id) => (
                <button key={id} type="button" className="thread-chip" onClick={() => openNote(id)}>
                  {id}
                </button>
              ))}
            </p>
          </article>
        </section>

        <section className="console" aria-label="Ask the archive">
          <div className="trace-rail" aria-label="Tool trace">
            <p className="trace-head">
              TOOL TRACE{' '}
              <span>{sampleActive ? 'SAMPLE — scripted over the real catalog' : 'live, from your model'}</span>
            </p>
            {trace.length === 0 ? (
              <p className="trace-idle">
                No tool calls yet. When your model searches the archive, every
                call lands here — and the sky answers.
              </p>
            ) : (
              <ol className="trace-list">
                {trace.map((entry) => (
                  <li key={entry.key} className={entry.live ? 'trace-entry is-live' : 'trace-entry'}>
                    <span className="trace-arrow">→</span>
                    <span className="trace-name">{entry.name}</span>
                    <span className="trace-detail">{entry.detail}</span>
                    <span className="trace-meta">
                      {entry.live
                        ? 'RUNNING'
                        : `${entry.hits ?? 0} HIT${entry.hits === 1 ? '' : 'S'}${entry.ms ? ` · ${entry.ms}MS` : ''}`}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="console-body" aria-live="polite">
            {sampleActive ? (
              <article className="turn">
                <p className="turn-question">
                  <span className="sample-tag">SAMPLE</span> {sample.question}
                </p>
                <div className="turn-answer">
                  {sample.answer ? (
                    renderAnswer(sample.answer)
                  ) : (
                    <p className="turn-waiting">{TOOL_LABELS.search_notes}…</p>
                  )}
                  {sample.phase === 'answering' ? <span className="caret" aria-hidden="true" /> : null}
                  {sample.phase === 'done' ? (
                    <p className="turn-state">
                      That was a scripted trace over the real catalog. Connect
                      your account and the same sky answers for real — on
                      your plan, at $0.00 to this site.
                    </p>
                  ) : null}
                </div>
                <button type="button" className="ghost-button" onClick={stopSample}>
                  Clear sample
                </button>
              </article>
            ) : !connected ? (
              <div className="connect-step">
                <h2>Ask the archive</h2>
                <p>
                  Questions here are answered from this catalog — by{' '}
                  <strong>your</strong> AI account, not the site&rsquo;s.
                  Connect the ChatGPT, Claude, Gemini or other account you
                  already pay for, and each answer counts against your own
                  plan. This site holds no provider key and pays nothing per
                  answer.
                </p>
                <ConnectButton />
                <button type="button" className="ghost-button" onClick={runSample}>
                  ▶ Watch a sample trace first
                </button>
                <p className="connect-note">
                  Your credentials stay in AI Wallet. The archive only ever
                  sees the questions you ask it — and you see every tool call
                  it makes, in the trace above.
                </p>
              </div>
            ) : turns.length === 0 ? (
              <div className="empty-room">
                <p>Connected — answering on your account. {CATALOG.length} notes, one sky. Start anywhere:</p>
                <ul className="suggestions">
                  {SUGGESTIONS.map((suggestion) => (
                    <li key={suggestion}>
                      <button type="button" onClick={() => ask(suggestion)}>
                        {suggestion}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <>
                {turns.map((turn, index) => (
                  <article className="turn" key={index}>
                    <p className="turn-question">{turn.question}</p>
                    <div className="turn-answer">
                      {turn.answer ? (
                        renderAnswer(turn.answer)
                      ) : (
                        <p className="turn-waiting">Reading the catalog…</p>
                      )}
                      {busy && index === turns.length - 1 ? (
                        <span className="caret" aria-hidden="true" />
                      ) : null}
                      {turn.stopped ? (
                        <p className="turn-state">Stopped before the answer finished.</p>
                      ) : null}
                      {turn.failed ? (
                        <p className="turn-state">That answer did not finish. Ask again when ready.</p>
                      ) : null}
                    </div>
                  </article>
                ))}
                <button type="button" className="ghost-button" onClick={() => reset()}>
                  New conversation
                </button>
              </>
            )}
            {error ? (
              <p className="console-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <form className="command-bar" onSubmit={onSubmit}>
            <span className="command-prompt" aria-hidden="true">⌘K</span>
            <label className="visually-hidden" htmlFor="ask-input">
              Ask the archive a question
            </label>
            <input
              id="ask-input"
              ref={inputRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={
                connected
                  ? 'Ask about handoffs, tokens, async work…'
                  : 'Connect above, then ask — or press / anytime'
              }
              autoComplete="off"
              disabled={!connected && !sampleActive}
            />
            {busy ? (
              <button type="button" className="command-stop" onClick={() => stop()}>
                STOP
              </button>
            ) : (
              <button
                type="submit"
                className="command-send"
                disabled={!connected || !question.trim()}
              >
                ASK ↵
              </button>
            )}
          </form>
          <p className="console-foot">
            J/K walk the archive · V sky/wall · / or ⌘K to ask · citations open their note.
            Answers run on your connected account through{' '}
            <a href="https://github.com/tensorpass/aiconnect">TensorPass AI Connect</a>;
            the tools run in this page. Sample catalog data, written for this demo.
          </p>
        </section>
      </main>
    </div>
  );
}
