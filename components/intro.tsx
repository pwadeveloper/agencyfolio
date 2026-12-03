import { projects } from "@/lib/projects";

function Names({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center gap-14 pr-14">
      {projects.map((project) => (
        <li
          key={project.slug}
          className="flex items-center gap-2.5 text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap text-mute"
        >
          <span
            aria-hidden
            className="size-3 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
            style={{ background: project.color }}
          />
          {project.name}
        </li>
      ))}
    </ul>
  );
}

export function Intro() {
  return (
    <section className="px-5 pt-28 pb-24 text-center md:pt-40 md:pb-32">
      <p className="text-[13px] text-mute">( KayKav Academy® )</p>

      <p className="mx-auto mt-6 max-w-[28ch] font-display text-[clamp(26px,3.1vw,46px)] leading-[1.12] font-normal tracking-[-0.03em] text-balance">
        KayKav Academy® is a design and engineering studio. We build websites,
        products and design systems for ambitious teams, and teach people to
        ship their own.
      </p>

      <a
        href="#contact"
        className="mt-9 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-medium text-white transition-transform duration-150 ease-out active:scale-[0.97]"
      >
        <span aria-hidden className="size-1.5 rounded-full bg-white" />
        Let&rsquo;s chat
      </a>

      <div className="marquee mt-20 overflow-hidden md:mt-28">
        <p className="sr-only">
          Selected clients and projects:{" "}
          {projects.map((p) => p.name).join(", ")}.
        </p>
        <div aria-hidden className="marquee-track flex w-max">
          <Names hidden />
          <Names hidden />
        </div>
      </div>
    </section>
  );
}
