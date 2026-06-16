import type { Chakra } from '@/types';
import { lerp, easeOut, clamp, dpr } from '@/lib/math';

interface OrbAnim {
  expand: number;
  dim: number;
  ring: number;
  bodyGlow: number;
  /** Per-orb shimmer seed so cores breathe out of phase. */
  seed: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
  rgb: string;
  wig: number;
}

interface OrbLayout {
  x: number;
  y: number;
  baseRadius: number;
}

interface DrawnOrb {
  x: number;
  y: number;
  radius: number;
}

export interface MandalaSceneState {
  /** Pointer position normalised 0..1 — drives parallax. */
  pointerX: number;
  pointerY: number;
  breatheMode: boolean;
  /** Index of the currently focused chakra, or -1. */
  focusIdx: number;
  /** True while the immersive layer is open (dims the mandala). */
  immersiveOpen: boolean;
}

/**
 * The living Mandala. Owns its own canvas, layout, particle system and
 * per-orb animation state. The React layer feeds it a small mutable
 * state object each frame and asks it to render — keeping React out of
 * the 60fps hot path entirely.
 *
 * Visual upgrades over the v4 prototype:
 *  - Larger, more luminous orbs with a layered halo + outer bloom.
 *  - A soft volumetric "aura" gradient behind the whole column.
 *  - Hover-reactive lift: the orb nearest the pointer breathes brighter.
 *  - Smoother dashed orbital rings with additive glow.
 */
export class MandalaScene {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private chakras: Chakra[];
  private layout: OrbLayout[] = [];
  private drawn: DrawnOrb[] = [];
  private orbs: OrbAnim[];
  private particles: Particle[] = [];

  private W = 0;
  private H = 0;
  private DPR = 1;
  private time = 0;
  private kundPhase = 0;
  /** Index of the orb the pointer is hovering nearest (-1 if none). */
  private hoverIdx = -1;

  constructor(canvas: HTMLCanvasElement, chakras: Chakra[]) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.chakras = chakras;
    this.orbs = chakras.map(() => ({
      expand: 0,
      dim: 0,
      ring: Math.random() * Math.PI * 2,
      bodyGlow: 0,
      seed: Math.random() * Math.PI * 2,
    }));
  }

  resize(): void {
    this.DPR = dpr();
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.canvas.width = this.W * this.DPR;
    this.canvas.height = this.H * this.DPR;
    this.canvas.style.width = `${this.W}px`;
    this.canvas.style.height = `${this.H}px`;
    this.ctx.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
    this.computeLayout();
  }

  private computeLayout(): void {
    const { W, H } = this;
    const cx = W / 2;
    const top = H * 0.11;
    const bottom = H * 0.84;
    const span = bottom - top;
    const br = Math.max(24, Math.min(W, H) * 0.052);
    const n = this.chakras.length;
    this.layout = this.chakras.map((_, i) => {
      const t = i / (n - 1);
      return { x: cx, y: bottom - t * span, baseRadius: br };
    });
  }

  /** Layout positions so the React hit-area overlay can mirror them. */
  getLayout(): OrbLayout[] {
    return this.layout;
  }

  getDrawn(idx: number): DrawnOrb | undefined {
    return this.drawn[idx];
  }

  /** Nearest orb index to a given client Y — used for column drag. */
  nearestToY(clientY: number): number {
    let best = -1;
    let bd = Infinity;
    this.layout.forEach((p, i) => {
      const d = Math.abs(p.y - clientY);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  }

  setHover(idx: number): void {
    this.hoverIdx = idx;
  }

  spawnWisps(cx: number, cy: number, rgb: string, n = 22): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.12 + Math.random() * 0.55;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (0.1 + Math.random() * 0.2),
        life: 1,
        decay: 0.002 + Math.random() * 0.003,
        size: 1.5 + Math.random() * 3,
        rgb,
        wig: (Math.random() - 0.5) * 0.04,
      });
    }
  }

  /** Pulse the body-glow on the silhouette at a chakra's location. */
  pulseBodyGlow(idx: number): void {
    const o = this.orbs[idx];
    if (o) o.bodyGlow = 1;
  }

  // ── Main render ──────────────────────────────────────────────
  render(dt: number, state: MandalaSceneState): void {
    this.time += dt;
    this.drawBackground();
    this.drawAura(state);
    this.drawSilhouette(state);
    this.drawKundalini(state);
    this.chakras.forEach((c, i) => this.drawOrb(c, i, state));
    this.drawParticles();
  }

  private drawBackground(): void {
    const { ctx, W, H } = this;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0e1230');
    g.addColorStop(0.5, '#090b1c');
    g.addColorStop(1, '#03040c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Slow sacred geometry rotating far behind everything.
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(this.time * 0.000035);
    ctx.strokeStyle = 'rgba(255,255,255,.022)';
    ctx.lineWidth = 0.8;
    const mx = Math.max(W, H) * 0.62;
    for (let r = mx; r > 0; r -= mx / 6) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.018)';
    this.poly(0, 0, mx * 0.52, 3, this.time * 0.000025);
    this.poly(0, 0, mx * 0.52, 3, Math.PI - this.time * 0.000025);
    ctx.restore();
  }

  private poly(cx: number, cy: number, r: number, s: number, rot: number): void {
    const { ctx } = this;
    ctx.beginPath();
    for (let i = 0; i <= s; i++) {
      const a = rot + (i / s) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  /**
   * NEW: a faint vertical aura that blooms behind the whole column,
   * tinted by whichever chakra is in focus. Gives the mandala a sense
   * of depth and "energetic body" the flat v4 lacked.
   */
  private drawAura(state: MandalaSceneState): void {
    const { ctx, W } = this;
    const top = this.layout[this.layout.length - 1];
    const bottom = this.layout[0];
    if (!top || !bottom) return;
    const cx = W / 2;
    const focus = state.focusIdx >= 0 ? this.chakras[state.focusIdx] : null;
    const [r, g, b] = focus ? focus.rgb : [150, 150, 210];
    const intensity = focus ? 0.12 : 0.05;
    const grad = ctx.createRadialGradient(
      cx,
      (top.y + bottom.y) / 2,
      0,
      cx,
      (top.y + bottom.y) / 2,
      Math.min(W * 0.6, (bottom.y - top.y) * 0.9),
    );
    grad.addColorStop(0, `rgba(${r},${g},${b},${intensity})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.save();
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, this.H);
    ctx.restore();
  }

  private drawSilhouette(state: MandalaSceneState): void {
    const top = this.layout[this.layout.length - 1];
    const base = this.layout[0];
    if (!top || !base) return;
    const { ctx, W } = this;
    const cx = W / 2;
    const ct = top.y;
    const cb = base.y;
    const th = cb - ct;
    const figH = th * 1.18;
    const figTop = ct - th * 0.07;
    const hr2 = figH * 0.075;
    const sY = figTop + hr2 * 2.4;
    const sW = figH * 0.22;
    const hipY = figTop + figH * 0.54;
    const hipW = figH * 0.18;
    const fY = figTop + figH;
    const ba = state.immersiveOpen ? 0.035 : 0.045;

    ctx.save();
    const bg = ctx.createLinearGradient(cx, figTop, cx, fY);
    bg.addColorStop(0, `rgba(180,190,255,${ba * 0.6})`);
    bg.addColorStop(0.35, `rgba(160,180,255,${ba})`);
    bg.addColorStop(0.65, `rgba(140,160,220,${ba * 0.9})`);
    bg.addColorStop(1, `rgba(120,140,200,${ba * 0.5})`);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, figTop + hr2, hr2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - sW * 0.5, sY);
    ctx.bezierCurveTo(cx - sW * 0.55, sY + figH * 0.06, cx - hipW * 0.55, hipY - figH * 0.06, cx - hipW * 0.5, hipY);
    ctx.bezierCurveTo(cx - hipW * 0.52, hipY + figH * 0.12, cx - figH * 0.065, fY - figH * 0.06, cx - figH * 0.065, fY);
    ctx.lineTo(cx + figH * 0.065, fY);
    ctx.bezierCurveTo(cx + figH * 0.065, fY - figH * 0.06, cx + hipW * 0.52, hipY + figH * 0.12, cx + hipW * 0.5, hipY);
    ctx.bezierCurveTo(cx + hipW * 0.55, hipY - figH * 0.06, cx + sW * 0.55, sY + figH * 0.06, cx + sW * 0.5, sY);
    ctx.bezierCurveTo(cx + sW * 0.25, sY - figH * 0.04, cx + figH * 0.04, figTop + hr2 * 2.1, cx, figTop + hr2 * 2.1);
    ctx.bezierCurveTo(cx - figH * 0.04, figTop + hr2 * 2.1, cx - sW * 0.25, sY - figH * 0.04, cx - sW * 0.5, sY);
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();

    this.chakras.forEach((c, i) => {
      const an = this.orbs[i];
      an.bodyGlow = lerp(an.bodyGlow, 0, 0.04);
      if (an.bodyGlow < 0.004) return;
      const gy = figTop + figH * (1 - c.bodyFraction);
      const [r, g, b] = c.rgb;
      const gs = figH * 0.18;
      const sg = ctx.createRadialGradient(cx, gy, 0, cx, gy, gs);
      sg.addColorStop(0, `rgba(${r},${g},${b},${an.bodyGlow * 0.5})`);
      sg.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, gy, gs, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  private drawKundalini(state: MandalaSceneState): void {
    const top = this.layout[this.layout.length - 1];
    const base = this.layout[0];
    if (!top || !base) return;
    const { ctx, W } = this;
    const cx = top.x;
    const ct = top.y;
    const cb = base.y;
    const ch = cb - ct;
    const n = this.chakras.length;
    const sp = state.breatheMode ? 0.0006 : 0.00035;
    this.kundPhase += sp * 16;

    const sg = ctx.createLinearGradient(cx, ct - 40, cx, cb + 40);
    this.chakras
      .slice()
      .reverse()
      .forEach((c, i) => sg.addColorStop(i / (n - 1), `rgba(${c.rgb.join(',')},0.24)`));
    ctx.save();
    ctx.strokeStyle = sg;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(255,255,255,.08)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(cx, ct - 60);
    ctx.lineTo(cx, cb + 60);
    ctx.stroke();
    ctx.restore();

    const amp = Math.min(W * 0.06, 34);
    for (let sd = -1; sd <= 1; sd += 2) {
      ctx.save();
      for (let s = 0; s < 80; s++) {
        const t0 = s / 80;
        const t1 = (s + 1) / 80;
        const y0 = cb - t0 * ch;
        const y1 = cb - t1 * ch;
        const x0 = cx + sd * amp * Math.sin(this.kundPhase + t0 * Math.PI * 4);
        const x1 = cx + sd * amp * Math.sin(this.kundPhase + t1 * Math.PI * 4);
        const ct2 = t0 * (n - 1);
        const ci = Math.min(Math.floor(ct2), n - 2);
        const bl = ct2 - ci;
        const c0 = this.chakras[ci].rgb;
        const c1 = this.chakras[ci + 1].rgb;
        const r = c0[0] + (c1[0] - c0[0]) * bl;
        const g = c0[1] + (c1[1] - c0[1]) * bl;
        const b = c0[2] + (c1[2] - c0[2]) * bl;
        const pu = state.breatheMode ? 0.55 + 0.45 * Math.sin(this.time * 0.0006) : 0.55;
        ctx.strokeStyle = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${pu * 0.62})`;
        ctx.shadowColor = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${pu * 0.3})`;
        ctx.shadowBlur = 7;
        ctx.lineWidth = sd === -1 ? 1.7 : 1.2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    const pc = state.breatheMode ? 7 : 4;
    for (let p = 0; p < pc; p++) {
      const ph = (this.time * 0.00045 + p / pc) % 1;
      const py = cb - ph * ch;
      const ci = Math.floor(ph * (n - 1));
      const [pr, pg, pb] = this.chakras[Math.min(ci, n - 1)].rgb;
      const pa = Math.sin(ph * Math.PI) * 0.55;
      const ps = 2.5 + Math.sin(ph * Math.PI) * 3;
      const pd = Math.sin(this.kundPhase + p) * amp * 0.5;
      const pg2 = ctx.createRadialGradient(cx + pd, py, 0, cx + pd, py, ps * 3);
      pg2.addColorStop(0, `rgba(${pr},${pg},${pb},${pa})`);
      pg2.addColorStop(1, `rgba(${pr},${pg},${pb},0)`);
      ctx.fillStyle = pg2;
      ctx.beginPath();
      ctx.arc(cx + pd, py, ps * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawOrb(c: Chakra, i: number, state: MandalaSceneState): void {
    const pos = this.layout[i];
    if (!pos) return;
    const an = this.orbs[i];
    const { ctx, W, H } = this;
    const isActive = state.immersiveOpen && state.focusIdx === i;
    const isHover = this.hoverIdx === i && !state.immersiveOpen;

    let pulse = 0.92 + Math.sin(this.time * 0.001 + an.seed) * 0.09;
    if (state.breatheMode) pulse = 0.88 + Math.sin(this.time * 0.0005) * 0.14;
    // Hover lift: nearest orb swells subtly and brightens.
    const hoverBoost = isHover ? 0.12 : 0;

    const px = (state.pointerX - 0.5) * W;
    const py = (state.pointerY - 0.5) * H;
    const parX = px * 0.012 * (i % 2 === 0 ? 1 : -1);
    const parY = py * 0.006;

    an.expand = lerp(an.expand, isActive ? 0.18 : hoverBoost, 0.08);
    an.dim = lerp(an.dim, state.immersiveOpen && !isActive ? 0.72 : 0, 0.05);
    an.ring += (an.expand > 0.05 ? 0.006 : 0.0018) * (i % 2 === 0 ? 1 : -1);

    const ease = easeOut(clamp(an.expand / 0.18, 0, 1));
    const baseR = pos.baseRadius;
    const dR = baseR * pulse * lerp(1, 1.55, an.expand / 0.18);
    const dX = pos.x + parX;
    const dY = pos.y + parY;
    const bA = lerp(1, 0.18, an.dim);
    const gA = lerp(0.6, 0.05, an.dim) + ease * 0.2;
    const [r, g, b] = c.rgb;

    // Outer bloom (NEW) — a very wide, faint wash for luminosity.
    const bloomR = dR * (4.2 + ease * 1.6);
    const bloom = ctx.createRadialGradient(dX, dY, dR * 0.5, dX, dY, bloomR);
    bloom.addColorStop(0, `rgba(${r},${g},${b},${gA * 0.18})`);
    bloom.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.save();
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(dX, dY, bloomR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Inner halo.
    const hR = dR * (2.8 + ease * 1.2);
    const halo = ctx.createRadialGradient(dX, dY, dR * 0.4, dX, dY, hR);
    halo.addColorStop(0, `rgba(${r},${g},${b},${gA * 0.5})`);
    halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.save();
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(dX, dY, hR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Orbital ring.
    if (an.dim < 0.88) {
      const rR = dR * 1.5;
      const rA = lerp(0.26, 0.5, ease) * bA;
      ctx.save();
      ctx.strokeStyle = `rgba(${r},${g},${b},${rA})`;
      ctx.lineWidth = 0.9;
      ctx.shadowColor = `rgba(${r},${g},${b},${rA * 0.5})`;
      ctx.shadowBlur = 8;
      ctx.setLineDash([rR * 0.38, rR * 0.22, rR * 0.14, rR * 0.22]);
      ctx.lineDashOffset = -an.ring * rR;
      ctx.beginPath();
      ctx.arc(dX, dY, rR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Luminous core with off-centre highlight.
    ctx.save();
    const sh = Math.sin(this.time * 0.0014 + an.seed) * 0.12;
    const core = ctx.createRadialGradient(dX - dR * 0.3, dY - dR * 0.3, dR * 0.05, dX, dY, dR);
    core.addColorStop(
      0,
      `rgba(${Math.min(255, r + 80)},${Math.min(255, g + 80)},${Math.min(255, b + 80)},${bA})`,
    );
    core.addColorStop(0.45 + sh * 0.1, `rgba(${r},${g},${b},${bA})`);
    core.addColorStop(
      1,
      `rgba(${Math.max(0, r - 50)},${Math.max(0, g - 50)},${Math.max(0, b - 50)},${bA * 0.8})`,
    );
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(dX, dY, dR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sparks.
    if (an.dim < 0.55) {
      for (let s = 0; s < 5; s++) {
        const sa = this.time * 0.0009 * (s % 2 === 0 ? 1 : -1.3) + s * 1.4 + an.seed;
        const sr = dR * (0.28 + 0.5 * ((s + 1) / 5));
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${0.18 * bA})`;
        ctx.shadowColor = 'rgba(255,255,255,.4)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(dX + Math.cos(sa) * sr, dY + Math.sin(sa) * sr, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Bija mantra glyph at rest.
    const lA = lerp(0.22, 0, an.dim);
    if (lA > 0.01) {
      ctx.save();
      ctx.globalAlpha = lA;
      ctx.font = `${Math.round(dR * 0.8)}px 'Cormorant Garamond', serif`;
      ctx.fillStyle = `rgba(${r},${g},${b},1)`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = `rgba(${r},${g},${b},.8)`;
      ctx.shadowBlur = 10;
      ctx.fillText(c.mantraDevanagari, dX, dY);
      ctx.restore();
    }

    this.drawn[i] = { x: dX, y: dY, radius: dR };
  }

  private drawParticles(): void {
    const { ctx } = this;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx + Math.sin(this.time * 0.001 + i) * p.wig;
      p.y += p.vy;
      p.vy *= 0.993;
      p.vx *= 0.995;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      const al = p.life * 0.5;
      const r = p.size * (0.5 + p.life * 0.75);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.2);
      g.addColorStop(0, `rgba(${p.rgb},${al})`);
      g.addColorStop(1, `rgba(${p.rgb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
