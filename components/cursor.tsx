"use client";

import { useEffect, useRef } from "react";

/*
 * A tracking-box cursor, after the boxes in the header loop: four corner brackets
 * around a dot. It snaps around small links and buttons, grows with a label over
 * large ones, and over the header hands it frames the photo lens with a position
 * readout. Mouse and trackpad only; touch keeps the system behaviour.
 */

const REST = 22; // frame size at rest, px
const SNAP_PAD = 6;
const CARD = 64; // frame size over large links

type Target = { x: number; y: number; w: number; h: number; c: number; label: string; dot: boolean };

const pad4 = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, "0");

function targetFor(el: Element | null, px: number, py: number): Target {
  const at = (size: number, label = "", dot = true, c = 7): Target => ({
    x: px - size / 2,
    y: py - size / 2,
    w: size,
    h: size,
    c,
    label,
    dot,
  });

  const lens = el?.closest<HTMLElement>('[data-cursor="lens"]');
  if (lens) {
    const size = Number(lens.dataset.cursorSize) || 260;
    const r = lens.getBoundingClientRect();
    const x = ((px - r.left) / r.width) * 2400;
    const y = ((py - r.top) / r.height) * 1050;
    return at(size, `${pad4(x)} · ${pad4(y)}`, true, 16);
  }

  const hit = el?.closest<HTMLElement>("a, button, [role='button'], summary, label");
  if (hit) {
    const r = hit.getBoundingClientRect();
    const label = hit.dataset.cursorLabel ?? (hit.getAttribute("target") === "_blank" ? "Open ↗" : "");
    if (r.width <= 360 && r.height <= 120) {
      return {
        x: r.left - SNAP_PAD,
        y: r.top - SNAP_PAD,
        w: r.width + SNAP_PAD * 2,
        h: r.height + SNAP_PAD * 2,
        c: 7,
        label: hit.dataset.cursorLabel ?? "",
        dot: false,
      };
    }
    return at(CARD, label, true, 10);
  }

  return at(REST);
}

export function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const root = rootRef.current;
    const frameEl = frameRef.current;
    const dot = dotRef.current;
    const labelEl = labelRef.current;
    if (!root || !frameEl || !dot || !labelEl) return;

    document.documentElement.classList.add("has-cursor");

    const p = { x: -100, y: -100 };
    const cur = { x: -100, y: -100, w: REST, h: REST, c: 7 };
    let under: Element | null = null;
    let pressed = 0;
    let pressTarget = 0;
    let shown = false;
    let label = "";
    let raf = 0;

    const tick = () => {
      // Re-measure every frame so a snapped frame follows its element while scrolling.
      const t = targetFor(under, p.x, p.y);
      const k = reduce ? 1 : 0.24;
      cur.x += (t.x - cur.x) * k;
      cur.y += (t.y - cur.y) * k;
      cur.w += (t.w - cur.w) * k;
      cur.h += (t.h - cur.h) * k;
      cur.c += (t.c - cur.c) * k;
      pressed += (pressTarget - pressed) * (reduce ? 1 : 0.35);

      const s = 1 - pressed * 0.08;
      frameEl.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) scale(${s})`;
      frameEl.style.width = `${cur.w}px`;
      frameEl.style.height = `${cur.h}px`;
      frameEl.style.setProperty("--c", `${cur.c}px`);
      dot.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${t.dot ? 1 : 0})`;
      if (t.label !== label) {
        label = t.label;
        labelEl.textContent = label;
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.x = e.clientX;
      p.y = e.clientY;
      under = e.target instanceof Element ? e.target : null;
      if (!shown) {
        shown = true;
        cur.x = p.x - REST / 2;
        cur.y = p.y - REST / 2;
        root.dataset.visible = "true";
      }
    };
    const onDown = () => {
      pressTarget = 1;
    };
    const onUp = () => {
      pressTarget = 0;
    };
    const onLeave = (e: MouseEvent) => {
      if (e.relatedTarget) return;
      shown = false;
      root.dataset.visible = "false";
    };
    // Scrolling moves content under a still pointer: re-read what's under it.
    const onScroll = () => {
      if (shown) under = document.elementFromPoint(p.x, p.y);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onLeave);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="cursor" data-visible="false">
      <div ref={frameRef} className="cursor-frame">
        <i />
        <i />
        <i />
        <i />
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}
