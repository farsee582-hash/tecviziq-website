"use client";

import { useEffect, useRef } from "react";
import { EyeGlyph } from "./EyeGlyph";

/**
 * Bronze ring that trails the mouse and grows over links and buttons.
 * Also feeds the pointer position to any `.spotlight` element for the soft glow.
 * Mouse and trackpad only: touch screens and reduced-motion users never see it.
 * The normal cursor stays visible, so nothing about clicking changes.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = matchMedia("(pointer: fine)").matches;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Spotlight glow works for everyone with a mouse, even with reduced motion.
    const onMoveSpot = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(".spotlight");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMoveSpot, { passive: true });

    const el = ring.current;
    if (!finePointer || reduced || !el) {
      return () => document.removeEventListener("pointermove", onMoveSpot);
    }

    let x = -100, y = -100, tx = -100, ty = -100, raf = 0, visible = false;

    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        x = tx;
        y = ty;
        el.dataset.visible = "true";
      }
      const hot = (e.target as HTMLElement | null)?.closest?.("a, button, [role='button'], input, textarea, label");
      el.dataset.hover = hot ? "true" : "false";
      el.dataset.eye = (e.target as HTMLElement | null)?.closest?.("[data-cursor=eye]") ? "true" : "false";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onLeave = () => {
      visible = false;
      el.dataset.visible = "false";
    };
    const onDown = () => (el.dataset.down = "true");
    const onUp = () => (el.dataset.down = "false");

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMoveSpot);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div ref={ring} aria-hidden="true" className="cursor-ring pointer-events-none fixed left-0 top-0 z-[65]">
      <span>
        <EyeGlyph className="h-4 w-6" />
      </span>
    </div>
  );
}
