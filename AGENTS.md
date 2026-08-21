<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# KEVARO Apparel AI Agent Guidance

- This repo is a Next.js App Router application in `src/app` using TypeScript, React 19, Next 16.2.12, Tailwind CSS v4, ESLint, `zod`, `zustand`, and client-side feature components.
- Use path alias `@/*` when importing from source files.
- Build and validation commands:
  - `npm run dev`
  - `npm run build`
  - `npm run start`
  - `npm run lint`
- There is no dedicated test setup found in this repo.

## Key project conventions

- `src/app` is the app entrypoint. `src/app/layout.tsx` defines the root layout and theme init script.
- Server components are default. Add `"use client"` only to files requiring browser APIs, hooks, state, event handlers, forms, or interactivity.
- Layout and page structure are organized under `src/components/layout`, `src/components/product`, and `src/components/shared`.
- Feature modules live under `src/features`, including cart and shop UI, product purchase form, and mobile filter/drawer logic.
- Commerce logic, mock data, and mapping helpers are in `src/lib/commerce` and `src/lib/*`.
- Persistent cart state is implemented in `src/stores/cart-store.ts` using `zustand` and `zod`.
- Global CSS is in `src/app/globals.css`.

## Recommended agent behavior

- Preserve the server/client boundary and do not convert a server component to client unless the task requires it.
- Keep the existing minimal `next.config.ts` unchanged unless necessary.
- When editing layout or page metadata, maintain the current `Metadata` and structured-data patterns.
- For UI changes, follow the existing component structure and CSS utility classes.
- Prefer local changes in the existing app router tree rather than introducing a separate pages directory.

## Notes

- `CLAUDE.md` points to this file, so updates here cover both agent entrypoints.
- The repository currently appears scaffolded from a Next.js starter with custom product/cart/shop sections.
