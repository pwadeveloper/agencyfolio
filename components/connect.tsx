"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

// Two passes so the ring is always wider than the viewport.
const cards = [...projects, ...projects];

const SPEED = 38; // px of arc per second
const DRAG_THRESHOLD = 6;

export function Connect() {
  return (
    <section
      id="contact"
      className="scroll-mt-6 overflow-hidden bg-white pt-28 pb-28 md:pt-40 md:pb-36"
    >
      <div className="px-5 text-center">
        <p className="text-[11px] font-medium tracking-[0.16em] uppercase">
          Start a project
        </p>
        <h2 className="mt-4 font-display text-[clamp(52px,7.6vw,116px)] leading-[0.92] font-medium tracking-[-0.055em]">
          Let&rsquo;s connect
        </h2>
      </div>

      <CurvedCarousel />
      <ContactBar />
    </section>
  );
}

function CurvedCarousel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let cardW = 0;
    let step = 0;
    let radius = 0;
    let offset = 0;
    let speed = 0;
    let hovered = false;
    let focused = false;
    const drag = { active: false, id: -1, x: 0, moved: 0 };
    let frame = 0;
    let last = 0;

    const measure = () => {
      width = stage.clientWidth;
      cardW = cardRefs.current[0]?.offsetWidth ?? 240;
      step = cardW * 1.07;
      // A wide cylinder: the edges recede and turn away, like a drum seen from outside.
      radius = Math.max(width * 0.95, cardW * 2.4);
    };

    const place = () => {
      const total = step * cards.length;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        // Arc position measured from the front of the drum, wrapped to [-total/2, total/2).
        let s = (((i * step + offset) % total) + total) % total;
        s -= total / 2;
        const angle = s / radius;
        if (Math.abs(angle) > Math.PI / 2.05) {
          el.style.visibility = "hidden";
          return;
        }
        const x = radius * Math.sin(angle) - cardW / 2;
        const z = radius * Math.cos(angle) - radius;
        el.style.visibility = "visible";
        el.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${angle.toFixed(4)}rad)`;
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const target =
        reduceMotion.matches || hovered || focused || drag.active ? 0 : SPEED;
      speed += (target - speed) * Math.min(1, dt * 4);
      offset -= speed * dt;
      place();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Drag to scrub. Pointer capture starts only past the threshold so plain clicks still open links.
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag.active = true;
      drag.id = e.pointerId;
      drag.x = e.clientX;
      drag.moved = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag.active || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      drag.x = e.clientX;
      drag.moved += Math.abs(dx);
      if (drag.moved > DRAG_THRESHOLD && !stage.hasPointerCapture(e.pointerId)) {
        stage.setPointerCapture(e.pointerId);
      }
      offset += dx;
      if (!frame) place();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== drag.id) return;
      drag.active = false;
      if (stage.hasPointerCapture(e.pointerId)) {
        stage.releasePointerCapture(e.pointerId);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (drag.moved > DRAG_THRESHOLD) {
        e.preventDefault();
        e.stopPropagation();
      }
      drag.moved = 0;
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = () => {
      focused = false;
    };

    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    stage.addEventListener("click", onClick, true);
    stage.addEventListener("pointerenter", onEnter);
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("focusin", onFocusIn);
    stage.addEventListener("focusout", onFocusOut);

    const resize = new ResizeObserver(() => {
      measure();
      place();
    });
    resize.observe(stage);

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    io.observe(stage);

    measure();
    place();

    return () => {
      stop();
      resize.disconnect();
      io.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("click", onClick, true);
      stage.removeEventListener("pointerenter", onEnter);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("focusin", onFocusIn);
      stage.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative mt-14 h-[calc(clamp(170px,19vw,300px)*1.25)] cursor-grab touch-pan-y select-none active:cursor-grabbing md:mt-20"
      style={{ perspective: "1100px" }}
    >
      <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {cards.map((project, i) => {
          const duplicate = i >= projects.length;
          return (
            <a
              key={`${project.slug}-${i}`}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              aria-hidden={duplicate || undefined}
              tabIndex={duplicate ? -1 : undefined}
              className="group absolute top-0 left-1/2 aspect-[4/5] w-[clamp(170px,19vw,300px)] overflow-hidden rounded-[3px] bg-neutral-200 will-change-transform [backface-visibility:hidden]"
              style={{ visibility: "hidden" }}
            >
              <Image
                src={project.mobile}
                alt={duplicate ? "" : `${project.name}, mobile`}
                fill
                draggable={false}
                sizes="(min-width: 1600px) 300px, 19vw"
                className="pointer-events-none object-cover object-top"
              />
              <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-ink opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                {project.name} ↗
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function ContactBar() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      return;
    } catch {
      // Clipboard API unavailable (older browser, insecure context): try the legacy path.
    }
    const field = document.createElement("textarea");
    field.value = site.email;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    if (ok) setCopied(true);
    else window.location.href = `mailto:${site.email}`;
  };

  return (
    <div className="mx-auto mt-16 w-full max-w-[460px] px-5 md:mt-24">
      <div className="flex h-12 items-stretch rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.12)]">
        <a
          href={`mailto:${site.email}`}
          className="flex min-w-0 flex-1 items-center truncate px-4 text-[15px] text-ink transition-colors hover:bg-black/[0.03]"
        >
          {site.email}
        </a>
        <button
          type="button"
          onClick={copy}
          className="m-1 w-[92px] rounded-[2px] bg-ink text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-transform duration-150 ease-out active:scale-[0.97]"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-3 text-center text-[12px] text-mute" aria-live="polite">
        {copied
          ? "Email copied to your clipboard."
          : "Websites, products and design systems. Tell us what you’re building."}
      </p>
    </div>
  );
}
