# Pull-up Zero2One

A free, mobile-first, no-login web app that takes absolute beginners from **0 to their first strict pull-up** using a pull-up bar (and optionally gymnastic rings + resistance bands).

> **Status:** Milestone 1 — skeleton & navigation. The full plan generator, sessions, library, and progress tracking land in later milestones.

## Run locally

It's a static site with no build step. Any static server works:

```powershell
# Option 1 — Python
python -m http.server 5500

# Option 2 — Node (if installed)
npx serve .
```

Then open <http://localhost:5500> on your phone (same Wi-Fi) or desktop.

> **Why not just double-click `index.html`?** ES module imports (`<script type="module">`) require an HTTP origin. Opening via `file://` will fail to load the views.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repo.
2. Repo → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main` / `/ (root)`.
3. Wait ~1 minute; your site will be at `https://<user>.github.io/<repo>/`.

The included `.nojekyll` file prevents Pages from skipping files that start with an underscore.

## Project layout

```
.
├── index.html                # App shell (header, drawer, tabbar, main view)
├── manifest.webmanifest      # PWA manifest
├── .nojekyll                 # GitHub Pages: serve files as-is
├── css/
│   └── styles.css            # Mobile-first styles, auto light/dark
└── js/
    ├── app.js                # Hash router, drawer, first-run gate
    ├── storage.js            # localStorage wrapper + profile helpers
    └── views/
        ├── welcome.js        # Landing page
        ├── onboarding.js     # Wizard (M2)
        ├── home.js           # Today (M3)
        ├── plan.js           # Week grid (M2)
        ├── session.js        # Session runner (M3)
        ├── library.js        # Exercise library (M4)
        ├── progress.js       # Charts (M5)
        ├── settings.js       # Settings + data reset
        └── about.js          # Disclaimer, privacy, credits
```

## Roadmap

| Milestone | Scope |
| --- | --- |
| **M1** ✅ | Skeleton, routing, mobile-first shell, disclaimer, data reset |
| **M2** | Onboarding wizard + adaptive plan generator (8-week default, bodyweight scaling, 3/4/7-day frequency modes) |
| **M3** | Today screen, session runner, rest + hold timers |
| **M4** | Exercise library with cues, mistakes, bar/ring variants, GIFs (placeholders first) |
| **M5** | Progress logging + dashboard charts |
| **M6** | Adaptive engine (auto-advance / repeat / deload based on logged RPE & reps) |
| **M7** | PWA polish (install, offline) |
| **M8** | Optional in-browser camera form-check using MediaPipe Pose (rep counting, ROM, kipping detection — 100% on-device, no upload) |
| Phase 2 / 3 | Multi-rep, weighted, advanced ring skills (post-MVP) |

## Privacy

All data lives in your browser's `localStorage`. Nothing is uploaded. Clear browser data → progress erased.
