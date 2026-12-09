# Lunika UI direction

Source: the user's shared brief: minimalist, playful, warm, modern, mobile-first commerce.

Reading this as: a small 3D-print product store for Indonesian shoppers, with warm workshop character; ENERGY 2 / RHYTHM 2 / MOTION 1.

- Warm ivory surfaces evoke a physical studio and keep product colors prominent. A fixed light theme matches this product-viewing context; do not distort product previews with a theme treatment.
- Dark brown ink gives readable contrast on ivory. Terracotta is reserved for the main buying or recovery action.
- Use a system rounded sans stack for friendly, readable small-screen forms without remote font requests. Header branding uses the logo approved on 2026-12-09: cube mark on the left, with bold lowercase lunika above larger bold studio, both text lines aligned left. Use the transparent PNGs at the existing /brand/ URLs, with brown artwork and no added background. The old vertical logo is removed; retain the existing icon and favicons.
- Store width is 700px, centered, with 16px horizontal padding on mobile and 32px from 580px up. Home and catalog start with category filters and products below the compact brand header. The user removed the visible catalog title, introduction, and search while the assortment is small. Keep useful empty/error states. No marketing hero, invented collection, testimonial, or fake product shot.
- Keep the header, category filters, and inventory compact; tighter spacing connects fields and labels. Product grids are regular because equal products require comparison.
- Soft asymmetric corners on the intro and empty-state panels echo the softened edges of printed desk objects. Inputs use smaller corners to remain visibly editable.
- Motion is limited to hover/press feedback. No auto-rotation or continuous decorative animation.
- Admin uses the same ink and accent with denser content and explicit labels. Product management should determine its final navigation once implemented.
- Reserve media dimensions, visible focus states, 44px touch targets, and loading/error/empty states. Keep customer pages free of implementation details.
- Implement with Tailwind CSS 4 and shadcn/ui source components local to this repo. The small shadow on shadcn inputs distinguishes editable fields; controls keep the terracotta primary action and studio palette.
