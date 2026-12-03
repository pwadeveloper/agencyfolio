import { EmailButton } from "@/components/email-button";
import { HandsStage } from "@/components/hands-stage";

export function Hero() {
  return (
    <section id="top" className="overflow-hidden bg-white pt-16 md:pt-14">
      <HandsStage />

      <div className="px-5 pt-4 pb-24 text-center md:pt-2 md:pb-36">
        <h1 className="anim-fade-up text-[13px] text-mute">( Kaykav Studios® )</h1>

        <p
          className="anim-fade-up mx-auto mt-6 max-w-[28ch] font-display text-[clamp(26px,3.1vw,46px)] leading-[1.12] font-normal tracking-[-0.03em] text-balance"
          style={{ ["--i" as string]: 2 }}
        >
          Kaykav Studios® is a design and engineering studio. We build websites,
          products and design systems for ambitious teams, and teach people to
          ship their own.
        </p>

        <div className="anim-fade-up mt-9" style={{ ["--i" as string]: 4 }}>
          <EmailButton className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-medium text-white transition-transform duration-150 ease-out active:scale-[0.97]">
            <span aria-hidden className="size-1.5 rounded-full bg-white" />
            Let&rsquo;s chat
          </EmailButton>
        </div>
      </div>
    </section>
  );
}
