# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`eduaiii/frontend` — React 19 + Vite 8 single-page app, written in **TypeScript (TSX)**. Despite the `"name": "frontend"` and the default Vite README, this is a TypeScript project, not JavaScript.

## Commands

```bash
npm run dev       # Vite dev server with HMR
npm run build     # tsc -b (type-check via project references) then vite build
npm run preview   # Preview the production build
npm run lint      # ESLint (flat config, eslint.config.js)
```

`npm run build` runs `tsc -b` first, so a type error fails the build even though Vite itself does not type-check. There is no test runner configured.

## Architecture

This is **EduAI**, an AI quiz/education app. The frontend currently runs entirely on mock data; the .NET backend is not wired in yet.

- **`src/App.tsx` is the whole "router".** It holds auth state (`useState<AuthUser | null>`) and switches between `LoginScreen`, then `TeacherDashboard` or `StudentQuiz` based on `user.role`. There is no routing library or global state store — add one deliberately if the screen count grows.
- **`src/services/api.ts` is the seam.** Screens read/write data only through its functions (`login`, `fetchQuiz`, `submitQuiz`, `fetchAnalytics`). Each returns mock JSON after a simulated `delay(...)`. When the backend is ready, replace the function bodies with `fetch(...)` — **keep the signatures and return types identical** so screens need no edits. Grading currently runs client-side in `submitQuiz` against the mock; on the real backend it moves server-side.
- **`src/types/`** (`quiz.ts`, `analytics.ts`, `auth.ts`) are the data contracts and deliberately mirror what the backend will expose (`Quiz`, `GradeResult`, `ClassAnalytics`). Keep them in sync with the backend models.
- **`src/mocks/`** (`quizMock.json`, `analyticsMock.json`) back the API layer until the backend exists.
- The core product concept is **diagnostic feedback**: questions carry a `conceptualTopic`, grading returns per-question `diagnosticExplanation`, and the teacher dashboard aggregates these into per-topic `failureRatePercentage` with severity tiers.

## Conventions

- **Styling is Tailwind CSS v4.** `src/index.css` starts with `@import "tailwindcss";` and the plugin is wired via `@tailwindcss/vite` in `vite.config.ts` (no `tailwind.config.js` / PostCSS config in v4). Use utility classes directly in JSX — that is the established pattern across every screen. The CSS custom properties / dark-mode block in `index.css` are leftover base styles, not the primary styling approach.
- `public/icons.svg` exists but is **not currently referenced** by any component; the screens use text/emoji, not an SVG sprite.
- `@vitejs/plugin-react` uses the **Oxc** transformer (not SWC).
- TypeScript is strict: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, and `erasableSyntaxOnly` are on. Use type-only imports (`import type { ... }`) and avoid runtime-emitting TS syntax (enums, parameter properties) due to `erasableSyntaxOnly`.
- TS uses project references: `tsconfig.app.json` (app code under `src/`, browser/bundler settings) and `tsconfig.node.json` (Vite config). The root `tsconfig.json` only references these.
