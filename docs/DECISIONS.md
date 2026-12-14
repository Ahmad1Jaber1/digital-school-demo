# Decisions log

Decisions taken without asking, per the build brief ("decide, then note it here").

## Phase 1 — Foundation

| # | Decision | Why |
|---|---|---|
| 1 | Project lives in `digital-school-demo/`; specs copied to `docs/`. | Keeps the original spec files untouched next to the project. |
| 2 | Tailwind **v3.4** (not v4). | The brief asks for tokens in `tailwind.config`; v3 uses that file natively. |
| 3 | Brand colours are CSS variables holding RGB channels (`--brand-primary: 218 154 43`), and `gold-*` utilities read them. | The branding switcher can recolour the whole app at runtime, with opacity modifiers (`bg-gold-500/15`) still working. The other brand shades are derived from the one picked colour (`src/lib/brand.ts`). |
| 4 | Logo: a PNG at `src/assets/brand/logo.png` is picked up at build time (no runtime probe, so no 404 on GitHub Pages); otherwise it falls back to the SVG `LogoMark` + "AL-JADRIYA / ROBOTICS" wordmark. | Dropping in the real logo needs no code change. |
| 5 | Seed data is generated at runtime by `buildSeed(today)` with a fixed-seed PRNG (mulberry32). | It's identical on every reset, and dates are always relative to the presentation day (2 weeks of history, Sun–Thu school week). |
| 6 | The store re-seeds automatically when the persisted data is from a different calendar day or schema version. | A demo opened tomorrow never shows a stale "today". |
| 7 | Featured users: Sara Ahmad (KG2-A), her mother Layla Hassan (parent account), Ms. Rana Al-Khatib (KG2-A homeroom teacher), Ms. Muna Al-Omari (principal). | Matches the demo story. All names are generic and common; avatars are cartoon SVGs. |
| 8 | **Session (who is logged in) is per tab** (`sessionStorage`). **Demo data is shared across tabs** (`localStorage` + realtime sync). | The presenter can show the Parent app in one window and the Child app in another. Deep links work without logging in: they fall back to the featured users. |
| 9 | Language is stored separately (`ds-lang`) and is **not** synced across tabs. | Each screen can show a different language if wanted. |
| 10 | **Cross-tab sync**: every BroadcastChannel message carries the sender's `tabId`; a tab ignores its own messages, and remote patches are applied under an `applyingRemote` flag so they are never re-broadcast (no echo loops). Fallback transport: the `storage` event + persist rehydrate. | Requested addition #1. |
| 11 | `tabId` is generated per page load, **not** stored in `sessionStorage`. | Browsers copy `sessionStorage` into duplicated tabs and `window.open` windows, which would give two tabs the same id. |
| 12 | localStorage writes are coalesced (400 ms) and flushed on `pagehide`. | At 60× the sim changes state many times per second. |
| 13 | Clock ownership (Phase 6): the presenter-panel tab owns the clock; if no tab has the panel open, the **earliest-opened tab** owns it (election via hello/heartbeat messages). | Requested addition #1. Story mode and the Parent window work without the panel. |
| 14 | Child app: framed as a tablet only when the window is ≥1200×680 (projector). Parent app: framed as a phone when ≥640×600. Below those sizes, each app is full-screen. | It looks like a device on the projector and is native on a real tablet or phone. |
| 15 | The floating "Jadri" assistant is hidden on full-screen child/parent views and on the closing slide. | It would cover the bottom tab bar and the final call to action. |
| 16 | Numbers always use Western digits: Arabic formatting uses `ar-JO-u-nu-latn`. | Brief §2. |
| 17 | Bilingual *data* (names, titles) is stored as `{ ar, en }` objects. *UI chrome* strings live only in `src/i18n/*.json`. | No hard-coded UI text in components; data still switches language. |
| 18 | Reset clears `ds-demo-data` and `ds-session`, then rebuilds the seed in memory, and the sync layer broadcasts the full state. | Reset works every time and also resets other open windows. |

## Phase 2 — Child app

| # | Decision | Why |
|---|---|---|
| 19 | Arabic voice detection runs at startup (`initVoiceDetection`, which listens for `voiceschanged` and re-checks after 2.5 s). If no `ar*` voice is found, **only the presenter panel** shows a hint. The reader then uses a timed word highlight (650 ms/word) and plays no audio, rather than reading Arabic with an English voice. | Requested addition #2. |
| 20 | If an Arabic voice exists but never fires `onboundary` events (some Chrome/Windows voices), the timed highlight takes over while the audio plays. | The highlight never freezes on the first word. |
| 21 | Check-in tests the presenter's simulated pin against the campus polygon (ray casting). **Only the result (`inside`/`outside`) is stored, never coordinates.** A rejection writes an audit-log entry; a success sets presence to the class room and notifies the guardian, with the time taken from the sim clock. | DEV_SPEC §9 hard rule. |
| 22 | The location pin quick buttons ("Inside / Outside campus") were added to the presenter panel in Phase 2 so check-in can be tested now. The draggable mini-map arrives in Phase 6. | Testable at the end of each phase. |
| 23 | In the book reader, swiping right goes forward in Arabic (RTL), like a real Arabic book; in English it's swipe-left. The page-flip pivots on the spine side. | Matches the physical reading direction. |
| 24 | Each correct exercise answer gives +1 star. Finishing a book gives +1 star and the "reader" badge, and finishing the lesson gives the "lesson" badge. Submitting homework gives +1 star. Reaching 50 stars unlocks the "50 stars" badge. | A visible reward loop during the demo. |
| 25 | Homework drawings are stored as 480×300 PNG data URLs. | Small enough for localStorage and for syncing to other tabs. |
| 26 | Children's marks show only stars and an emoji face per subject (average of entries) — no numbers. | Age-appropriate marks (brief §5.1). |
| 27 | `SEED_VERSION` is bumped whenever seed data changes. | Old localStorage is discarded automatically. |

## Phase 3 — Teacher dashboard

| # | Decision | Why |
|---|---|---|
| 28 | Attendance status is derived, not stored per-minute. `todayStatus()` uses check-in events + teacher overrides: an override always wins; check-in after 08:00 → late; no check-in by 08:30 → absent; otherwise pending. Every override writes an audit entry. | — |
| 29 | "AI draft" lesson plans are template-based, generated locally after a ~2 s "thinking" animation, and labelled "يراجعه المعلم قبل النشر / Teacher reviews before publishing". No network call. | — |
| 30 | Plan workflow: draft → submitted → approved / returned (with comment). Submitting notifies the principal. | — |
| 31 | Publishing a grade creates a GradeEntry and immediately notifies the guardian ("⭐⭐⭐⭐⭐ in «…»"). | — |
| 32 | CSV exports are UTF-8 with BOM so Excel opens Arabic correctly. | — |
| 33 | Message templates are gender-aware (أبدع / أبدعت) based on the student's gender. | — |
| 34 | Positive behaviour notes award +1 star to the child; notes are visible to the parent. | — |
| 35 | Seed ability spread widened (0.30–0.95, featured child 0.82) so the gradebook shows a realistic 1–5 star mix; seed version bumped to 3 (stored demo data auto-resets). | — |

## Phase 4 — School / Admin dashboard

| # | Decision | Why |
|---|---|---|
| 36 | Class series in charts use a validated palette: KG1-A `#9B6DFF`, KG2-A `#DA9A2B`, KG2-B `#0F8FB0` (passes lightness, chroma and CVD checks). Gold is below 3:1 on white, so every class chart also has a legend and value labels, and Reports has a table view. | Colour-blind-safe identity; the brand gold stays recognisable. |
| 37 | "Engagement by subject" = homework submission rate per subject, drawn as HTML bars, not Recharts. | Recharts' mirrored horizontal bars collided labels in RTL; HTML bars mirror natively. |
| 38 | Teacher plan compliance = a fixed past-weeks baseline per teacher, blended with today's live plan status. | Believable numbers that still move when a teacher submits a plan. |
| 39 | "Missing" plans = today's timetable teaching slots with no plan at all. Each one has a "Send reminder" action that notifies the teacher. | Gives the principal something actionable. |
| 40 | Returning a plan requires a comment; approving does not. Both notify the teacher and write the audit log. | Matches real approval etiquette. |
| 41 | Announcement templates are stored in both languages; free text is stored as typed in both. Banners in the teacher and child apps show only announcements whose scope (school / grade / class) includes that user. | No machine translation offline; correct audience. |
| 42 | Viewing a student profile and exporting a report are audited (profile views de-duplicated within 10 s). | The audit log shows "who viewed what" live during the demo. |
| 43 | Medical notes are never rendered — only a "🔒 Restricted" card saying a file exists. | Privacy rule; nothing sensitive in the demo data. |
| 44 | PDF export = `window.print()` with a print stylesheet: the shell is hidden and a school-branded header is shown. | Offline-safe; no extra library. |
| 45 | Uploaded logos are downscaled to ≤256 px PNG data URLs. | Keeps localStorage and cross-tab sync small. |
| 46 | The live campus map renders only children whose presence is a campus zone. Leaving the campus fades the dot out at the gate. No coordinates exist in state. Movement over the day comes from the Phase 6 simulation engine. | Hard tracking rule from the spec. |

## Phase 5 — Parent app

| # | Decision | Why |
|---|---|---|
| 47 | The parent status pill maps presence to exactly five values: on the way / in class / playground / canteen / left school. Gate, corridor and classrooms all count as "in class"; garden counts as "playground". | Spec §4.8: parents see a status, never a moving dot. |
| 48 | Push banners come from the shared notifications list. Each parent tab remembers which ids it has already seen, so only new notifications slide in — including ones created in another tab or window via BroadcastChannel. They respect per-device push preferences (stored in localStorage, like a real phone app). | Live "وصلت سارة" moment on a second screen. |
| 49 | Bottom sheets in the parent app are positioned inside the phone frame, not full-window modals. | Keeps the phone illusion on a projector. |
| 50 | Top-up is a 3-step flow (amount → demo card → processing 1.6 s → success) labelled "Demo — no real payment". It writes a wallet transaction and sends a "wallet topped up" notification. | Believable, and clearly not real payment. |
| 51 | Daily limit (0.5–5 JOD) and blocked categories (sweets, soft drinks, crisps, chocolate, juice) apply instantly and sync across tabs. | Interactive wallet controls. |
| 52 | The attendance calendar starts on Sunday (Sun–Thu school week); Fri/Sat are greyed out. Navigation covers only months that have data. | Local school week; no empty months. |
| 53 | On phones narrower than 420 px the header language toggle is hidden (it is in Settings). | Room for the school name. |

## Phase 6 — Simulation engine and presenter panel

| # | Decision | Why |
|---|---|---|
| 54 | `scenario.json` is generated by `scripts/build-scenario.mjs` (fixed seed, 230 events). Per-child events (arrive, enter_room, leave_room, check_in_rejected, submit_assignment) are listed explicitly; class moves (`period_start`, `break_start`/`break_end`, `dismissal`) resolve rooms from the timetable at runtime. | One source of truth for rooms; the timeline is readable and reproducible. |
| 55 | Clock speeds are relative to real time: 1× = 1 sim minute per real minute, 10× = 1 per 6 s, 60× = 1 per second (the whole day in ~6 minutes). | Matches the 1×/10×/60× wording. |
| 56 | Each tick's events are applied in one store update, so each sim minute produces one cross-tab patch. | Smooth animation, little sync traffic. |
| 57 | Backward jumps rebuild the day silently from 07:30 (no duplicate notifications or audit entries); forward jumps play the events normally. | Jumps can be repeated during rehearsal without side effects. |
| 58 | Clock-owner election uses hello/heartbeat/bye messages. A tab with the presenter panel open wins, then a visible tab, then any tab; ties go to the earliest-opened tab. A new tab listens for 1.2 s before claiming the clock. Only the owner advances time. | Story mode and the parent window work without the panel; hidden tabs (throttled by browsers) don't drive the clock. |
| 59 | The presenter's simulated location is stored only while inside the campus. Outside is stored as `null`, and the mini map draws a fixed "outside" marker, never a coordinate. | Hard rule: no coordinates outside the campus are stored. |
| 60 | Sara's scenario arrival is 07:58, a fallback after the live tablet check-in at 07:52 in story step 1. An arrival event for a child who already checked in is a no-op. | The live check-in is never pre-empted. |
| 61 | Story step 2 switches this tab's tablet session to the late child (KG2-A #13), who has not arrived, with the pin outside, so the rejection is shown on a real tablet; step 3 switches back to Sara. | Shows the rejection without undoing Sara's arrival. |
| 62 | The landing page's "Start demo" button starts story step 1 (child login at 07:52). | One click starts the whole walkthrough. |
| 63 | The dismissal trigger is labelled "Dismiss now" so it isn't confused with the 13:15 jump button. | Both had the same label. |

## Phase 7: branding, closing slide, polish

| # | Decision | Why |
|---|---|---|
| 64 | All closing-slide numbers come from the editable assumptions in `src/data/closing.ts`: 65 children, 12 sheets per child per day, 8 teachers × 15 sheets, 60 office sheets per day, 180 school days, 0.03 JOD per sheet, 25 JOD of printed books per child, 8,333 sheets per tree, 4,500 JOD licence. These give 172,800 sheets, 21 trees and 6,809 JOD against 4,500 JOD. | One file to adjust per prospect; the assumptions are printed on the slide so they can be challenged openly. |
| 65 | "Contact us" opens a modal with the logo, company name, `contact.lines` (empty by default: fill in per prospect) and a QR code of the demo URL. | No real phone or email is invented; nothing calls out to the network. |
| 66 | `RouteGate` shows a 350 ms skeleton only on the first visit to each path, then an opacity-only fade. | Gives a sense of loading without slowing repeat navigation. A transform would become the containing block for `fixed` modals. |
| 67 | Headings on dark surfaces set `text-white` explicitly. | The base styles colour `h1`–`h4` navy. |
| 68 | Each `LogoMark` gets its own gradient id from `useId`. | A shared id made the gold knot vanish (leaving a teal "o") whenever the first copy sat in a hidden drawer. |
| 69 | The AR and EN key sets are checked for parity, with no empty values; the remaining `aria-label` literals moved to i18n. | A full string pass across both languages. |
| 70 | Responsive check covered 17 routes × 375 / 768 / 1366 / 1920 in AR and EN, with no page-level horizontal scroll. The principal KPIs collapse to one column below 480 px, and the closing slide shows the logo mark only on phones. | Required breakpoints. |
| 71 | Keyboard focus uses the global gold `:focus-visible` outline. | One consistent, visible focus style. |

## Phase 8: packaging and docs

| # | Decision | Why |
|---|---|---|
| 72 | The deploy workflow runs `npm ci`, then lint, then build, then `upload-pages-artifact` and `deploy-pages`, with `pages: write` and `id-token: write`, plus a `pages` concurrency group. It also has a manual `workflow_dispatch`. | A lint error blocks a bad deploy; a manual redeploy is possible. |
| 73 | `build:offline` zips with a small Node script that has no dependencies (deflate from `zlib`, CRC-32 implemented in the script). | No extra package or OS `zip` tool needed; the zip is checked with Windows' own `Expand-Archive`. |
| 74 | The zip includes `scripts/serve-dist.mjs`, a static server with no dependencies, bound to 127.0.0.1, that falls back to `index.html` and opens the browser. The start scripts use Node if present, otherwise Python's `http.server`. | `file://` blocks JS modules, and `npx serve` needs internet on first use. |
| 75 | `start-demo.bat` / `start-demo.sh` also work inside the repo: if `dist/` is missing, they install and build first. | One double-click path for both the repo and the zip. |
| 76 | Each `LogoMark` gets a unique gradient id (see #68). Test artefacts from earlier phases were removed from the project root. | Clean repository. |
