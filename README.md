# Kaykav Studios: Selected Work

A one-page portfolio for Kaykav Studios. Every project card links out to the live site.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3100
pnpm build      # production build (fully static)
```

## Edit content

- **Projects:** `lib/projects.ts`. Each entry has a name, type (`Website` or `Design System`), sector, description, URL, a brand colour for its card panel, and two screenshots.
- **Screenshots:** `public/work/<slug>.jpg` (desktop, 1600×1000) and `public/work/mobile/<slug>.jpg` (mobile, 640 wide). Replace a file with the same name to refresh it.
- **Contact email and course link:** `lib/site.ts`. The email is stored in two parts and only joined when a visitor clicks a contact button, which opens their mail app. It is never shown on the page.

## Sections

| Section | File | Notes |
| --- | --- | --- |
| Nav | `components/nav.tsx` | Floating pill |
| Hero | `components/hero.tsx`, `components/hands-stage.tsx` | Looping Creation of Adam hands built from glitching boxes of our work (transparent video), then the studio statement. On mouse devices, hovering the hands reveals photoreal hands through a mesh lens. Assets in `public/hero/`, made by `scripts/hands/`. |
| Works | `components/works.tsx` | Filter by type, Grid or List view. List view shows a cursor-following preview on mouse devices. |
| Let's connect | `components/connect.tsx` | "Contact us" opens the visitor's mail app (address never displayed) |
| Footer | `components/footer.tsx` | Links and full-width wordmark |

The custom cursor (`components/cursor.tsx`) is a tracking box like the ones in the header loop. It snaps around links and buttons and frames the photo lens over the hands. It only runs on mouse and trackpad devices; touch screens keep their normal behaviour.

All motion respects `prefers-reduced-motion`: the header shows a still of the settled hands instead of the loop.

## Share image

`app/opengraph-image.jpg` is the image shown when the site is shared. It is the header itself once the hands have joined: a 1200×630 window at 2× scale (2400×1260), with the video paused at 5 seconds (frame 150). Next.js turns it into the `og:image` and `twitter:image` tags, and `app/opengraph-image.alt.txt` holds its alt text. Retake it whenever the header changes. On Vercel the image link uses the production domain automatically; anywhere else, set `metadataBase` in `app/layout.tsx`.
