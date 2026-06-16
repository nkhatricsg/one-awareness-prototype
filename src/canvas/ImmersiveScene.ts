import type { Chakra } from '@/types';
import { lerp, easeOut, dpr } from '@/lib/math';

/**
 * The featured-orb scene rendered at the top of the immersive view.
 * A single chakra, blown up large and alive: mega-halo, counter-rotating
 * rings, orbiting sparks, a faint silhouette segment, a kundalini ribbon
 * and the chakra's yantra geometry drawing on as it "enters".
 */
export class ImmersiveScene {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private chakra: Chakra;

  private W = 0;
  private H = 0;
  private DPR = 1;
  private time = 0;
  private ring = 0;
  private kundPhase = 0;
  /** 0 → 1 entry progress; reset each time a new chakra is shown. */
  private expand = 0;

  constructor(canvas: HTMLCanvasElement, chakra: Chakra) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.chakra = chakra;
  }

  setChakra(chakra: Chakra): void {
    this.chakra = chakra;
    this.expand = 0; // re-trigger the "manifesting" animation
  }

  resize(): void {
    this.DPR = dpr();
    this.W = window.innerWidth;
    this.H = this.canvas.clientHeight || Math.min(window.innerHeight * 0.5, 400);
    this.canvas.width = this.W * this.DPR;
    this.canvas.height = this.H * this.DPR;
    this.canvas.style.width = `${this.W}px`;
    this.ctx.setTransform(this.DPR, 0, 0, this.DPR, 0, 0);
  }

  render(dt: number): void {
    this.time += dt;
    this.expand = Math.min(1, this.expand + dt * 0.0014);
    this.ring += 0.011;
    this.kundPhase += dt * 0.0006;

    const { ctx, W, H, chakra } = this;
    const [r, g, b] = chakra.rgb;
    const ease = easeOut(this.expand);
    ctx.clearRect(0, 0, W, H);

    // Background bloom.
    const bl = ctx.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, W * 0.72);
    bl.addColorStop(0, `rgba(${r},${g},${b},${0.2 * ease})`);
    bl.addColorStop(0.5, `rgba(${r},${g},${b},${0.06 * ease})`);
    bl.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = bl;
    ctx.fillRect(0, 0, W, H);

    this.drawSilhouette(ease, r, g, b);
    this.drawKundalini(r, g, b);

    const cx = W / 2;
    const cy = H * 0.5;
    const oR = Math.min(W, H) * 0.17 * lerp(0.5, 1, ease);

    // Mega halo.
    const mh = ctx.createRadialGradient(cx, cy, oR * 0.3, cx, cy, oR * 4.8);
    mh.addColorStop(0, `rgba(${r},${g},${b},${0.3 * ease})`);
    mh.addColorStop(0.4, `rgba(${r},${g},${b},${0.09 * ease})`);
    mh.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = mh;
    ctx.beginPath();
    ctx.arc(cx, cy, oR * 4.8, 0, Math.PI * 2);
    ctx.fill();

    // Inner glow.
    const ig = ctx.createRadialGradient(cx, cy, oR * 0.1, cx, cy, oR * 2.3);
    ig.addColorStop(0, `rgba(${r},${g},${b},${0.72 * ease})`);
    ig.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(cx, cy, oR * 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Core.
    const sh = Math.sin(this.time * 0.0012) * 0.12;
    const co = ctx.createRadialGradient(cx - oR * 0.28, cy - oR * 0.28, oR * 0.05, cx, cy, oR);
    co.addColorStop(
      0,
      `rgba(${Math.min(255, r + 90)},${Math.min(255, g + 90)},${Math.min(255, b + 90)},${ease})`,
    );
    co.addColorStop(0.45 + sh * 0.12, `rgba(${r},${g},${b},${ease})`);
    co.addColorStop(
      1,
      `rgba(${Math.max(0, r - 40)},${Math.max(0, g - 40)},${Math.max(0, b - 40)},${ease * 0.85})`,
    );
    ctx.fillStyle = co;
    ctx.beginPath();
    ctx.arc(cx, cy, oR, 0, Math.PI * 2);
    ctx.fill();

    // Two counter-rotating dashed rings.
    const rR = oR * 1.68;
    ctx.save();
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.58 * ease})`;
    ctx.lineWidth = 1.4;
    ctx.shadowColor = `rgba(${r},${g},${b},.5)`;
    ctx.shadowBlur = 14;
    ctx.setLineDash([rR * 0.38, rR * 0.22, rR * 0.14, rR * 0.22]);
    ctx.lineDashOffset = -this.ring * rR;
    ctx.beginPath();
    ctx.arc(cx, cy, rR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.22 * ease})`;
    ctx.lineWidth = 0.8;
    ctx.setLineDash([rR * 0.55, rR * 0.45]);
    ctx.lineDashOffset = this.ring * rR * 0.6;
    ctx.beginPath();
    ctx.arc(cx, cy, rR * 1.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Orbiting sparks.
    for (let s = 0; s < 10; s++) {
      const sa = this.time * 0.00085 * (s % 2 === 0 ? 1 : -1.4) + s * 0.65;
      const sr = oR * (0.3 + 0.6 * ((s + 1) / 10));
      ctx.save();
      ctx.fillStyle = `rgba(255,255,255,${0.28 * ease})`;
      ctx.shadowColor = 'rgba(255,255,255,.6)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (ease > 0.25) this.drawYantra(cx, cy, oR, ease, r, g, b);

    // Mantra glyph.
    const mA = lerp(0, 0.62, ease);
    if (mA > 0.01) {
      ctx.save();
      ctx.globalAlpha = mA;
      ctx.font = `${Math.round(oR * 0.92)}px 'Cormorant Garamond', serif`;
      ctx.fillStyle = `rgba(${r},${g},${b},.9)`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = `rgba(${r},${g},${b},.8)`;
      ctx.shadowBlur = 18;
      ctx.fillText(chakra.mantraDevanagari, cx, cy);
      ctx.restore();
    }
  }

  private drawSilhouette(ease: number, r: number, g: number, b: number): void {
    const { ctx, W, H, chakra } = this;
    const cx = W / 2;
    const figH = H * 1.45;
    const figTop = -figH * 0.08;
    const hR = figH * 0.065;
    const sY = figTop + hR * 2.4;
    const sW = figH * 0.22;
    const hipY = figTop + figH * 0.54;
    const hipW = figH * 0.18;
    const fY = figTop + figH;
    const a = 0.065 * ease;
    const bg = ctx.createLinearGradient(cx, figTop, cx, fY);
    bg.addColorStop(0, `rgba(180,190,255,${a * 0.5})`);
    bg.addColorStop(0.5, `rgba(160,180,255,${a})`);
    bg.addColorStop(1, `rgba(120,140,200,${a * 0.4})`);
    ctx.save();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, figTop + hR, hR, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - sW * 0.5, sY);
    ctx.bezierCurveTo(cx - sW * 0.55, sY + figH * 0.06, cx - hipW * 0.55, hipY - figH * 0.06, cx - hipW * 0.5, hipY);
    ctx.bezierCurveTo(cx - hipW * 0.52, hipY + figH * 0.12, cx - figH * 0.06, fY - figH * 0.06, cx - figH * 0.06, fY);
    ctx.lineTo(cx + figH * 0.06, fY);
    ctx.bezierCurveTo(cx + figH * 0.06, fY - figH * 0.06, cx + hipW * 0.52, hipY + figH * 0.12, cx + hipW * 0.5, hipY);
    ctx.bezierCurveTo(cx + hipW * 0.55, hipY - figH * 0.06, cx + sW * 0.55, sY + figH * 0.06, cx + sW * 0.5, sY);
    ctx.bezierCurveTo(cx + sW * 0.25, sY - figH * 0.04, cx + figH * 0.04, figTop + hR * 2.1, cx, figTop + hR * 2.1);
    ctx.bezierCurveTo(cx - figH * 0.04, figTop + hR * 2.1, cx - sW * 0.25, sY - figH * 0.04, cx - sW * 0.5, sY);
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();

    const gy = figTop + figH * (1 - chakra.bodyFraction);
    const gs = figH * 0.22 * ease;
    const sg = ctx.createRadialGradient(cx, gy, 0, cx, gy, gs);
    sg.addColorStop(0, `rgba(${r},${g},${b},${0.6 * ease})`);
    sg.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cx, gy, gs, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawKundalini(r: number, g: number, b: number): void {
    const { ctx, W, H } = this;
    const cx = W / 2;
    const ct = -10;
    const cb = H + 10;
    const ch = cb - ct;
    const amp = W * 0.052;
    const ph = this.kundPhase;
    for (let sd = -1; sd <= 1; sd += 2) {
      ctx.save();
      for (let s = 0; s < 60; s++) {
        const t0 = s / 60;
        const t1 = (s + 1) / 60;
        const y0 = cb - t0 * ch;
        const y1 = cb - t1 * ch;
        const x0 = cx + sd * amp * Math.sin(ph + t0 * Math.PI * 3.5);
        const x1 = cx + sd * amp * Math.sin(ph + t1 * Math.PI * 3.5);
        const al = 0.32 + 0.2 * Math.sin(t0 * Math.PI);
        ctx.strokeStyle = `rgba(${r},${g},${b},${al * 0.65})`;
        ctx.lineWidth = sd === -1 ? 1.4 : 0.9;
        ctx.shadowColor = `rgba(${r},${g},${b},${al * 0.28})`;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawYantra(
    cx: number,
    cy: number,
    R: number,
    alpha: number,
    r: number,
    g: number,
    b: number,
  ): void {
    const { ctx, chakra } = this;
    const sc = R * 1.55;
    ctx.save();
    ctx.globalAlpha = alpha * 0.62;
    ctx.strokeStyle = `rgba(${r},${g},${b},.9)`;
    ctx.shadowColor = `rgba(${r},${g},${b},.6)`;
    ctx.shadowBlur = 16;
    ctx.lineWidth = 1.3;
    const pc = Math.min(chakra.petals, 14);
    for (let i = 0; i < pc; i++) {
      const a = (i / pc) * Math.PI * 2;
      const px = cx + Math.cos(a) * sc * 0.9;
      const py = cy + Math.sin(a) * sc * 0.9;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, 0, sc * 0.13, sc * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.lineWidth = 1.6;
    switch (chakra.yantraShape) {
      case 'square': {
        const s = sc * 0.64;
        ctx.beginPath();
        ctx.rect(cx - s / 2, cy - s / 2, s, s);
        ctx.stroke();
        break;
      }
      case 'crescent': {
        ctx.beginPath();
        ctx.arc(cx, cy, sc * 0.52, 0.3, Math.PI - 0.3);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx - sc * 0.12, cy, sc * 0.44, -0.1, Math.PI + 0.1);
        ctx.stroke();
        break;
      }
      case 'triangleDown': {
        const t = sc * 0.58;
        ctx.beginPath();
        ctx.moveTo(cx, cy + t * 0.75);
        ctx.lineTo(cx - t * 0.866, cy - t * 0.45);
        ctx.lineTo(cx + t * 0.866, cy - t * 0.45);
        ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'hexagram': {
        const h = sc * 0.54;
        ctx.beginPath();
        ctx.moveTo(cx, cy - h);
        ctx.lineTo(cx + h * 0.866, cy + h * 0.5);
        ctx.lineTo(cx - h * 0.866, cy + h * 0.5);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy + h);
        ctx.lineTo(cx + h * 0.866, cy - h * 0.5);
        ctx.lineTo(cx - h * 0.866, cy - h * 0.5);
        ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'om': {
        ctx.beginPath();
        ctx.arc(cx, cy, sc * 0.52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha * 0.5})`;
        ctx.font = `${Math.round(sc * 0.8)}px 'Cormorant Garamond', serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ॐ', cx, cy + sc * 0.06);
        break;
      }
      case 'thousandLotus': {
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(
            cx + Math.cos(a) * sc * 0.55,
            cy + Math.sin(a) * sc * 0.55,
            sc * 0.22,
            a + Math.PI * 0.65,
            a - Math.PI * 0.65,
            true,
          );
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, sc * 0.19, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha * 0.58})`;
        ctx.fill();
        break;
      }
      default: {
        ctx.beginPath();
        ctx.arc(cx, cy, sc * 0.52, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
