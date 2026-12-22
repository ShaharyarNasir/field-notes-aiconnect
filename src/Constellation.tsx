import { useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG, TOPICS } from './catalog';
import type { FieldNote } from './catalog';

/**
 * Field Notes v3 — the archive is a sky your model navigates.
 *
 * The 24 notes hang as nodes in a living field, clustered by topic, threaded
 * to the notes they argue with. The visitor's model sits at the hub: when it
 * searches, pulses leave the hub and travel the threads; matched notes
 * ignite in sequence; the note being read pulls toward the hub and takes a
 * focus ring; citations in the answer are wired back to their nodes.
 *
 * Canvas draws the threads, pulses and scan rings; the nodes themselves are
 * real buttons (keyboard, focus, screen readers all work). Physics is a
 * spring toward a drifting home position, with cursor gravity — the field
 * leans away from your hand. Reduced motion: everything holds still and
 * state changes are instant; nothing is lost.
 */

interface Props {
  litIds: Set<string>;
  readingId: string | null;
  selected: FieldNote;
  relatedIds: Set<string>;
  hoverId: string | null;
  filterMatches: Set<string> | null;
  scanning: boolean;
  hubLabel: string;
  hubLive: boolean;
  onSelect: (note: FieldNote) => void;
  onHover: (id: string | null) => void;
}

interface Vec {
  x: number;
  y: number;
}

interface Particle {
  from: Vec;
  to: Vec;
  t: number;
  speed: number;
  delay: number;
}

/* Deterministic layout: topic clusters on a ring, golden-angle scatter
   inside each cluster, then relaxation so labels never collide. */
const HOMES: Map<string, Vec> = (() => {
  const homes = new Map<string, Vec>();
  // Phyllotaxis disc, notes ordered by topic so clusters form arcs of the
  // spiral; relaxation then guarantees label clearance.
  const ordered = TOPICS.flatMap((topic) => CATALOG.filter((n) => n.topic === topic));
  ordered.forEach((note, i) => {
    const angle = i * 2.399963 - Math.PI / 2;
    const r = 0.3 + 0.68 * Math.sqrt(i / (ordered.length - 1));
    homes.set(note.id, {
      x: 0.5 + Math.cos(angle) * r * 0.455,
      y: 0.5 + Math.sin(angle) * r * 0.435,
    });
  });
  const pts = [...homes.values()];
  for (let iter = 0; iter < 120; iter++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].x - pts[i].x;
        const dy = (pts[j].y - pts[i].y) * 1.45;
        const d = Math.hypot(dx, dy) || 0.0001;
        const min = 0.121;
        if (d < min) {
          const push = ((min - d) / d) * 0.5;
          pts[i].x -= dx * push;
          pts[i].y -= (dy / 1.45) * push;
          pts[j].x += dx * push;
          pts[j].y += (dy / 1.45) * push;
        }
      }
    }
    for (const p of pts) {
      const dx = p.x - 0.5;
      const dy = (p.y - 0.5) * 1.45;
      const d = Math.hypot(dx, dy) || 0.0001;
      if (d < 0.135) {
        p.x = 0.5 + (dx / d) * 0.135;
        p.y = 0.5 + (dy / 1.45 / d) * 0.135;
      }
      p.x = Math.min(0.94, Math.max(0.06, p.x));
      p.y = Math.min(0.92, Math.max(0.08, p.y));
    }
  }
  return homes;
})();

const THREADS: Array<[string, string]> = (() => {
  const seen = new Set<string>();
  const threads: Array<[string, string]> = [];
  for (const note of CATALOG) {
    for (const rel of note.related) {
      const key = [note.id, rel].sort().join('|');
      if (!seen.has(key)) {
        seen.add(key);
        threads.push([note.id, rel]);
      }
    }
  }
  return threads;
})();

const PHASE = new Map(CATALOG.map((note, i) => [note.id, i * 1.7]));

export function Constellation(props: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<Vec>({ x: 960, y: 620 });
  const [positions, setPositions] = useState<Map<string, Vec>>(
    () => new Map(CATALOG.map((n) => [n.id, { ...HOMES.get(n.id)! }])),
  );
  const physics = useRef(
    new Map(
      CATALOG.map((n) => [
        n.id,
        { pos: { ...HOMES.get(n.id)! }, vel: { x: 0, y: 0 } },
      ]),
    ),
  );
  const cursor = useRef<Vec | null>(null);
  const particles = useRef<Particle[]>([]);
  const rings = useRef<Array<{ t: number }>>([]);
  const propsRef = useRef(props);
  propsRef.current = props;
  const prevLit = useRef<Set<string>>(new Set());
  const reduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  /* stage sizing */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      setSize({ x: rect.width, y: rect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /* pulses leave the hub for every newly lit note, staggered */
  useEffect(() => {
    if (reduced) return;
    const fresh = [...props.litIds].filter((id) => !prevLit.current.has(id));
    fresh.forEach((id, i) => {
      const target = physics.current.get(id)?.pos;
      if (!target) return;
      particles.current.push({
        from: { x: 0.5, y: 0.5 },
        to: { ...target },
        t: 0,
        speed: 0.011,
        delay: i * 7,
      });
    });
    prevLit.current = new Set(props.litIds);
  }, [props.litIds, reduced]);

  /* the field loop: physics + canvas */
  useEffect(() => {
    let raf = 0;
    let frame = 0;
    const tick = () => {
      frame += 1;
      const p = propsRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const { x: w, y: h } = size;
      const time = performance.now() / 1000;

      /* physics: spring home, drift, cursor gravity, lit pull */
      const next = new Map<string, Vec>();
      for (const note of CATALOG) {
        const body = physics.current.get(note.id)!;
        const home = HOMES.get(note.id)!;
        let tx = home.x;
        let ty = home.y;
        if (!reduced) {
          const phase = PHASE.get(note.id)!;
          tx += Math.sin(time * 0.32 + phase) * 0.0045;
          ty += Math.cos(time * 0.27 + phase * 1.3) * 0.0055;
          if (cursor.current) {
            const dx = body.pos.x - cursor.current.x;
            const dy = (body.pos.y - cursor.current.y) * (w / Math.max(h, 1));
            const d = Math.hypot(dx, dy);
            if (d < 0.16 && d > 0.0001) {
              const force = ((0.16 - d) / 0.16) * 0.028;
              tx += (dx / d) * force;
              ty += (dy / d) * force * (h / Math.max(w, 1));
            }
          }
          if (p.readingId === note.id) {
            tx += (0.5 - tx) * 0.16;
            ty += (0.5 - ty) * 0.16;
          } else if (p.litIds.has(note.id)) {
            tx += (0.5 - tx) * 0.05;
            ty += (0.5 - ty) * 0.05;
          }
          body.vel.x = (body.vel.x + (tx - body.pos.x) * 0.045) * 0.82;
          body.vel.y = (body.vel.y + (ty - body.pos.y) * 0.045) * 0.82;
          body.pos.x += body.vel.x;
          body.pos.y += body.vel.y;
        } else {
          body.pos = { ...home };
        }
        next.set(note.id, { ...body.pos });
      }
      setPositions(next);

      if (canvas && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== Math.round(w * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const px = (v: Vec): Vec => ({ x: v.x * w, y: v.y * h });
        const hub = px({ x: 0.5, y: 0.5 });

        /* scan rings while searching */
        if (p.scanning && !reduced && frame % 42 === 0) rings.current.push({ t: 0 });
        rings.current = rings.current.filter((ring) => ring.t < 1);
        for (const ring of rings.current) {
          ring.t += 0.008;
          ctx.beginPath();
          ctx.arc(hub.x, hub.y, ring.t * Math.max(w, h) * 0.62, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 92, 26, ${(1 - ring.t) * 0.35})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        /* threads */
        for (const [a, b] of THREADS) {
          const pa = px(next.get(a)!);
          const pb = px(next.get(b)!);
          const bothLit = p.litIds.has(a) && p.litIds.has(b);
          const selectedThread =
            (p.selected.id === a && p.relatedIds.has(b)) ||
            (p.selected.id === b && p.relatedIds.has(a));
          const dimmed =
            p.filterMatches && (!p.filterMatches.has(a) || !p.filterMatches.has(b));
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          if (bothLit) {
            ctx.strokeStyle = 'rgba(255, 92, 26, 0.75)';
            ctx.lineWidth = 1.6;
          } else if (selectedThread) {
            ctx.strokeStyle = 'rgba(236, 231, 219, 0.55)';
            ctx.lineWidth = 1.2;
          } else {
            ctx.strokeStyle = dimmed
              ? 'rgba(236, 231, 219, 0.04)'
              : 'rgba(236, 231, 219, 0.13)';
            ctx.lineWidth = 1;
          }
          ctx.stroke();
        }

        /* hub spokes to lit notes */
        for (const id of p.litIds) {
          const target = next.get(id);
          if (!target) continue;
          const pt = px(target);
          ctx.beginPath();
          ctx.moveTo(hub.x, hub.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.strokeStyle =
            p.readingId === id ? 'rgba(255, 92, 26, 0.85)' : 'rgba(255, 92, 26, 0.3)';
          ctx.lineWidth = p.readingId === id ? 1.8 : 1;
          ctx.stroke();
        }

        /* pulses travelling hub → node */
        particles.current = particles.current.filter((particle) => particle.t < 1);
        for (const particle of particles.current) {
          if (particle.delay > 0) {
            particle.delay -= 1;
            continue;
          }
          particle.t += particle.speed;
          const eased = 1 - Math.pow(1 - Math.min(particle.t, 1), 3);
          const pos = px({
            x: particle.from.x + (particle.to.x - particle.from.x) * eased,
            y: particle.from.y + (particle.to.y - particle.from.y) * eased,
          });
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 3.4, 0, Math.PI * 2);
          ctx.fillStyle = '#ff5c1a';
          ctx.shadowColor = '#ff5c1a';
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        /* searching: stray pulses wander the threads */
        if (p.scanning && !reduced && frame % 16 === 0) {
          const [a, b] = THREADS[Math.floor(Math.random() * THREADS.length)];
          particles.current.push({
            from: { ...next.get(a)! },
            to: { ...next.get(b)! },
            t: 0,
            speed: 0.02,
            delay: 0,
          });
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [size, reduced]);

  return (
    <div
      className={props.scanning ? 'sky is-scanning' : 'sky'}
      ref={stageRef}
      onPointerMove={(event) => {
        const rect = stageRef.current?.getBoundingClientRect();
        if (!rect) return;
        cursor.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
        };
      }}
      onPointerLeave={() => {
        cursor.current = null;
      }}
    >
      <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />
      <div className={props.hubLive ? 'hub is-live' : 'hub'} aria-hidden="true">
        <span className="hub-ring" />
        <span className="hub-label">{props.hubLabel}</span>
      </div>
      {CATALOG.map((note, index) => {
        const pos = positions.get(note.id) ?? HOMES.get(note.id)!;
        const classes = ['node'];
        if (props.litIds.has(note.id)) classes.push('is-lit');
        if (props.readingId === note.id) classes.push('is-reading');
        if (props.selected.id === note.id) classes.push('is-selected');
        if (props.relatedIds.has(note.id) && props.selected.id !== note.id)
          classes.push('is-related');
        if (props.hoverId === note.id) classes.push('is-hovered');
        if (props.filterMatches && !props.filterMatches.has(note.id))
          classes.push('is-dimmed');
        if (pos.x > 0.78) classes.push('label-left');
        return (
          <button
            key={note.id}
            type="button"
            data-note={note.id}
            className={classes.join(' ')}
            style={{
              left: `${pos.x * 100}%`,
              top: `${pos.y * 100}%`,
              animationDelay: `${index * 45}ms`,
            }}
            aria-current={props.selected.id === note.id ? 'true' : undefined}
            aria-label={`${note.id}, ${note.title}`}
            onClick={() => props.onSelect(note)}
            onMouseEnter={() => props.onHover(note.id)}
            onMouseLeave={() => props.onHover(null)}
            onFocus={() => props.onHover(note.id)}
            onBlur={() => props.onHover(null)}
          >
            <span className="node-dot" aria-hidden="true" />
            <span className="node-label">
              <span className="node-id">{note.id}</span>
              <span className="node-title">{note.title}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
