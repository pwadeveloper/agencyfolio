import { EmailButton } from "@/components/email-button";
import { Mark } from "@/components/mark";

const links = [
  { href: "#work", label: "Work" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 md:top-4">
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex h-11 items-center gap-1 rounded-full bg-white/75 p-1 pl-4 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_10px_30px_-12px_rgb(0_0_0/0.35)] backdrop-blur-xl"
      >
        <a
          href="#top"
          className="mr-2 flex items-center gap-2 text-[13px] font-medium tracking-[-0.01em]"
        >
          <Mark className="size-[18px]" />
          <span>
            Kaykav Studios<sup className="ml-px text-[9px]">®</sup>
          </span>
        </a>

        <ul className="hidden items-center sm:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="flex h-9 items-center rounded-full px-3 text-[13px] text-mute transition-colors duration-150 hover:bg-black/5 hover:text-ink"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <EmailButton className="ml-1 flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-medium text-white transition-transform duration-150 ease-out active:scale-[0.97]">
          <span aria-hidden className="size-1.5 rounded-full bg-white" />
          Let&rsquo;s talk
        </EmailButton>
      </nav>
    </header>
  );
}
