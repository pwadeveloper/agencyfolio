import type { StaticImageData } from "next/image";

import bnp from "@/public/work/bnp.jpg";
import filmschool from "@/public/work/filmschool.jpg";
import heartbeat from "@/public/work/heartbeat365.jpg";
import hirequick from "@/public/work/hirequick.jpg";
import oselu from "@/public/work/oselu.jpg";
import rayden from "@/public/work/rayden.jpg";
import vantar from "@/public/work/vantar.jpg";
import yunifi from "@/public/work/yunifi.jpg";

import bnpMobile from "@/public/work/mobile/bnp.jpg";
import filmschoolMobile from "@/public/work/mobile/filmschool.jpg";
import heartbeatMobile from "@/public/work/mobile/heartbeat365.jpg";
import hirequickMobile from "@/public/work/mobile/hirequick.jpg";
import oseluMobile from "@/public/work/mobile/oselu.jpg";
import raydenMobile from "@/public/work/mobile/rayden.jpg";
import vantarMobile from "@/public/work/mobile/vantar.jpg";
import yunifiMobile from "@/public/work/mobile/yunifi.jpg";

export type ProjectType = "Website" | "Design System";

export type Project = {
  slug: string;
  name: string;
  type: ProjectType;
  sector: string;
  description: string;
  url: string;
  domain: string;
  /** Panel colour behind the screenshot, taken from the project's own brand. */
  color: string;
  /** Browser-chrome tone that reads best on the panel colour. */
  chrome: "light" | "dark";
  desktop: StaticImageData;
  mobile: StaticImageData;
};

export const projects: Project[] = [
  {
    slug: "rayden",
    name: "Rayden UI",
    type: "Design System",
    sector: "Developer Tools",
    description:
      "An open-source React component library for Tailwind CSS, with starters and an AI companion.",
    url: "https://www.rayden-ui.dev/",
    domain: "rayden-ui.dev",
    color: "#1a1613",
    chrome: "dark",
    desktop: rayden,
    mobile: raydenMobile,
  },
  {
    slug: "yunifi",
    name: "Yunifi",
    type: "Design System",
    sector: "Brand & Product",
    description:
      "Brand guidelines and the design system behind Yunifi, a product by OpenSky Technologies.",
    url: "https://yunifi-design-system.vercel.app/",
    domain: "yunifi-design-system.vercel.app",
    color: "#6d5bfd",
    chrome: "light",
    desktop: yunifi,
    mobile: yunifiMobile,
  },
  {
    slug: "heartbeat",
    name: "Heartbeat AI",
    type: "Website",
    sector: "HR Tech",
    description:
      "An AI recruiting platform for African companies that turns hundreds of CVs into a ranked shortlist.",
    url: "https://heartbeat365.com/",
    domain: "heartbeat365.com",
    color: "#d5f04a",
    chrome: "light",
    desktop: heartbeat,
    mobile: heartbeatMobile,
  },
  {
    slug: "vantar",
    name: "Vantar",
    type: "Website",
    sector: "Fintech",
    description:
      "Commission-free investing in US stocks and ETFs, with high-yield cash and local-currency funding.",
    url: "https://vantar.co/",
    domain: "vantar.co",
    color: "#152944",
    chrome: "light",
    desktop: vantar,
    mobile: vantarMobile,
  },
  {
    slug: "oselu",
    name: "Oselu Irabor",
    type: "Website",
    sector: "Portfolio",
    description:
      "A portfolio for a visual artist, illustrator and designer working out of Kaduna, Nigeria.",
    url: "https://www.oselu.studio/",
    domain: "oselu.studio",
    color: "#fe4124",
    chrome: "light",
    desktop: oselu,
    mobile: oseluMobile,
  },
  {
    slug: "built-not-prompted",
    name: "Built, not Prompted",
    type: "Website",
    sector: "Education",
    description:
      "Our own four-week course: ship a real, deployed MVP with AI agents.",
    url: "https://bnp.kaykav.academy/",
    domain: "bnp.kaykav.academy",
    color: "#285898",
    chrome: "light",
    desktop: bnp,
    mobile: bnpMobile,
  },
  {
    slug: "hirequick",
    name: "HireQuick",
    type: "Website",
    sector: "Events",
    description:
      "A simpler way to find, book and coordinate verified event ushers, with upfront pricing.",
    url: "https://hirequick.agency/",
    domain: "hirequick.agency",
    color: "#3c8824",
    chrome: "light",
    desktop: hirequick,
    mobile: hirequickMobile,
  },
  {
    slug: "tfcs-africa",
    name: "The Film & Content School Africa",
    type: "Website",
    sector: "Education",
    description:
      "A hands-on film school in Kaduna. Three tracks, twelve weeks, one premiere.",
    url: "https://filmschool.africa/",
    domain: "filmschool.africa",
    color: "#f3e46e",
    chrome: "light",
    desktop: filmschool,
    mobile: filmschoolMobile,
  },
];

export const projectTypes: ProjectType[] = ["Website", "Design System"];

export const bySlug = (slug: string) => {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return project;
};
