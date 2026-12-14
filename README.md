# Digital School · المدرسة الرقمية

A clickable, client-facing demo of **Digital School** by **AL-JADRIYA Robotics**: one platform for a kindergarten's child tablets, teachers, principal and parents, plus a live "virtual school" view.

It is a demo, not the product:

- **No backend.** All data is seeded and simulated in the browser. A small `src/services/` layer keeps the swap to a real API simple later.
- **Works fully offline.** Fonts, images and charts are all bundled; nothing loads from the internet at runtime.
- **Arabic and RTL by default**, with a full English mirror (EN / عربي toggle in the top bar).
- **No real children.** Avatars are cartoon SVGs, names are invented, and every location feature is labelled **Simulated / محاكاة**. Tracking is inside the campus only; no coordinates outside the campus are stored or drawn.

## Screenshots

| Landing | Live campus | Child tablet | Parent app | Closing slide |
|---|---|---|---|---|
| _add screenshot_ | _add screenshot_ | _add screenshot_ | _add screenshot_ | _add screenshot_ |

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

| Script | What it does |
|---|---|
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the built `dist/` (relative base, same as GitHub Pages) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript only |
| `npm run build:offline` | Build, then pack `digital-school-demo-offline.zip` |
| `npm run start:offline` | Serve `dist/` with the built-in zero-dependency server and open the browser |

## Offline package (for the meeting laptop)

`npm run build:offline` creates **`digital-school-demo-offline.zip`** (about 2 MB). It contains `dist/`, a tiny local server and two start scripts.

On the demo machine, unzip it and then:

- **Windows:** double-click `start-demo.bat`
- **macOS / Linux:** run `./start-demo.sh`

The scripts serve the demo on `http://localhost:4321/` and open the browser. They use Node.js if it is installed, otherwise Python 3. Without either, any static server works, for example `npx serve dist` (that one needs internet the first time).

The same two scripts also work inside this repository: if `dist/` is missing, they run `npm install` and `npm run build` first.

> Opening `dist/index.html` by double-clicking does **not** work. Browsers block JavaScript modules on `file://`, so always use one of the scripts or a server.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository on the `main` branch.
2. In the repository, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Each push to `main` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml) (`npm ci` → lint → build → deploy). The site appears at `https://<user>.github.io/<repo>/`.

`vite.config.ts` uses `base: './'` and the app uses `HashRouter`, so it works under any sub-path, and refreshes or deep links never 404. `public/.nojekyll` is included. No secrets or environment variables are needed.

## Presenting

The full click-by-click script, in Arabic and English, is in **[docs/PRESENTER_SCRIPT.md](docs/PRESENTER_SCRIPT.md)**.

| Shortcut | Action |
|---|---|
| **Ctrl + Shift + D** | Open or close the hidden presenter panel |
| **Tap the AL-JADRIYA logo 5 times** | Same, for touch screens |
| **Esc** on the closing slide | Back to the landing page |

The presenter panel is never visible to the client unless you open it. It contains:

- **Story mode:** eight steps of "Sara's day at school". Each step sets the clock and data and opens the right screen; press **Next step**.
- **Simulated clock:** play/pause, speed 1× / 10× / 60×, and jumps to Arrival 07:45, Classes 08:30, Break 10:00 and Dismissal 13:15.
- **Simulated location:** drag the pin inside or outside the campus to make check-in succeed or be rejected.
- **Triggers:** Sara arrives, check-in rejected, start break, dismiss now, child submits homework, teacher publishes a mark.
- **Reset demo:** restores every piece of seeded data.
- **Voice hint:** if the device has no Arabic (ar-SA) voice, read-aloud falls back to a timed word highlight, and only this panel says so.

**Two windows.** Open the parent app (`#/parent/home`) in a second browser window, ideally on a second screen or a phone-sized window. Check-ins, marks and announcements appear there instantly as push-style notifications. Windows stay in sync through `BroadcastChannel`; exactly one window drives the simulated clock (the one with the presenter panel open, otherwise the first one opened).

## Rebrand in under 2 minutes

1. Sign in as **School Admin** and open **Settings**.
2. Change the school name (Arabic and English), pick a colour preset or any colour, and upload the school logo (it is resized in the browser).
3. Everything (dashboards, tablet, parent app, closing slide) updates immediately and stays after reloads. **Reset to AL-JADRIYA default** undoes it.

To change the defaults in code:

- **Seeded school:** `src/data/seed.ts` (`name: روضة النور / Al-Noor Kindergarten`, classes, teachers, children).
- **Default brand colour:** `DEFAULT_BRAND` in `src/lib/brand.ts`. **AL-JADRIYA logo:** drop a `src/assets/brand/logo.png` and it replaces the built-in SVG mark automatically.
- **Closing-slide numbers and contact details:** `src/data/closing.ts`. Every assumption (children, sheets per day, school days, price per sheet, licence price, and so on) is a plain number, and the slide prints the assumptions it used. Fill in `contact.lines` with the phone, email and website to show behind **Contact us**.

## Recording a 3-minute backup video

Record it yourself with any screen recorder (Windows: **Win + Alt + R** via Xbox Game Bar, or OBS; macOS: **Shift + Cmd + 5**):

1. Run the offline build, open the presenter panel and press **Reset demo**.
2. Open a parent window beside the main one, then hide the presenter panel (Ctrl+Shift+D).
3. Start **Story mode** and press **Next step** about every 20 seconds. At step 6, the live campus runs at 10×, so the break happens on camera. Use 60× if you need it shorter.
4. End on the closing slide. Keep the recording as a backup in case the live demo fails.

## Tech stack

Vite · React 18 · TypeScript (strict) · Tailwind CSS · React Router (HashRouter) · Zustand (persisted to localStorage) · i18next · Recharts · lucide-react · dnd-kit · framer-motion · @fontsource Cairo and Inter · qrcode.

## Project map

```
src/
  data/          seed data, floor plan, closing-slide assumptions
  simulation/    engine (clock + scenario), cross-window sync, story steps, scenario.json
  store/         demo data store (persisted), per-window session, UI state
  services/      async API-shaped wrappers over the store
  features/      landing, auth, student, teacher, principal, parent, closing
  components/    layout shells, presenter panel, assistant, UI kit
  i18n/          ar.json, en.json
scripts/         scenario generator, offline server, zip packer
docs/            specs, DECISIONS.md, PRESENTER_SCRIPT.md
```

`src/simulation/scenario.json` is generated by `node scripts/build-scenario.mjs`. It is deterministic, so re-running it gives the same day.
