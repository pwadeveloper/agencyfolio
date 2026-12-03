"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { Arrow } from "@/components/arrow";
import { projects, type Project, type ProjectType } from "@/lib/projects";

type Filter = "All" | ProjectType;
type View = "Grid" | "List";

const filters: { value: Filter; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Website", label: "Websites" },
  { value: "Design System", label: "Design Systems" },
];

const views: View[] = ["Grid", "List"];

const pad = (n: number) => String(n).padStart(2, "0");

const countFor = (filter: Filter) =>
  filter === "All"
    ? projects.length
    : projects.filter((p) => p.type === filter).length;

export function Works() {
  const [filter, setFilter] = useState<Filter>("All");
  const [view, setView] = useState<View>("Grid");

  const visible =
    filter === "All" ? projects : projects.filter((p) => p.type === filter);

  return (
    <section id="work" className="scroll-mt-6 px-4 pb-32 md:px-6 md:pb-44">
      <h2 className="font-display text-[clamp(88px,15.5vw,250px)] leading-[0.8] font-medium tracking-[-0.07em]">
        Works
        <sup className="ml-[0.08em] align-top font-sans text-[13px] leading-none font-normal tracking-normal text-mute tabular-nums">
          ({pad(visible.length)})
        </sup>
      </h2>

      <div className="mt-12 grid grid-cols-2 gap-y-8 text-[13px] leading-[1.5] md:mt-16 md:grid-cols-12">
        <OptionGroup label="Service" className="md:col-span-7">
          {filters.map((f) => (
            <Option
              key={f.value}
              active={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
              <sup className="ml-0.5 text-[9px] tabular-nums">
                {countFor(f.value)}
              </sup>
            </Option>
          ))}
        </OptionGroup>

        <OptionGroup label="View" className="md:col-span-5">
          {views.map((v) => (
            <Option key={v} active={view === v} onClick={() => setView(v)}>
              {v}
            </Option>
          ))}
        </OptionGroup>
      </div>

      {view === "Grid" ? (
        <Grid key={`grid-${filter}`} items={visible} />
      ) : (
        <List key={`list-${filter}`} items={visible} />
      )}
    </section>
  );
}

function OptionGroup({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`flex gap-6 md:gap-14 ${className ?? ""}`}
    >
      <span className="w-12 shrink-0 md:w-16">{label}</span>
      <ul className="flex flex-col">{children}</ul>
    </div>
  );
}

function Option({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={`relative -my-0.5 py-0.5 text-left transition-colors duration-150 ${
          active ? "text-ink" : "text-faint hover:text-ink"
        }`}
      >
        <span
          aria-hidden
          className={`absolute top-1/2 -left-3 size-1 -translate-y-1/2 rounded-full bg-ink transition-opacity duration-150 ${
            active ? "opacity-100" : "opacity-0"
          }`}
        />
        {children}
      </button>
    </li>
  );
}

/* ───────────────── Grid ───────────────── */

function Grid({ items }: { items: Project[] }) {
  return (
    <ul className="mt-14 grid gap-x-2 gap-y-12 md:mt-20 md:grid-cols-2 md:gap-y-16">
      {items.map((project, i) => (
        <li
          key={project.slug}
          className="anim-fade-up"
          style={{ "--i": i } as CSSProperties}
        >
          <Card project={project} />
        </li>
      ))}
    </ul>
  );
}

function Card({ project }: { project: Project }) {
  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-md"
    >
      <div
        className="relative aspect-[16/10] overflow-hidden rounded-md"
        style={{ background: project.color }}
      >
        <BrowserFrame
          project={project}
          sizes="(min-width: 768px) 44vw, 88vw"
          className="absolute inset-x-[6%] top-[12%] transition-transform duration-700 ease-out-expo group-hover:-translate-y-[4%]"
        />
        <span
          aria-hidden
          className="absolute top-3 right-3 grid size-10 scale-75 place-items-center rounded-full bg-white text-ink opacity-0 shadow-sm transition duration-300 ease-out-quart group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
        >
          <Arrow className="size-4" />
        </span>
      </div>

      <div className="mt-3 flex items-start justify-between gap-6 text-[13px] leading-[1.45]">
        <div className="min-w-0">
          <h3 className="font-medium">{project.name}</h3>
          <p className="mt-0.5 max-w-[48ch] text-pretty text-mute">
            {project.description}
          </p>
        </div>
        <p className="shrink-0 text-right text-mute">
          {project.type}
          <br />
          {project.sector}
        </p>
      </div>
      <span className="sr-only">(opens {project.domain} in a new tab)</span>
    </a>
  );
}

function BrowserFrame({
  project,
  sizes,
  className,
}: {
  project: Project;
  sizes: string;
  className?: string;
}) {
  const dark = project.chrome === "dark";
  return (
    <div
      className={`overflow-hidden rounded-t-lg shadow-[0_30px_70px_-25px_rgb(0_0_0/0.55),0_0_0_1px_rgb(0_0_0/0.06)] ${className ?? ""}`}
    >
      <div
        className={`flex h-4 items-center gap-1 px-2 md:h-6 md:px-3 ${
          dark ? "bg-[#262321]" : "bg-[#f3f3f3]"
        }`}
      >
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className={`size-1 rounded-full md:size-1.5 ${dark ? "bg-white/20" : "bg-black/15"}`}
          />
        ))}
        <span
          className={`mx-auto hidden truncate pr-6 text-[10px] md:block ${
            dark ? "text-white/45" : "text-black/40"
          }`}
        >
          {project.domain}
        </span>
      </div>
      <Image
        src={project.desktop}
        alt={`${project.name} homepage`}
        sizes={sizes}
        placeholder="blur"
        className="block h-auto w-full"
      />
    </div>
  );
}

/* ───────────────── List ───────────────── */

function List({ items }: { items: Project[] }) {
  const [active, setActive] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const hovering = active !== null;

  // Ease the preview toward the cursor only while a row is hovered.
  useEffect(() => {
    if (!hovering) return;
    const el = previewRef.current;
    if (!el) return;
    let frame = 0;
    const tick = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.2;
      pos.current.y += (target.current.y - pos.current.y) * 0.2;
      el.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hovering]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    target.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerEnterRow = (e: React.PointerEvent, slug: string) => {
    if (e.pointerType !== "mouse") return;
    if (!hovering) {
      // Start from the cursor instead of flying in from the corner.
      pos.current = { x: e.clientX, y: e.clientY };
      target.current = { x: e.clientX, y: e.clientY };
    }
    setActive(slug);
  };

  return (
    <>
      <ul
        className="mt-14 md:mt-20"
        onPointerMove={onPointerMove}
        onPointerLeave={() => setActive(null)}
      >
        {items.map((project, i) => {
          const dimmed = hovering && active !== project.slug;
          return (
            <li
              key={project.slug}
              className="anim-fade-up border-t border-line last:border-b"
              style={{ "--i": i } as CSSProperties}
            >
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                onPointerEnter={(e) => onPointerEnterRow(e, project.slug)}
                className={`group grid grid-cols-[2.25rem_1fr_auto] items-center gap-x-3 py-5 transition-opacity duration-300 md:grid-cols-12 md:gap-x-4 md:py-7 ${
                  dimmed ? "opacity-30" : "opacity-100"
                }`}
              >
                <span className="text-[13px] text-mute tabular-nums md:col-span-1">
                  {pad(i + 1)}
                </span>
                <span className="font-display text-[clamp(26px,3.4vw,52px)] leading-[0.95] font-medium tracking-[-0.045em] transition-transform duration-500 ease-out-expo group-hover:translate-x-2 md:col-span-6">
                  {project.name}
                </span>
                <span className="hidden text-[13px] text-mute md:col-span-2 md:block">
                  {project.type}
                </span>
                <span className="hidden truncate text-[13px] text-mute md:col-span-2 md:block">
                  {project.domain}
                </span>
                <span className="justify-self-end md:col-span-1">
                  <Arrow className="size-5 transition-transform duration-300 ease-out-quart group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          );
        })}
      </ul>

      <div
        ref={previewRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-40 hidden pointer-fine:block"
      >
        <div
          className={`relative aspect-[16/10] w-[360px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md transition-[opacity,scale] duration-300 ease-out-quart ${
            hovering ? "scale-100 opacity-100" : "scale-90 opacity-0"
          }`}
        >
          {items.map((project) => (
            <div
              key={project.slug}
              className={`absolute inset-0 transition-opacity duration-200 ${
                active === project.slug ? "opacity-100" : "opacity-0"
              }`}
              style={{ background: project.color }}
            >
              <BrowserFrame
                project={project}
                sizes="320px"
                className="absolute inset-x-[7%] top-[12%]"
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
