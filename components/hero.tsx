import Image, { type StaticImageData } from "next/image";

import { bySlug } from "@/lib/projects";

type Tile = {
  area: "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h";
  image: StaticImageData;
  /** Tiles not in the two-column mobile layout. */
  desktopOnly?: boolean;
  sizes: string;
  position?: string;
};

const tiles: Tile[] = [
  { area: "a", image: bySlug("oselu").desktop, sizes: "(min-width: 768px) 58vw, 100vw", position: "50% 20%" },
  { area: "b", image: bySlug("heartbeat").desktop, sizes: "42vw", desktopOnly: true, position: "50% 15%" },
  { area: "c", image: bySlug("built-not-prompted").mobile, sizes: "(min-width: 768px) 25vw, 50vw" },
  { area: "d", image: bySlug("vantar").desktop, sizes: "(min-width: 768px) 50vw, 100vw", position: "50% 35%" },
  { area: "e", image: bySlug("hirequick").mobile, sizes: "(min-width: 768px) 25vw, 50vw" },
  // Bottom row sits under the white wordmark: keep it to the darkest captures.
  { area: "f", image: bySlug("rayden").desktop, sizes: "34vw", desktopOnly: true, position: "50% 30%" },
  { area: "g", image: bySlug("tfcs-africa").desktop, sizes: "34vw", desktopOnly: true, position: "50% 45%" },
  { area: "h", image: bySlug("yunifi").desktop, sizes: "34vw", desktopOnly: true, position: "50% 80%" },
];

export function Hero() {
  return (
    <section
      id="top"
      className="relative h-svh min-h-[600px] overflow-hidden bg-ink p-1.5"
    >
      <div aria-hidden className="hero-grid">
        {tiles.map((tile, i) => (
          <div
            key={tile.area}
            style={{ gridArea: tile.area, ["--i" as string]: i }}
            className={`anim-tile relative overflow-hidden rounded-md bg-neutral-900 ${
              tile.desktopOnly ? "hidden md:block" : ""
            }`}
          >
            <Image
              src={tile.image}
              alt=""
              fill
              sizes={tile.sizes}
              // Hidden tiles stay lazy so phones never fetch them; on desktop they're in view and load at once.
              loading={tile.desktopOnly ? "lazy" : "eager"}
              fetchPriority={tile.area === "a" ? "high" : undefined}
              className="object-cover"
              style={{ objectPosition: tile.position ?? "50% 0%" }}
            />
          </div>
        ))}
      </div>

      {/* Darken the bottom row so the wordmark always reads. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-t from-black/80 via-black/35 to-transparent"
      />

      <h1 className="absolute inset-x-0 bottom-0 flex flex-col px-[4vw] pb-[3vw] font-display text-[19vw] leading-[0.8] font-medium tracking-[-0.065em] text-white md:flex-row md:items-end md:justify-between md:text-[10.4vw]">
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="anim-rise block">KayKav</span>
        </span>
        <span
          aria-hidden
          className="anim-draw mx-[2vw] mb-[3.4vw] hidden h-[2px] flex-1 bg-white/80 md:block md:max-w-[12vw]"
        />
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="anim-rise block" style={{ ["--d" as string]: "340ms" }}>
            Academy<span className="ml-[0.04em] align-top text-[0.42em] leading-none tracking-normal">®</span>
          </span>
        </span>
      </h1>
    </section>
  );
}
