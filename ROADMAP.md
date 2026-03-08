# ROADMAP.md — ClinicFlow

## Milestone 1: MVP ✅ (Complete)

> Core dashboard with auth, scheduling, patient management, and Google Calendar sync.

### Phase 1: Scaffolding ✅

- [x] Next.js project with TypeScript + App Router
- [x] Prisma schema (User, Patient, Appointment)
- [x] SQLite database with initial migration
- [x] CSS Modules design system (globals.css)

### Phase 2: Authentication ✅

- [x] NextAuth v5 with Google OAuth
- [x] Calendar scope (`https://www.googleapis.com/auth/calendar`)
- [x] Protected API routes and dashboard layout
- [x] Login page with glassmorphic design

### Phase 3: Core APIs ✅

- [x] Patient CRUD (`/api/patients`, `/api/patients/[id]`)
- [x] Appointment CRUD (`/api/appointments`, `/api/appointments/[id]`)
- [x] Calendar events endpoint (`/api/calendar/events`)
- [x] Search by patient name

### Phase 4: Dashboard UI ✅

- [x] Sidebar navigation with active states
- [x] Schedule page (day/week/month views, stats cards)
- [x] Appointment modal (patient search, type/status chips)
- [x] Patient list (card grid, search, create modal)
- [x] Patient detail (inline edit, appointment history)
- [x] Settings page (clinic info, schedule prefs, toggles)

### Phase 5: Google Calendar Sync ✅

- [x] Create events on appointment creation
- [x] Update events on appointment edit
- [x] Delete events on appointment removal
- [x] Automatic token refresh

---

## Milestone 2: Polish & UX (Planned)

> Improve user experience and add quality-of-life features.

### Phase 6: UX Improvements

- [ ] Dark mode toggle
- [ ] Keyboard shortcuts (Ctrl+N for new appointment)
- [ ] Appointment drag-and-drop on calendar grid
- [ ] Toast notifications for actions
- [ ] Optimistic UI updates

### Phase 7: Data Enhancements

- [ ] Recurring appointments
- [ ] File attachments on patient records
- [ ] Appointment notes with rich text
- [ ] Export patient data (CSV/PDF)

---

## Milestone 3: Communication (Planned)

> Appointment reminders and notifications.

### Phase 8: Notifications

- [ ] Email reminders (SendGrid/Resend)
- [ ] SMS reminders (Twilio)
- [ ] In-app notification center
- [ ] Configurable reminder timing

---

## Milestone 4: Scale (Planned)

> Multi-provider and production readiness.

### Phase 9: Multi-Provider

- [ ] Receptionist/assistant role with limited permissions
- [ ] Multiple doctor profiles
- [ ] Shared calendar views

### Phase 10: Production

- [ ] PostgreSQL migration
- [ ] HIPAA-compliant hosting
- [ ] Audit logging
- [ ] Rate limiting on API routes
- [ ] Billing/invoicing integration
