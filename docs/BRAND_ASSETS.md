# Lulika brand assets

Source: user-supplied lulika-studio-logos.zip, 5 December 2026. PNG originals are copied unchanged into public/brand in this repository.

- lulika-horizontal.png: 1474 × 560; used in the header.
- lulika-vertical.png: 1100 × 950; retained for stacked placements.
- lulika-icon.png: 1024 × 1024; source for all favicons.

All originals are opaque, with cream #FDF6EE and brown #433021. Header surfaces match the cream so the logo canvas blends without removing its background.

Favicons are deterministic Lanczos resizes of the supplied icon: favicon.ico contains 16, 32, 48, and 64px PNG frames; PNG favicon files are 16 and 32px; apple-touch-icon.png is 180px. Next.js metadata links these local assets. No external image requests or new logo artwork are required.
