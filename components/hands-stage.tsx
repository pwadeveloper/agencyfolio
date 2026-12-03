"use client";

import { useEffect, useRef } from "react";

/*
 * The header loop: dotted hands assembled by glitching boxes (a transparent video),
 * with photoreal hands underneath that show through a mesh lens on hover.
 *
 * The video was rendered from a fixed timeline. The functions below mirror it so the
 * photo layer moves exactly with the dots: same progress curve, same per-hand travel,
 * same order in which cells of each hand appear (public/hero/reveal.png).
 */

const VW = 2400; // video size
const VH = 1050;
const CELL = 5; // one dot, in video pixels
const GW = 480; // dot grid
const GH = 210;
const FPS = 30;
const FRAMES = 240;
const HOLD_FRAME = 150; // hands settled: used when there's no video (reduced motion)
const TRAVEL = { L: -33, R: 33 }; // cells each hand starts from its resting place

const PHOTOS = {
  L: { src: "/hero/hand-left.webp", x: 25, y: 124 },
  R: { src: "/hero/hand-right.webp", x: 1229, y: 314 },
} as const;

const LENS = 130; // lens radius, CSS px (the cursor frames it at twice this)
const MESH = 3; // mesh pitch, in dots

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const easeInOut = (x: number) => {
  const t = clamp01(x);
  return 3 * t * t - 2 * t * t * t;
};

function progress(frame: number) {
  const t = frame / FPS;
  if (t < 0.4) return 0;
  if (t < 4.6) return (t - 0.4) / 4.2;
  if (t < 6.9) return 1;
  return clamp01(1 - (t - 6.9) / 1.1);
}

/** Safari and every iOS browser play HEVC with alpha; the rest play VP9 with alpha. */
function videoSource() {
  const ua = navigator.userAgent;
  const webkitOnly =
    /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg\/|OPR\/|Android/.test(ua);
  return webkitOnly ? "/hero/hands-hevc.mp4" : "/hero/hands.webm";
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function HandsStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!stage || !video || !canvas) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      video.poster = "/hero/still.webp";
    } else {
      video.muted = true;
      video.src = videoSource();
      video.play().catch(() => {
        // Autoplay refused (e.g. low-power mode): the poster stays up.
      });
    }

    // The photo layer only exists where there's a mouse to hover with.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let photos: { L: HTMLImageElement; R: HTMLImageElement } | null = null;
    let reveal: Uint8ClampedArray | null = null;
    let cancelled = false;

    Promise.all([
      loadImage(PHOTOS.L.src),
      loadImage(PHOTOS.R.src),
      loadImage("/hero/reveal.png"),
    ])
      .then(([l, r, map]) => {
        if (cancelled) return;
        photos = { L: l, R: r };
        const c = document.createElement("canvas");
        c.width = GW;
        c.height = GH;
        const cx = c.getContext("2d", { willReadFrequently: true });
        if (!cx) return;
        cx.drawImage(map, 0, 0);
        reveal = cx.getImageData(0, 0, GW, GH).data;
      })
      .catch(() => {
        // Without the photos the header is simply the dot loop.
      });

    // Layout: the video is object-fit: cover inside the stage.
    let cw = 0;
    let ch = 0;
    let scale = 1;
    let ox = 0;
    let oy = 0;
    let dpr = 1;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      cw = rect.width;
      ch = rect.height;
      scale = Math.max(cw / VW, ch / VH);
      ox = (cw - VW * scale) / 2;
      oy = (ch - VH * scale) / 2;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    const pointer = { x: 0, y: 0, inside: false };
    const lens = { x: 0, y: 0, r: 0 };
    let lastMask = "";
    let frame = 0;

    const currentFrame = () => {
      if (reduceMotion || video.readyState < 2) return HOLD_FRAME;
      return Math.floor(video.currentTime * FPS + 1e-3) % FRAMES;
    };

    const state = (f: number) => {
      const p = progress(f);
      const grow = easeInOut((p - 0.04) / 0.86);
      const travel = 1 - easeOut((p - 0.05) / 0.9);
      return {
        grow,
        offL: Math.round(TRAVEL.L * travel),
        offR: Math.round(TRAVEL.R * travel),
      };
    };

    /** Is the dot cell (gx, gy) of the canvas showing part of a hand right now? */
    const visible = (gx: number, gy: number, s: ReturnType<typeof state>) => {
      if (!reveal || gy < 0 || gy >= GH) return false;
      const lx = gx - s.offL;
      if (lx >= 0 && lx < GW) {
        const q = reveal[(gy * GW + lx) * 4];
        if (q < 255 && q / 254 < s.grow) return true;
      }
      const rx = gx - s.offR;
      if (rx >= 0 && rx < GW) {
        const q = reveal[(gy * GW + rx) * 4 + 1];
        if (q < 255 && q / 254 < s.grow) return true;
      }
      return false;
    };

    /** Over a hand, give or take a finger's width: opens the lens and tells the cursor. */
    const overHand = (vx: number, vy: number, s: ReturnType<typeof state>) => {
      const gx = Math.floor(vx / CELL);
      const gy = Math.floor(vy / CELL);
      for (let dy = -6; dy <= 6; dy += 3) {
        for (let dx = -6; dx <= 6; dx += 3) {
          if (visible(gx + dx, gy + dy, s)) return true;
        }
      }
      return false;
    };

    const draw = () => {
      frame = 0;
      const s = state(currentFrame());
      const vx = (pointer.x - ox) / scale;
      const vy = (pointer.y - oy) / scale;
      const over = pointer.inside && !!photos && overHand(vx, vy, s);
      stage.dataset.cursor = over ? "lens" : "";

      const ease = reduceMotion ? 1 : 0.2;
      lens.x += (pointer.x - lens.x) * (reduceMotion ? 1 : 0.35);
      lens.y += (pointer.y - lens.y) * (reduceMotion ? 1 : 0.35);
      lens.r += ((over ? LENS : 0) - lens.r) * ease;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (photos && lens.r > 0.5) {
        ctx.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
        const cx = (lens.x - ox) / scale;
        const cy = (lens.y - oy) / scale;
        const r = lens.r / scale;
        const pitch = CELL * MESH;
        const gap = Math.max(1, 1.2 / scale);

        // Mesh: squares on the dot grid, full near the centre, shrinking to nothing at the rim.
        ctx.save();
        ctx.beginPath();
        const x0 = Math.floor((cx - r) / pitch);
        const x1 = Math.ceil((cx + r) / pitch);
        const y0 = Math.floor((cy - r) / pitch);
        const y1 = Math.ceil((cy + r) / pitch);
        for (let j = y0; j <= y1; j++) {
          for (let i = x0; i <= x1; i++) {
            const mx = (i + 0.5) * pitch;
            const my = (j + 0.5) * pitch;
            const k = 1 - Math.hypot(mx - cx, my - cy) / r;
            if (k <= 0) continue;
            if (!visible(Math.floor(mx / CELL), Math.floor(my / CELL), s)) continue;
            const size = Math.min(pitch - gap, pitch * k * 1.9);
            if (size < 1) continue;
            ctx.rect(mx - size / 2, my - size / 2, size, size);
          }
        }
        ctx.clip();
        ctx.drawImage(photos.L, PHOTOS.L.x + s.offL * CELL, PHOTOS.L.y);
        ctx.drawImage(photos.R, PHOTOS.R.x + s.offR * CELL, PHOTOS.R.y);
        ctx.restore();
      }

      // Thin the dots inside the lens so the real hand reads through them; they never disappear.
      const open = lens.r / LENS;
      const mask =
        open > 0.01
          ? `radial-gradient(circle ${lens.r.toFixed(1)}px at ${lens.x.toFixed(1)}px ${lens.y.toFixed(1)}px, rgb(0 0 0 / ${(1 - 0.6 * open).toFixed(3)}) 45%, #000 100%)`
          : "";
      if (mask !== lastMask) {
        lastMask = mask;
        video.style.setProperty("mask-image", mask);
        video.style.setProperty("-webkit-mask-image", mask);
      }

      // Keep running while the lens is open or the pointer is on the stage.
      if (pointer.inside || lens.r > 0.5) frame = requestAnimationFrame(draw);
    };

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      if (!pointer.inside) {
        lens.x = pointer.x;
        lens.y = pointer.y;
      }
      pointer.inside = true;
      kick();
    };
    const onLeave = () => {
      pointer.inside = false;
      stage.dataset.cursor = "";
      kick();
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden
      data-cursor-size={LENS * 2}
      className="relative mx-auto aspect-[5/4] w-full max-w-[2000px] overflow-hidden sm:aspect-[2400/1050]"
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 size-full"
      />
      <video
        ref={videoRef}
        poster="/hero/poster.webp"
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        className="pointer-events-none absolute inset-0 size-full object-cover"
      />
    </div>
  );
}
