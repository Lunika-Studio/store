---
name: "source-command-new-service"
description: "Migrated source command `new-service`"
---

# source-command-new-service

Use this skill when the user asks to run the migrated source command `new-service`.

## Command Template

# New Service

Create or extend `src/services/<domain>.tsx` following `.claude/skills/api-service/SKILL.md`.

## Usage

```
/new-service <domain-name>
```

## Rules

- Import `Get` from `api/get`
- Endpoint paths in `src/constants/endpoints.ts`, grouped in a local `endpoints` object
- Return `{ status, data, message }`, never throw
- Typed param interfaces at the top
- Keep `/* PLOP_INJECT_IMPORT */` and `/* PLOP_INJECT_FUNCTION */` markers
- Confirm the endpoint exists in `../api/src/build-app.ts`

See `.claude/templates/service-template.md`.
