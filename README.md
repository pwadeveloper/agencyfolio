# KayKav Academy: Selected Work

A one-page portfolio for KayKav Academy. Every project card links out to the live site.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3100
pnpm build      # production build (fully static)
```

## Edit content

- **Projects:** `lib/projects.ts`. Each entry has a name, type (`Website` or `Design System`), sector, description, URL, a brand colour for its card panel, and two screenshots.
- **Screenshots:** `public/work/<slug>.jpg` (desktop, 1600×1000) and `public/work/mobile/<slug>.jpg` (mobile, 640 wide). Replace a file with the same name to refresh it.
- **Contact email and course link:** `lib/site.ts`.

## Sections

| Section | File | Notes |
| --- | --- | --- |
| Nav | `components/nav.tsx` | Floating pill |
| Hero | `components/hero.tsx` | Screenshot mosaic with the wordmark. Keep dark screenshots in the bottom row so the white type reads. |
| Intro | `components/intro.tsx` | Statement and project marquee |
| Works | `components/works.tsx` | Filter by type, Grid or List view. List view shows a cursor-following preview on mouse devices. |
| Let's connect | `components/connect.tsx` | Curved 3D carousel (drag to scrub, pauses on hover) and copy-email box |
| Footer | `components/footer.tsx` | Links and full-width wordmark |

All motion respects `prefers-reduced-motion`.
