import { EmailButton } from "@/components/email-button";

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

      <div className="mt-12 flex flex-col items-center px-5 md:mt-16">
        <EmailButton className="inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-7 text-[14px] font-medium text-white transition-transform duration-150 ease-out active:scale-[0.97]">
          <span aria-hidden className="size-1.5 rounded-full bg-white" />
          Contact us
        </EmailButton>
        <p className="mt-4 text-center text-[12px] text-mute">
          Websites, products and design systems. Tell us what you&rsquo;re
          building.
        </p>
      </div>
    </section>
  );
}
