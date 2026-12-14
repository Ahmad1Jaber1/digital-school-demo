# Digital School — Full Project Specification (for the Engineering Team)

Owner: Ali Al-Zaghal, AL-JADRIYA Educational Technology Division
Version: 1.0 (12 Dec 2026)
Audience: AI/software engineering team

---

## 1. Vision

A **paperless school**. Every textbook, assignment, mark, lesson plan, attendance record and school document lives in one system. Each student carries one tablet instead of a school bag. Each teacher has a dashboard instead of paper files. The principal sees the whole school, live. Parents see their child's day.

Target segment: preschool / early primary (KG–Grade 4). Design implication: **very young users, so UI must be playful, large-touch, minimal text, voice-friendly, Arabic-first (RTL) with English.**

Commercial model: school pays a one-time setup fee plus a **yearly license fee** (per school, tiered by student count), plus tablet supply as an optional bundle.

## 2. Product Principles

1. **Offline-first.** Tablets must work without internet and sync later. Schools in Jordan/Iraq have unreliable connectivity.
2. **Child-safe by design.** Minimal data, no ads, no open web, locked-down tablets (kiosk/MDM).
3. **Arabic-first, RTL native**, bilingual (AR/EN).
4. **Multi-tenant.** One platform, many schools, strict data isolation.
5. **Interactive, not just PDFs.** Books are digitized into interactive lessons (audio, animation, games, quizzes).
6. **Privacy before tracking.** Location features are opt-in per school, consented by parents, on-campus only (see §9).

## 3. User Roles and Surfaces

| Role | Surface | Main capabilities |
|---|---|---|
| Student | Tablet app (Android, kiosk mode) | Books, interactive lessons, games, assignments, marks, schedule, attendance check-in, digital ID card/wallet balance |
| Teacher | Tablet/web dashboard | Class roster, lesson plans, books, assign homework, grading, attendance, behavior notes, messaging, live class map |
| Principal / Manager | Web admin dashboard | All students and teachers, lesson plan oversight, analytics, attendance, live campus view, reports |
| School Admin / Registrar | Web admin | Enrolment, profiles, classes, timetable, fees, user management |
| Parent | Mobile app (iOS/Android) | Child status (in school / not), attendance, marks, assignments, announcements, wallet top-up, messages |
| Super Admin (AL-JADRIYA) | Platform console | Tenants, licensing, billing, content library, monitoring, support |

## 4. Functional Modules

### 4.1 Digital Library and Content
- Ingest publisher books (PDF/EPUB) and convert to the internal **lesson format** (pages + interactive blocks).
- Content pipeline: scan/OCR (Arabic OCR), page segmentation, AI-assisted conversion of exercises into interactive widgets (drag-drop, match, fill, draw, record voice).
- Audio read-aloud (Arabic TTS) per page; highlight-as-read.
- Content versioning, per-school catalog, licensing flags (publisher rights).
- Annotation: students draw/write on pages (stylus), saved per student.
- Offline packs: download by class/term.

### 4.2 Student Experience
- Home screen: today's schedule, today's tasks, avatar, stars/rewards.
- Gamification: points, badges, streaks, mini-games linked to curriculum.
- Assignments: open, complete (type/draw/record/photo), submit.
- Marks and feedback view (age-appropriate: stars/emoji for young ages, numeric for older).
- Digital ID card (QR/NFC), canteen wallet balance.
- Safe-mode: no external browsing; parental/teacher approved content only.

### 4.3 Teacher Tools
- Lesson planner: templates by curriculum, link to book pages, objectives, resources, assessment. AI assistant to draft plans and differentiate for levels.
- Class view: roster, attendance, live student status.
- Assignment builder and auto-grading for objective questions; manual grading with rubric; AI-assisted feedback suggestions (teacher approves).
- Gradebook and term report generation.
- Behavior and notes log.
- Messaging to parents (templated, translated).
- Teacher's own attendance check-in.

### 4.4 Management Dashboard
- Overview KPIs: attendance today, classes in session, assignments completion, average marks, tablet health.
- Drill-down: school → grade → class → student / teacher.
- Lesson plan oversight: submitted/approved/missing; comment and approve workflow.
- Reports: attendance, performance, engagement, export PDF/Excel.
- Announcements and events.
- Audit log.

### 4.5 Student and Teacher Profiles (Database-Backed)
Student profile: name, DOB/age, grade/class, photo, guardians, emergency contacts, medical notes (restricted), ID card number, wallet, attendance history, marks, assignments, behavior notes, device assigned.
Teacher profile: name, subjects, classes, contact, contract info (restricted), lesson plans, attendance, device assigned.

### 4.6 Wallet / Student Card
- Digital card (QR/NFC) with balance for canteen/activities.
- Parent top-up; spending limits and item restrictions set by parent.
- Ledger with immutable transactions. Payment gateway integration phase 2 (local gateways).

### 4.7 Attendance (Geofenced Check-in)
- Each school has a defined campus **geofence** (polygon) and optionally per-room zones.
- Student/teacher check-in is allowed **only when the device is inside the geofence**; otherwise rejected and logged.
- Validation: GPS + Wi-Fi/BLE beacon confirmation + device-integrity check (mock-location detection). Teacher can also confirm attendance manually per class (period-based attendance).
- Automatic arrival/departure events; absence alerts to parents.

### 4.8 Live Campus View ("Virtual School")
- A visual, map-style/floor-plan digital twin of the school: classrooms, corridors, playground.
- A classroom card shows e.g. "Grade 2-A: 24/25 present", with student dots/avatars.
- Positioning modes (see §9): **room-level presence via BLE beacons / Wi-Fi** indoors; GPS only for outdoor/campus boundary. Real indoor accuracy from GPS alone is not reliable.
- Principal and teachers see live view. Parents see a **simplified status only** ("In class", "In playground", "Left school"), not a live moving dot, unless the school explicitly enables it.
- Role-based visibility and time limits (school hours only).

### 4.9 Communication
- Announcements, parent–teacher messaging, push notifications (arrival, departure, assignment due, marks published).
- Moderated: no student-to-student free chat.

### 4.10 Administration and Licensing
- Tenant onboarding, branding (school logo/colors), academic year setup, class/section creation, timetable, bulk import (CSV/Excel).
- License management: yearly subscription, student cap, feature flags, renewal reminders.

## 5. Architecture

### 5.1 Overview
- **Clients:** Student app (Android, Flutter or native Kotlin; kiosk mode), Teacher app/web (Flutter/React), Admin web (React/Next.js), Parent app (Flutter).
- **Backend:** API gateway + modular services (start as modular monolith, split later): Auth, Users/Profiles, Content, Learning (assignments, grades), Attendance/Location, Messaging/Notifications, Wallet, Reporting, Licensing.
- **Data:** PostgreSQL (primary, row-level security per tenant), Redis (cache, presence), object storage (S3-compatible) for books/media, time-series store (TimescaleDB or similar) for location/presence events, search (OpenSearch optional).
- **Realtime:** WebSocket / MQTT for presence and dashboard updates.
- **Sync:** Local DB on tablet (SQLite) with conflict-resolution sync engine; delta sync, background upload.
- **AI services:** OCR + document understanding, TTS (Arabic), content conversion, lesson-plan assistant, feedback assistant. All AI outputs teacher-reviewed before reaching students.
- **Device management:** MDM (Android Enterprise / Headwind MDM / commercial) for kiosk lock, app deployment, remote wipe, health.
- **Hosting:** Cloud region with data residency options (Jordan/Iraq/GCC requirements to be confirmed); on-prem edge server option per school for sync and local content caching.

### 5.2 Key Technical Decisions to Confirm
1. Android tablets only for students (recommended) vs iOS.
2. Cloud provider and data residency.
3. Indoor positioning approach (BLE beacons vs Wi-Fi RTT vs per-room check-ins) — pilot test needed.
4. Build vs buy MDM.
5. Publisher licensing for books (legal prerequisite).

## 6. Data Model (Core Entities)

- `tenant` (school), `academic_year`, `term`
- `user` (id, role, auth), `student`, `teacher`, `guardian`, `staff`
- `guardian_student` (relationship, consent flags)
- `grade`, `class`, `class_enrollment`, `subject`, `timetable_slot`
- `book`, `book_version`, `lesson`, `lesson_block`, `content_asset`
- `lesson_plan` (teacher, class, date, status, approvals)
- `assignment`, `assignment_item`, `submission`, `grade_entry`, `rubric`
- `attendance_event` (user, type: check_in/out, method, geofence_result, device_id, timestamp)
- `geofence` (tenant, polygon, zones), `beacon`, `presence_event`
- `device` (serial, assigned_to, mdm_status, last_seen)
- `wallet`, `wallet_transaction`
- `message`, `announcement`, `notification`
- `license` (tenant, plan, seats, valid_until), `audit_log`

All tenant tables include `tenant_id` with row-level security.

## 7. Security and Privacy

- Authentication: students via QR/PIN/picture-password on assigned device (no email for young kids); staff/parents via phone OTP/email + MFA for admins.
- RBAC + tenant isolation + audit log of every access to sensitive data.
- Encryption in transit (TLS) and at rest; field-level encryption for sensitive fields (medical, contact).
- Device: kiosk lock, no sideloading, remote wipe, encrypted storage.
- Data minimization and retention policy; deletion on request.
- Backups, DR plan, penetration test before launch.
- Compliance: review Jordan Personal Data Protection Law, Iraq requirements, and international norms for children's data (e.g. GDPR-K / COPPA principles) as design baseline.

## 8. Non-Functional Requirements

- 99.5% uptime for cloud services; app fully usable offline for a school day.
- Support 1,000 students/school at launch, 50+ tenants; design for 100k students.
- Dashboard live latency < 5 s.
- Arabic RTL everywhere; accessibility (large targets, high contrast, audio support).
- Observability: logging, metrics, alerting, crash reporting.

## 9. Location Tracking — Constraints and Safeguards (Important)

**HARD RULE (owner decision, 12 Dec 2026): tracking works ONLY inside the school.** The system never records or shows a device's location outside the school geofence. When a device leaves the campus, tracking stops and only a "left school" event is stored. No home, route or off-campus location is ever collected.

1. **GPS does not work reliably indoors** (typically 5–50 m error, often no fix). Use **BLE beacons or Wi-Fi positioning for room-level presence**; GPS only for campus entry/exit.
2. **Children's location is highly sensitive data.** Requirements:
   - Written parental consent at enrolment, with opt-out path.
   - Tracking active **only inside school geofence and school hours**.
   - Role-limited access; parents see status, not exact movement (default).
   - Short retention for raw location (e.g. 30 days), longer only for attendance summaries.
   - Clear privacy notice; school as data controller, AL-JADRIYA as processor (contract).
3. Battery impact: batch location, adaptive sampling.
4. Anti-spoofing: mock-location detection, beacon cross-check, MDM enforcement.

## 10. Phased Roadmap

**Phase 0 — Discovery (2–3 weeks):** Pilot school requirements, curriculum selection, publisher licensing, hardware choice, legal review.
**Phase 1 — Demo (3–4 weeks):** See `DIGITAL_SCHOOL_DEMO_SPEC.md`.
**Phase 2 — MVP / Pilot (3–4 months):** Auth, profiles, library (2–3 books converted), student app, teacher dashboard, assignments/marks, attendance with geofence, admin dashboard, parent app (basic), MDM.
**Phase 3 — Live Campus + Wallet (6–8 weeks):** Beacon-based presence, live view, wallet.
**Phase 4 — Scale (ongoing):** AI content pipeline, more grades/curricula, analytics, multi-school rollout, integrations (ministry/government reporting if applicable).

## 11. Team Structure (Suggested)

Product owner (Ali), tech lead, 2 backend, 2 mobile (Flutter/Android), 1 web frontend, 1 AI/content-pipeline engineer, 1 DevOps/MDM, 1 UX designer (child UX), 1 QA, part-time legal/privacy advisor and pedagogy consultant.

## 12. Acceptance Criteria for MVP

- 1 pilot school, 3 classes, 75 students, 6 teachers, 1 principal running a full week without paper for covered subjects.
- Attendance check-in works only inside geofence; rejects outside with audit log.
- Tablet works offline for a full school day and syncs afterwards.
- Principal sees class presence live; parents see child status.
- Zero cross-tenant data leakage in security tests.

## 13. Open Questions for Ali

1. Which curriculum and grades for the first school?
2. Publisher permission for books — who handles it?
3. Tablet brand/spec and who supplies them (AL-JADRIYA bundle)?
4. Should parents ever see live location, or status only?
5. Target countries first (Jordan vs Iraq) and hosting location?
6. Pricing target per student per year?
