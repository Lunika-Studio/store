# Conventions

## Page Convention

- Route entry: `pages/<page>/index.page.tsx`
- Page context: `_context.tsx`; page components: `_components/`; page hooks/utils inside the folder
- `/` uses `pages/index.page.tsx` with internals in `pages/home/`

```
pages/produk/
├── index.page.tsx    # Head + getServerSideProps + PageContextProvider
├── _context.tsx      # PageContextProvider + usePageContext
└── _components/
    └── page-content.tsx
```

## Components

- Functional, arrow functions, typed props
- **Default export** for pages, components, providers; **named export** for hooks, utils, services, types
- shadcn/ui primitives in `src/components/ui/`; shared feature components in `src/components/<feature>/`
- Every list/detail view handles loading, error, and empty states honestly

## Hooks

- Start with `use`; reusable → `src/hooks/`, page-specific → page folder

## Styling

- Tailwind only; tokens in `src/styles/main.css`
- Mobile-first, max width 700px centered
- No inline styles unless unavoidable (e.g. dynamic background image)

## Copy & Commerce

- Indonesian copy, integer IDR via `src/utils/number.ts`
- Never fabricate products, prices, bank details, reviews, stock, or metrics
- Server is the source of truth for prices and totals — never compute payable totals only on the client

## Services

- One file per domain in `src/services/`, endpoint paths from `src/constants/endpoints.ts`
- Use `Get` from `api/get` — never raw axios
- Return `{ status, data, message }`

## shadcn/ui First

- For every UI component, use shadcn/ui first. Before writing a custom component, check whether shadcn has it (table, dialog, select, badge, card, tabs, dropdown-menu, form controls, ...) and add it to `src/components/ui/`.
- Only build a custom component when shadcn has no equivalent, and compose it from shadcn primitives. Restyle through `className` and theme tokens, not by forking the primitive.
- Add primitives with `npx shadcn@latest add <name>`, then review the diff: the CLI misreads the `utils` alias in `components.json` (`@/utils/classname`) and writes `import { cn } from "cn"` and adds a bogus `cn` npm package. Fix the import to `@/utils/classname` and revert `package.json` / `package-lock.json` before committing.
- Keep the primitive files close to upstream; page-specific tweaks live in the page's `_components/`.
