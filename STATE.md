# STATE.md — ClinicFlow

> Last updated: 2026-02-27T12:40:00+05:30

## Current Status

**Milestone 1 (MVP)** — ✅ Complete
**Active work** — None (ready for Milestone 2)

## What Works

- Google OAuth login (NextAuth v5)
- Dashboard with sidebar, search bar, responsive mobile menu
- Schedule page: day/week/month view toggle, stats cards, appointment list
- Appointment CRUD with Google Calendar auto-sync
- Patient CRUD with search, card grid, inline editing
- Patient detail with appointment history
- Settings page with preferences and toggles
- Build passes with 0 errors (12 routes)

## Known Issues / Tech Debt

- `<img>` used for user avatar (should use `next/image`)
- No automated tests yet
- Settings save to localStorage (should persist to DB)
- No loading states on patient detail save
- Search in top bar not wired to results yet (cosmetic only)

## Recent Changes

| Date       | Change                                       | Files                                  |
| ---------- | -------------------------------------------- | -------------------------------------- |
| 2026-02-27 | MVP complete — full build passes             | All files                              |
| 2026-02-27 | Downgraded Prisma v7→v6 for build compat     | `prisma/schema.prisma`, `src/lib/prisma.ts` |
| 2026-02-27 | Fixed TypeScript type narrowing in API routes | `src/app/api/appointments/*`           |
| 2026-02-27 | Added CodeRabbit config + GSD state files    | `.coderabbit.yaml`, `*.md`             |

## Dependencies to Watch

| Package    | Version    | Notes                                       |
| ---------- | ---------- | ------------------------------------------- |
| next       | 16.1.6     | Stable                                      |
| next-auth  | 5.x (beta) | May have breaking changes                   |
| prisma     | 6.19.2     | v7 had build issues; stay on v6             |
| googleapis | latest     | Stable                                      |

## Decisions Made

1. **SQLite for dev** — Zero setup, swap to PostgreSQL for prod
2. **Prisma v6** — v7 requires driver adapters incompatible with Next.js build
3. **CSS Modules** — Per user preference, no Tailwind
4. **Server-side auth checks** — Every API route validates session before queries
5. **Graceful calendar sync** — Google API failures are caught and logged, never block responses
