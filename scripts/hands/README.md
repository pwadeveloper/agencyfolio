# Header hands: how the assets are made

Everything in `public/hero/` comes from these scripts. Re-render when the project list or screenshots change.

- `field.npz`: the two hands as a tone map (0 to 1 ink density) with a mask for each hand, drawn from the Creation of Adam reference.
- `render_loop.py`: renders the 8-second loop (240 frames at 30 fps, 2400×1050, transparent). It also writes `reveal.png`, the order in which each hand's dots appear. The site reads this file so the photo layer forms in step with the dots.
- `photo.py`: lines the photoreal hands up with the dot hands and splits them into `hand-left.webp` and `hand-right.webp`. It works from a cutout of the generated photo (made in Higgsfield with Seedream 5.5, then background removed).

Needs Python 3 with `numpy`, `scipy` and `Pillow`, `ffmpeg`, and IBM Plex Mono for the box labels.

```bash
cd scripts/hands
python3 render_loop.py field.npz ../../public/work ~/Library/Fonts/IBMPlexMono-Regular.ttf out

# Chrome, Firefox, Edge, Android: VP9 with alpha
ffmpeg -framerate 30 -i out/frames/%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 42 \
  -row-mt 1 -auto-alt-ref 0 -an ../../public/hero/hands.webm
# Safari and every iOS browser: HEVC with alpha (macOS only, uses VideoToolbox)
ffmpeg -framerate 30 -i out/frames/%04d.png -c:v hevc_videotoolbox -alpha_quality 0.6 -q:v 30 \
  -tag:v hvc1 -pix_fmt bgra -an -movflags +faststart ../../public/hero/hands-hevc.mp4

cp out/reveal.png ../../public/hero/reveal.png
# Posters: frame 0 (start of the loop) and frame 150 (hands settled, for reduced motion)
python3 -c "from PIL import Image; Image.open('out/frames/0000.png').save('../../public/hero/poster.webp', lossless=True); Image.open('out/frames/0150.png').save('../../public/hero/still.webp', lossless=True)"
```

The loop's timeline (when the hands form, hold and dissolve) and the travel distances live in both `render_loop.py` and `components/hands-stage.tsx`. Change them in both places, or the photo layer will drift from the dots.
