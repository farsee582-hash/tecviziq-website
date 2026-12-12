"use client";

import { useEffect, useRef } from "react";

/**
 * "Signal network" hero animation: drifting nodes linked by fine lines.
 * The cursor (a nod to the mouse-Q in the logo) pulls nearby nodes in and lights them up.
 * Pauses when off screen and draws a single still frame for reduced-motion users.
 */
export function HeroCanvas({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const BURGUNDY = [108, 21, 30];
    const BRONZE = [148, 105, 63];

    type Node = { x: number; y: number; vx: number; vy: number; r: number; bronze: boolean };
    let nodes: Node[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    const mouse = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, Math.max(36, (w * h) / 16000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.8,
        bronze: Math.random() < 0.35,
      }));
    };

    const LINK = 140;
    const PULL = 180;

    const frame = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // slow orbit ring centred right of the headline
      const cx = w * 0.78;
      const cy = h * 0.42;
      const R = Math.min(w, h) * 0.26;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${BRONZE.join(",")},${0.18 - i * 0.05})`;
        ctx.ellipse(cx, cy, R * (1 + i * 0.28), R * (0.42 + i * 0.12), -0.35 + t * 0.00004 * (i + 1), 0, Math.PI * 2);
        ctx.stroke();
      }
      // satellite dot on the ring
      const a = t * 0.0004;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${BURGUNDY.join(",")},0.9)`;
      const sx = cx + Math.cos(a) * R * Math.cos(-0.35) - Math.sin(a) * R * 0.42 * Math.sin(-0.35);
      const sy = cy + Math.cos(a) * R * Math.sin(-0.35) + Math.sin(a) * R * 0.42 * Math.cos(-0.35);
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();

      for (const n of nodes) {
        if (mouse.active) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < PULL && d > 1) {
            n.vx += (dx / d) * 0.012;
            n.vy += (dy / d) * 0.012;
          }
        }
        n.vx *= 0.985;
        n.vy *= 0.985;
        // keep a gentle minimum drift
        if (Math.abs(n.vx) < 0.05) n.vx += (Math.random() - 0.5) * 0.02;
        if (Math.abs(n.vy) < 0.05) n.vy += (Math.random() - 0.5) * 0.02;
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;
      }

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const q = nodes[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d2) / LINK) * 0.22;
            ctx.strokeStyle = `rgba(${BURGUNDY.join(",")},${alpha})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        const near = mouse.active ? Math.max(0, 1 - Math.hypot(mouse.x - n.x, mouse.y - n.y) / PULL) : 0;
        const c = n.bronze ? BRONZE : BURGUNDY;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${c.join(",")},${0.45 + near * 0.5})`;
        ctx.arc(n.x, n.y, n.r + near * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = mouse.y >= 0 && mouse.y <= rect.height;
    };
    const onLeave = () => (mouse.active = false);

    resize();
    if (reduced) frame(0);

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0 });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) frame(0);
    });
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
