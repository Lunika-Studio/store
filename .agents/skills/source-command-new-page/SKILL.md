---
name: "source-command-new-page"
description: "Migrated source command `new-page`"
---

# source-command-new-page

Use this skill when the user asks to run the migrated source command `new-page`.

## Command Template

# New Page

Scaffold a storefront page following `.claude/skills/page/SKILL.md`.

## Usage

```
/new-page <page-name>
```

## Create

```
pages/<page-name>/
  index.page.tsx      # Head + getServerSideProps + PageContextProvider
  _context.tsx        # PageContextProvider (default) + usePageContext (named)
  _components/
    page-content.tsx
```

## Rules

- Add the route to `ROUTES` in `src/constants/url.ts`
- Data fetched in `getServerSideProps` through a service
- Head with title and description (Indonesian)
- Loading, error, empty states
- `npm run typecheck && npm run build`

See `.claude/templates/page-template.md`.
