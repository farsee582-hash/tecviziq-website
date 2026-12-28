import { LAST_YEAR, MONTHS, PEOPLE, REGION_TOTALS, THIS_YEAR, percent, visits } from "./bi-sample";

/**
 * Draws every sales visit as a dot (one dot = 10 visits) and moves the same dots
 * between layouts, so each view is visibly made from the same data.
 */
export type View = "sheet" | "vp" | "region" | "team" | "account";
export type Tip = { x: number; y: number; value: string; title: string; note?: string };

type RGB = [number, number, number];
type Spot = { x: number; y: number; r: number; c: RGB };
type Zone = { x: number; y: number; w: number; h: number; tip: Omit<Tip, "x" | "y"> };
type Layout = { spots: Spot[]; zones: Zone[]; decor: (g: CanvasRenderingContext2D) => void };

const INDIGO: RGB = [138, 135, 255];
const ORANGE: RGB = [224, 112, 58];
const PALE: RGB = [58, 57, 98];
const INK = "#ffffff";
const MUTED = "#a3a2b8";
const RULE = "rgb(255 255 255 / 0.14)";

/** Gap around the target lines, in the colour of the panel behind. */
const GAP = "#12121f";

const DOTS = PEOPLE.flatMap((p, person) => p.months.flatMap((n, month) => Array.from({ length: n }, () => ({ person, month }))));

export class DotStage {
  private g: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private font: string;
  private view: View = "sheet";
  private person = 9;
  private from: Spot[] = [];
  private now: Spot[] = [];
  private layout: Layout | null = null;
  private last: Layout | null = null;
  private start = 0;
  private raf = 0;
  private calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  private observer: ResizeObserver;

  constructor(private canvas: HTMLCanvasElement) {
    this.g = canvas.getContext("2d")!;
    this.font = getComputedStyle(canvas).fontFamily;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    document.fonts?.ready.then(() => this.paint(1));
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
  }

  show(view: View, person: number) {
    if (view === this.view && person === this.person) return;
    this.view = view;
    this.person = person;
    this.from = this.now.map((s) => ({ ...s }));
    this.last = this.layout;
    this.layout = this.build();
    cancelAnimationFrame(this.raf);
    if (this.calm) return this.paint(1);
    this.start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - this.start) / 1500));
      this.paint(p);
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  tip(x: number, y: number): Tip | null {
    const z = this.layout?.zones.find((a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h);
    return z ? { ...z.tip, x: z.x + z.w / 2, y: Math.max(z.y, 8) } : null;
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    cancelAnimationFrame(this.raf);
    this.layout = this.build();
    this.paint(1);
  }

  private paint(p: number) {
    const { g, layout } = this;
    if (!layout) return;
    g.clearRect(0, 0, this.w, this.h);
    if (p < 0.3 && this.last) {
      g.globalAlpha = 1 - p / 0.3;
      this.last.decor(g);
    }
    g.globalAlpha = 1;
    const n = DOTS.length;
    this.now = layout.spots.map((to, i) => {
      const a = this.from[i];
      if (p >= 1 || !a) return to;
      // Dots leave one after another, on a slight curve.
      const q = Math.min(1, Math.max(0, (p - (i / n) * 0.35) / 0.65));
      const e = q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2;
      const bow = Math.sin(e * Math.PI) * 0.12;
      const dx = to.x - a.x;
      const dy = to.y - a.y;
      return {
        x: a.x + dx * e - dy * bow,
        y: a.y + dy * e + dx * bow,
        r: a.r + (to.r - a.r) * e,
        c: a.c.map((v, k) => v + (to.c[k] - v) * e) as RGB,
      };
    });
    for (const s of this.now) {
      if (s.r < 0.15) continue;
      g.fillStyle = `rgb(${s.c.map(Math.round).join(" ")})`;
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, 7);
      g.fill();
    }
    const late = Math.max(0, (p - 0.7) / 0.3);
    if (late > 0) {
      g.globalAlpha = late;
      layout.decor(g);
      g.globalAlpha = 1;
    }
  }

  private build(): Layout {
    return { sheet: this.sheet, vp: this.vp, region: this.region, team: this.team, account: this.account }[this.view].call(this);
  }

  private text(g: CanvasRenderingContext2D, s: string, x: number, y: number, o: { size?: number; weight?: number; color?: string; align?: CanvasTextAlign } = {}) {
    g.font = `${o.weight ?? 400} ${o.size ?? 13}px ${this.font}`;
    g.fillStyle = o.color ?? MUTED;
    g.textAlign = o.align ?? "left";
    g.textBaseline = "middle";
    g.fillText(s, x, y);
  }

  private line(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width: number) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }

  private get small() {
    return this.w < 560;
  }

  /** The raw spreadsheet: numbers only, dots still hidden inside the cells. */
  private sheet(): Layout {
    const left = this.small ? 54 : 96;
    const cw = (this.w - left) / 12;
    const rh = this.h / 13;
    const at = (person: number, month: number) => ({ x: left + cw * (month + 0.5), y: rh * (person + 1.5) });
    return {
      spots: DOTS.map((d) => ({ ...at(d.person, d.month), r: 0, c: INDIGO })),
      zones: [],
      decor: (g) => {
        const size = this.small ? 11 : 14;
        for (let i = 1; i <= 13; i++) this.line(g, 0, rh * i - (i === 13 ? 1 : 0), this.w, rh * i - (i === 13 ? 1 : 0), RULE, 1);
        for (let i = 0; i < 12; i++) this.line(g, left + cw * i, 0, left + cw * i, this.h, RULE, 1);
        MONTHS.forEach((m, i) => this.text(g, this.small ? m[0] : m, left + cw * (i + 0.5), rh / 2, { size, align: "center" }));
        PEOPLE.forEach((p, i) => {
          this.text(g, p.name, 2, rh * (i + 1.5), { size });
          p.months.forEach((n, m) => {
            const a = at(i, m);
            this.text(g, visits(n), a.x, a.y, { size, align: "center", color: "#d6d6e2" });
          });
        });
      },
    };
  }

  /** Vice President: the whole company by month, against last year. */
  private vp(): Layout {
    const cw = this.w / 12;
    const top = 34;
    let base = this.h - 34;
    const max = Math.max(...THIS_YEAR, ...LAST_YEAR);
    let cols = 1;
    let s = 0;
    for (let c = 1; c <= 8; c++) {
      const k = Math.min((cw * 0.78) / c, (base - top) / Math.ceil(max / c));
      if (k > s) [s, cols] = [k, c];
    }
    base = Math.min(base, top + Math.ceil(max / cols) * s);
    const seen = MONTHS.map(() => 0);
    const left = (m: number) => cw * (m + 0.5) - (cols * s) / 2;
    const lastY = (m: number) => base - (LAST_YEAR[m] / cols) * s;
    return {
      spots: DOTS.map(({ month }) => {
        const k = seen[month]++;
        return { x: left(month) + ((k % cols) + 0.5) * s, y: base - (Math.floor(k / cols) + 0.5) * s, r: s * 0.4, c: INDIGO };
      }),
      zones: MONTHS.map((m, i) => ({
        x: cw * i, y: base - Math.ceil(THIS_YEAR[i] / cols) * s, w: cw, h: Math.ceil(THIS_YEAR[i] / cols) * s + 34,
        tip: { value: `${visits(THIS_YEAR[i])} visits`, title: m, note: `Last year ${visits(LAST_YEAR[i])}` },
      })),
      decor: (g) => {
        this.line(g, 0, base + 4, this.w, base + 4, RULE, 1);
        MONTHS.forEach((m, i) => {
          this.text(g, this.small ? m[0] : m, cw * (i + 0.5), base + 22, { size: this.small ? 12 : 13, align: "center" });
          const y = lastY(i);
          this.line(g, left(i) - 3, y, left(i) + cols * s + 3, y, GAP, 6);
          this.line(g, left(i) - 3, y, left(i) + cols * s + 3, y, INK, 2);
        });
        this.line(g, 1, 10, 19, 10, INK, 2);
        this.text(g, "Last year", 27, 10);
      },
    };
  }

  /** Regional Manager: four circles. The ring is the target. */
  private region(): Layout {
    const cw = this.w / 2;
    const ch = this.h / 2;
    const label = 46;
    const max = Math.max(...REGION_TOTALS.map((r) => Math.max(r.total, r.target)));
    const c = Math.min(cw / 2 - 10, (ch - label) / 2 - 8) / Math.sqrt(max + 2);
    const mid = (i: number) => ({ x: cw * ((i % 2) + 0.5), y: ch * Math.floor(i / 2) + (ch - label) / 2 });
    const seen = REGION_TOTALS.map(() => 0);
    return {
      spots: DOTS.map(({ person }) => {
        const i = PEOPLE[person].region;
        const k = seen[i]++;
        const a = k * 2.39996;
        const d = c * Math.sqrt(k + 0.5);
        const short = REGION_TOTALS[i].total < REGION_TOTALS[i].target;
        return { x: mid(i).x + Math.cos(a) * d, y: mid(i).y + Math.sin(a) * d, r: c * 0.66, c: short ? ORANGE : INDIGO };
      }),
      zones: REGION_TOTALS.map((r, i) => ({
        x: cw * (i % 2) + 6, y: ch * Math.floor(i / 2) + 6, w: cw - 12, h: ch - 12,
        tip: { value: `${visits(r.total)} visits`, title: r.name, note: `Target ${visits(r.target)}` },
      })),
      decor: (g) => {
        REGION_TOTALS.forEach((r, i) => {
          const m = mid(i);
          for (const [color, width] of [[GAP, 5], [INK, 1.75]] as const) {
            g.strokeStyle = color;
            g.lineWidth = width;
            g.beginPath();
            g.arc(m.x, m.y, c * Math.sqrt(r.target) + 1, 0, 7);
            g.stroke();
          }
          const y = ch * (Math.floor(i / 2) + 1) - label / 2 + 4;
          this.text(g, r.name, m.x, y - 8, { size: 15, weight: 600, color: INK, align: "center" });
          this.text(g, `${percent(r.total, r.target)} of target`, m.x, y + 11, { align: "center" });
        });
      },
    };
  }

  /** Team: everyone against their own target, best first. */
  private team(): Layout {
    const order = PEOPLE.map((_, i) => i).sort((a, b) => PEOPLE[b].total / PEOPLE[b].target - PEOPLE[a].total / PEOPLE[a].target);
    const rank = PEOPLE.map((_, i) => order.indexOf(i));
    const left = this.small ? 56 : 84;
    const right = 52;
    const top = 28;
    const rh = (this.h - top) / 12;
    const max = Math.ceil(Math.max(...PEOPLE.map((p) => Math.max(p.total, p.target))) / 2);
    const s = Math.min((rh * 0.84) / 2, (this.w - left - right) / max);
    const y = (i: number) => top + rh * (rank[i] + 0.5);
    const seen = PEOPLE.map(() => 0);
    return {
      spots: DOTS.map(({ person }) => {
        const k = seen[person]++;
        const p = PEOPLE[person];
        return { x: left + (Math.floor(k / 2) + 0.5) * s, y: y(person) + (k % 2 ? 0.5 : -0.5) * s, r: s * 0.4, c: p.total < p.target ? ORANGE : INDIGO };
      }),
      zones: PEOPLE.map((p, i) => ({
        x: 0, y: y(i) - rh / 2, w: this.w, h: rh,
        tip: { value: `${visits(p.total)} visits`, title: `${p.name}, ${REGION_TOTALS[p.region].name}`, note: `Target ${visits(p.target)}` },
      })),
      decor: (g) => {
        PEOPLE.forEach((p, i) => {
          this.text(g, p.name, 0, y(i), { size: this.small ? 12 : 14, color: INK, weight: 500 });
          this.text(g, percent(p.total, p.target), this.w, y(i), { size: this.small ? 12 : 14, align: "right" });
          const x = left + (p.target / 2) * s;
          this.line(g, x, y(i) - s - 2, x, y(i) + s + 2, GAP, 6);
          this.line(g, x, y(i) - s - 2, x, y(i) + s + 2, INK, 2);
        });
        this.line(g, left + 1, 5, left + 1, 17, INK, 2);
        this.text(g, "Own target", left + 10, 11);
      },
    };
  }

  /** Account Manager: one person's year up close, everyone else kept quiet below. */
  private account(): Layout {
    const me = PEOPLE[this.person];
    const color = me.total < me.target ? ORANGE : INDIGO;
    const cw = this.w / 12;
    const s = Math.min(cw * 0.9, (this.h * 0.68 - 26) / 7);
    const base = 20 + 7 * s;
    const rest = DOTS.length - me.total;
    const top = base + 74;
    const bandH = this.h - top;
    const q = Math.sqrt((this.w * bandH) / rest) * 0.97;
    const cols = Math.floor(this.w / q);
    const step = this.w / cols;
    const seen = MONTHS.map(() => 0);
    let k = 0;
    return {
      spots: DOTS.map(({ person, month }) => {
        if (person === this.person) return { x: cw * (month + 0.5), y: base - (seen[month]++ + 0.5) * s, r: s * 0.42, c: color };
        const i = k++;
        return { x: ((i % cols) + 0.5) * step, y: top + (Math.floor(i / cols) + 0.5) * q, r: q * 0.24, c: PALE };
      }),
      zones: MONTHS.map((m, i) => ({
        x: cw * i, y: base - me.months[i] * s, w: cw, h: me.months[i] * s + 34,
        tip: { value: `${visits(me.months[i])} visits`, title: `${me.name}, ${m}` },
      })),
      decor: (g) => {
        this.line(g, 0, base + 4, this.w, base + 4, RULE, 1);
        MONTHS.forEach((m, i) => this.text(g, this.small ? m[0] : m, cw * (i + 0.5), base + 22, { size: this.small ? 12 : 13, align: "center" }));
        this.text(g, "Everyone else", 0, base + 56);
      },
    };
  }
}
