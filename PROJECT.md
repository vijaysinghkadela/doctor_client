# PROJECT.md — ClinicFlow

## Vision

A clean, intuitive clinic management dashboard for solo-practice doctors. Manage patients, schedule appointments, and keep Google Calendar in sync — all from one place.

## Tech Stack

| Layer      | Technology                            |
| ---------- | ------------------------------------- |
| Framework  | Next.js 16 (App Router, TypeScript)   |
| Auth       | NextAuth v5 — Google OAuth 2.0        |
| Database   | SQLite via Prisma ORM (v6)            |
| Calendar   | Google Calendar API v3                |
| Styling    | CSS Modules + design tokens           |
| Icons      | Lucide React                          |
| Dates      | date-fns                              |

## Architecture Principles

- **Server-first**: API routes and layouts are server components where possible
- **Auth-gated**: Every API route checks `session.user.id` before proceeding
- **Graceful sync**: Google Calendar operations never block or crash the main flow
- **Mobile-ready**: Responsive sidebar collapses to hamburger on small screens

## Constraints

- Single-provider (one doctor) for MVP
- SQLite for local dev (swappable to PostgreSQL for production)
- No offline mode — real-time data when online
- HIPAA-adjacent: minimize PHI in calendar events, encrypt at rest in production
