# Digital School — Demo Specification

Purpose: a **clickable, believable demo** to present to a school. Not production. Goal is to make the principal say "I want this."
Timeline target: 3–4 weeks. Suggested stack: Lovable/React web demo + Flutter or web-based tablet UI, Supabase/Postgres with seeded data, simulated live data.

---

## 1. Demo Story (10–12 minutes)

Told as one school day, "Sara's day at Al-Noor Kindergarten" (use the prospect school's name and logo for the real pitch).

1. **Morning arrival** — Student taps tablet, check-in succeeds on campus. Parent phone buzzes: "Sara arrived at 7:52."
2. **Check-in fails outside** — Show attempt from outside the geofence → rejected. (Simulated location toggle.)
3. **Student tablet** — Home screen, today's schedule, open an Arabic reading book, hear audio read-aloud, do an interactive exercise (drag-and-drop), earn a star.
4. **Teacher dashboard** — Class roster 24/25 present, lesson plan for today linked to book page, assign homework, grade a submission, send a note to a parent.
5. **Principal dashboard** — School KPIs, live campus map with classrooms and student counts, lesson plan approval queue, attendance report export.
6. **Live virtual school** — Floor-plan view: classrooms light up, avatars move to the playground at break time (simulated), counts update.
7. **Parent app** — Child status "In class", marks, homework, wallet balance, announcement.
8. **Paper saved** — closing slide with cost of paper vs yearly license.

## 2. Demo Scope

### In scope (real UI, seeded/simulated data)
- Student tablet app: home, library (2 sample books), interactive lesson (1), assignment, marks, ID card.
- Teacher dashboard: roster, lesson plan, assignment builder (simple), gradebook.
- Principal dashboard: KPIs, lesson plan oversight, reports, live campus map.
- Parent app: status, attendance, marks, homework, announcement.
- Geofenced check-in simulation with a map and a "location simulator" control for the presenter.
- Live view driven by a **simulation script** (timeline of student movements) over WebSocket/realtime.
- Arabic RTL + English toggle. School branding switch (logo and color).

### Out of scope for demo
Real GPS/beacon hardware, real payments, real book conversion pipeline, MDM, offline sync, real authentication hardening.

## 3. Seed Data

- 1 school, 2 grades, 3 classes, 25 students in the featured class (names, avatars, photos as cartoon avatars — no real child photos).
- 8 teachers, 1 principal, 25 parent accounts (demo).
- 2 sample books (1 Arabic reading, 1 math) with 6–10 pages each, audio per page.
- 1 interactive lesson with 3 exercise types.
- 2 weeks of attendance history, marks, assignments.
- Floor plan: 6 classrooms, corridor, playground, entrance, canteen.

## 4. Screens List

**Student:** login (picture/QR), home, library, book reader, exercise, rewards, marks, ID card.
**Teacher:** login, class dashboard, lesson planner, assignment builder, grading, messages.
**Principal:** overview, live campus, classes list, teacher list, lesson plan approvals, reports, announcements.
**Parent:** home (child status), attendance, marks, homework, wallet, messages.
**Presenter panel (hidden):** simulate location, advance time, trigger arrival/break/dismissal, reset demo data.

## 5. Simulation Engine

- JSON scenario: timestamped events (`arrive`, `enter_room`, `leave_room`, `check_in_rejected`, `submit_assignment`).
- Playback speed control (1x, 10x, 60x).
- Emits to the same realtime channel the production design will use, so the demo UI is reusable.

**Tracking rule in the demo:** students are shown only while inside the school. When a simulated student leaves, the dot disappears and the status becomes "Left school"; nothing outside the campus is ever displayed.

## 6. Demo Success Criteria

- Runs reliably on a laptop + projector and on one tablet + one phone, even **offline** (local build / recorded fallback video).
- Complete scenario runs in under 12 minutes with no manual data fixes.
- Switch to the prospect school's name/logo in under 2 minutes.
- A "reset" button restores the initial state.

## 7. Deliverables from the Team

1. Hosted demo + local fallback package.
2. Presenter script (screen by screen).
3. 3-minute screen-recorded backup video.
4. Reset/seed scripts.

## 8. Risks

- Live-location realism: keep it clearly labelled "simulated" in the demo and explain real room-level tracking uses BLE beacons.
- Child data: never use real photos/names of children in the demo.
