import { EmailButton } from "@/components/email-button";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="@container overflow-hidden px-4 pt-20 md:px-6 md:pt-28">
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 text-[13px] leading-[1.6] md:grid-cols-12">
        <div className="col-span-2 md:col-span-5">
          <p className="font-medium">Kaykav Studios®</p>
          <p className="mt-1 max-w-[34ch] text-mute">
            A design and engineering studio. Websites, products, design
            systems, and a course that teaches you to build your own.
          </p>
        </div>

        <nav aria-label="Projects" className="md:col-span-3">
          <p className="text-mute">Work</p>
          <ul className="mt-1">
            {projects.map((project) => (
              <li key={project.slug}>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-mute"
                >
                  {project.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-2">
          <p className="text-mute">Studio</p>
          <ul className="mt-1">
            <li>
              <EmailButton className="transition-colors hover:text-mute">
                Email us
              </EmailButton>
            </li>
            <li>
              <a
                href={site.course}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-mute"
              >
                The course
              </a>
            </li>
          </ul>
        </div>

        <div className="col-span-2 flex justify-between md:col-span-2 md:block md:text-right">
          <p className="text-mute">© {site.year}</p>
          <a href="#top" className="transition-colors hover:text-mute">
            Back to top ↑
          </a>
        </div>
      </div>

      <p
        aria-hidden
        className="mt-20 font-display text-[calc(100cqw/5.84)] leading-[0.8] font-medium tracking-[-0.07em] whitespace-nowrap md:mt-28"
      >
        Kaykav Studios
      </p>
    </footer>
  );
}
