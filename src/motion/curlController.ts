// Imperative page-curl engine (no React). Owns the overlay layers; never transforms or
// clips the live page, so inputs inside it keep working normally.
import type { TurnDirection } from '../contracts.ts';
import { computeFold, constrain, easeInOutCubic, easeOutCubic, polygon, type Vec } from './geometry.ts';
import { makeSnapshot } from './snapshot.ts';

export interface CurlElements {
  root: HTMLElement;
  live: HTMLElement;
  /** Flat part of the turning sheet (page minus lifted corner). */
  cover: HTMLElement;
  coverSlot: HTMLElement;
  /** Area uncovered by the lifted corner (what lies underneath). */
  reveal: HTMLElement;
  revealSlot: HTMLElement;
  uFrame: HTMLElement;
  uShade: HTMLElement;
  /** Back side of the sheet. */
  flap: HTMLElement;
  fFrame: HTMLElement;
  fShade: HTMLElement;
}

export interface CurlCallbacks {
  getForwardCommit(): (() => void) | null;
  getBackwardCommit(): (() => void) | null;
  /** Called right before the App commit runs (used to move focus after the page swap). */
  beforeCommit(): void;
}

type Mode = 'idle' | 'drag-fwd' | 'drag-bwd' | 'anim';
type Fill = 'none' | 'paper' | 'snapshot';
type Zone = 'fwd' | 'bwd';

export const CURL = {
  hint: 20,
  hintHover: 38,
  commitRatio: 0.3,
  /** px per ms */
  flick: 0.35,
  flickMinPx: 20,
  tapSlop: 6,
  tapMs: 450,
  turnMs: 760,
  settleMs: 340,
} as const;

interface Drag {
  zone: Zone;
  id: number;
  el: HTMLElement;
  rect: DOMRect;
  sx: number;
  sy: number;
  /** resting corner position (px) at drag start (forward) */
  ox: number;
  oy: number;
  x: number;
  y: number;
  t0: number;
  moved: boolean;
  samples: { x: number; t: number }[];
}

const FULL_FWD: Vec = { x: -1, y: 1 };
const FLAT: Vec = { x: 1, y: 1 };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function once(fn: () => void): () => void {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    fn();
  };
}

export class CurlController {
  private mode: Mode = 'idle';
  private w = 0;
  private h = 0;
  /** dragged corner, normalized to page size (1,1 = flat) */
  private p: Vec = { ...FLAT };
  private hint: number = CURL.hint;
  private fwdAvailable = true;
  private raf = 0;
  private drag: Drag | null = null;
  private el: CurlElements;
  private cb: CurlCallbacks;

  constructor(el: CurlElements, cb: CurlCallbacks) {
    this.el = el;
    this.cb = cb;
    this.setFill(this.el.reveal, this.el.revealSlot, 'paper');
    this.setFill(this.el.cover, this.el.coverSlot, 'none');
    this.measure();
    this.showRest();
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.drag = null;
    this.mode = 'idle';
  }

  isBusy(): boolean {
    return this.mode !== 'idle';
  }

  resize(): void {
    this.measure();
    if (this.mode === 'idle') this.showRest();
    else this.draw();
  }

  setForwardAvailable(v: boolean): void {
    this.fwdAvailable = v;
    this.el.root.classList.toggle('has-forward', v);
    if (this.mode === 'idle') this.showRest();
  }

  // ------------------------------------------------------------------ public turn
  turn(direction: TurnDirection, onCommit: () => void): void {
    if (this.mode !== 'idle') return; // busy → ignore (no duplicate commits)
    const commit = once(onCommit);
    this.measure();
    if (prefersReducedMotion() || this.w <= 0 || this.h <= 0) {
      this.cb.beforeCommit();
      commit();
      this.showRest();
      return;
    }
    if (direction === 'forward') {
      this.startForwardTurn(commit, CURL.turnMs, 0.22, easeInOutCubic);
    } else {
      this.p = { ...FULL_FWD };
      this.startBackwardTurn(commit, CURL.turnMs, 0.22, easeInOutCubic);
    }
  }

  cancel(): void {
    if (this.drag) this.finishDrag(true);
  }

  // ------------------------------------------------------------------ pointer
  pointerDown(e: PointerEvent, zone: Zone, el: HTMLElement): void {
    if (this.mode !== 'idle' || e.button > 0 || !e.isPrimary) return;
    e.preventDefault();
    this.measure();
    if (this.w <= 0 || this.h <= 0) return;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* capture not available */
    }
    const rect = this.el.root.getBoundingClientRect();
    const { x, y } = this.local(e, rect);
    const rest = this.restPx();
    this.drag = {
      zone,
      id: e.pointerId,
      el,
      rect,
      sx: x,
      sy: y,
      ox: rest.x,
      oy: rest.y,
      x,
      y,
      t0: performance.now(),
      moved: false,
      samples: [{ x, t: performance.now() }],
    };
    this.enterBusy(zone === 'fwd' ? 'drag-fwd' : 'drag-bwd');
    if (zone === 'fwd') {
      this.setFill(this.el.reveal, this.el.revealSlot, 'paper');
      this.setFill(this.el.cover, this.el.coverSlot, 'none');
    } else {
      // previous page's front is not rendered yet → blank paper until commit
      this.setFill(this.el.reveal, this.el.revealSlot, 'none');
      this.setFill(this.el.cover, this.el.coverSlot, 'paper');
      this.p = { ...FULL_FWD };
    }
    this.draw();
  }

  pointerMove(e: PointerEvent): void {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    const { x, y } = this.local(e, d.rect);
    d.x = x;
    d.y = y;
    const now = performance.now();
    d.samples.push({ x, t: now });
    while (d.samples.length > 2 && now - d.samples[0].t > 120) d.samples.shift();
    if (!d.moved && Math.hypot(x - d.sx, y - d.sy) > CURL.tapSlop) d.moved = true;
    if (!d.moved) return;
    if (d.zone === 'fwd') {
      this.p = { x: (d.ox + (x - d.sx)) / this.w, y: (d.oy + (y - d.sy)) / this.h };
    } else {
      const dx = Math.max(0, x - d.sx);
      this.p = { x: (-this.w + 2 * dx) / this.w, y: (this.h + (y - d.sy)) / this.h };
    }
    this.draw();
  }

  pointerUp(e: PointerEvent, cancelled: boolean): void {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.finishDrag(cancelled);
  }

  pointerEnter(e: PointerEvent): void {
    if (e.pointerType !== 'mouse' || this.mode !== 'idle') return;
    this.hint = CURL.hintHover;
    this.el.root.classList.add('is-hinting');
    this.showRest();
  }

  pointerLeave(e: PointerEvent): void {
    if (e.pointerType !== 'mouse') return;
    this.hint = CURL.hint;
    if (this.mode !== 'idle') return;
    this.el.root.classList.add('is-hinting');
    this.showRest();
  }

  // ------------------------------------------------------------------ internals
  private finishDrag(cancelled: boolean): void {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    try {
      if (d.el.hasPointerCapture(d.id)) d.el.releasePointerCapture(d.id);
    } catch {
      /* element may be gone */
    }
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const dt = last.t - first.t;
    const vx = dt > 0 ? (last.x - first.x) / dt : 0;
    const tap = !d.moved && performance.now() - d.t0 < CURL.tapMs;

    if (d.zone === 'fwd') {
      if (cancelled) return this.settle(() => this.restN());
      if (tap) {
        const c = this.cb.getForwardCommit();
        return c ? this.startForwardTurn(once(c), CURL.turnMs, 0.2, easeInOutCubic) : this.bounce();
      }
      const px = constrain({ x: this.p.x * this.w, y: this.p.y * this.h }, this.w, this.h);
      const progress = (this.w - px.x) / this.w;
      const wanted = progress >= CURL.commitRatio || (vx < -CURL.flick && d.sx - d.x > CURL.flickMinPx);
      const c = wanted ? this.cb.getForwardCommit() : null;
      if (!c) return this.settle(() => this.restN());
      const remaining = Math.max(0, Math.min(1, (this.p.x - FULL_FWD.x) / 2));
      return this.startForwardTurn(once(c), Math.max(260, CURL.turnMs * remaining), 0.06, easeOutCubic);
    }

    // backward
    if (cancelled) return this.settle(() => FULL_FWD);
    if (tap) {
      const c = this.cb.getBackwardCommit();
      if (!c) return this.settle(() => FULL_FWD);
      this.p = { ...FULL_FWD };
      return this.startBackwardTurn(once(c), CURL.turnMs, 0.22, easeInOutCubic);
    }
    const dx = Math.max(0, d.x - d.sx);
    const wanted = dx / this.w >= CURL.commitRatio || (vx > CURL.flick && dx > CURL.flickMinPx);
    const c = wanted ? this.cb.getBackwardCommit() : null;
    if (!c) return this.settle(() => FULL_FWD);
    const remaining = Math.max(0, Math.min(1, (1 - this.p.x) / 2));
    this.startBackwardTurn(once(c), Math.max(260, CURL.turnMs * remaining), 0.06, easeOutCubic);
  }

  /** Old page (snapshot) curls away from the bottom-right corner; new live page shows underneath. */
  private startForwardTurn(commit: () => void, ms: number, lift: number, ease: (t: number) => number): void {
    this.enterBusy('anim');
    const snap = makeSnapshot(this.el.live);
    this.setFill(this.el.cover, this.el.coverSlot, 'snapshot', snap);
    this.setFill(this.el.reveal, this.el.revealSlot, 'none');
    this.draw();
    this.cb.beforeCommit();
    commit();
    this.animate(() => FULL_FWD, ms, lift, ease, () => this.toIdle());
  }

  /** New (previous) live page uncurls back over a snapshot of the old page. */
  private startBackwardTurn(commit: () => void, ms: number, lift: number, ease: (t: number) => number): void {
    this.enterBusy('anim');
    const snap = makeSnapshot(this.el.live);
    this.setFill(this.el.reveal, this.el.revealSlot, 'snapshot', snap);
    this.setFill(this.el.cover, this.el.coverSlot, 'none');
    this.draw();
    this.cb.beforeCommit();
    commit();
    this.animate(() => this.restN(), ms, lift, ease, () => this.toIdle());
  }

  private settle(target: () => Vec): void {
    this.enterBusy('anim');
    this.animate(target, CURL.settleMs, 0, easeOutCubic, () => this.toIdle());
  }

  /** Forward not allowed: small peel and settle back (no commit). */
  private bounce(): void {
    this.enterBusy('anim');
    const peek = (): Vec => ({ x: (this.w - 72) / this.w, y: (this.h - 60) / this.h });
    this.animate(peek, 160, 0, easeOutCubic, () =>
      this.animate(() => this.restN(), 260, 0, easeInOutCubic, () => this.toIdle()),
    );
  }

  private animate(target: () => Vec, ms: number, lift: number, ease: (t: number) => number, done: () => void): void {
    cancelAnimationFrame(this.raf);
    const from = { ...this.p };
    if (ms <= 0 || prefersReducedMotion()) {
      this.p = target();
      this.draw();
      done();
      return;
    }
    const t0 = performance.now();
    const step = () => {
      const now = performance.now();
      const t = Math.max(0, Math.min(1, (now - t0) / ms));
      const k = ease(t);
      const to = target();
      this.p = {
        x: from.x + (to.x - from.x) * k,
        y: from.y + (to.y - from.y) * k - lift * Math.sin(Math.PI * k),
      };
      this.draw();
      if (t < 1) this.raf = requestAnimationFrame(step);
      else done();
    };
    this.raf = requestAnimationFrame(step);
  }

  private enterBusy(mode: Mode): void {
    this.mode = mode;
    this.el.root.classList.remove('is-hinting');
    this.el.root.classList.add('is-busy');
  }

  private toIdle(): void {
    cancelAnimationFrame(this.raf);
    this.mode = 'idle';
    this.setFill(this.el.cover, this.el.coverSlot, 'none');
    this.setFill(this.el.reveal, this.el.revealSlot, 'paper');
    this.el.root.classList.remove('is-busy');
    this.showRest();
  }

  private showRest(): void {
    this.p = this.fwdAvailable ? this.restN() : { ...FLAT };
    this.draw();
  }

  private restPx(): Vec {
    return this.fwdAvailable ? { x: this.w - this.hint, y: this.h - this.hint * 0.9 } : { x: this.w, y: this.h };
  }

  private restN(): Vec {
    if (!this.w || !this.h) return { ...FLAT };
    const r = this.restPx();
    return { x: r.x / this.w, y: r.y / this.h };
  }

  private measure(): void {
    this.w = this.el.root.clientWidth;
    this.h = this.el.root.clientHeight;
  }

  private local(e: PointerEvent, rect: DOMRect): Vec {
    const sx = rect.width ? this.w / rect.width : 1;
    const sy = rect.height ? this.h / rect.height : 1;
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  }

  private setFill(layer: HTMLElement, slot: HTMLElement, fill: Fill, snap?: HTMLElement): void {
    slot.replaceChildren(...(fill === 'snapshot' && snap ? [snap] : []));
    layer.dataset.fill = fill;
  }

  private draw(): void {
    const { w, h, el } = this;
    const fold = w > 0 && h > 0 ? computeFold(constrain({ x: this.p.x * w, y: this.p.y * h }, w, h), w, h) : null;
    el.root.classList.toggle('is-folded', !!fold);
    if (!fold) return;
    el.reveal.style.clipPath = polygon(fold.lifted);
    el.cover.style.clipPath = polygon(fold.flat);
    el.flap.style.clipPath = polygon(fold.flap);
    const frame = `translate(${fold.m.x.toFixed(2)}px, ${fold.m.y.toFixed(2)}px) rotate(${fold.angle.toFixed(4)}rad)`;
    el.uFrame.style.transform = frame;
    el.fFrame.style.transform = frame;
    const progress = Math.min(1, fold.depth / w);
    // shadow cast on what lies underneath, strongest at the fold
    const under = Math.max(4, Math.min(w * 0.2, fold.depth * 0.7));
    el.uShade.style.transform = `scaleX(${(under / 100).toFixed(4)})`;
    const fadeIn = Math.min(1, fold.depth / 36);
    const fadeOut = progress > 0.8 ? Math.max(0, (1 - progress) / 0.2) : 1;
    el.uShade.style.opacity = (fadeIn * fadeOut).toFixed(3);
    // curvature shading across the back of the sheet (fold → corner)
    el.fShade.style.transform = `scaleX(${(fold.depth / 100).toFixed(4)})`;
  }
}
