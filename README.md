# Vibe Check — What kind of vibe coder are you?

A for-fun, branching 10-question quiz about how you actually build with AI.

It's **23:47**. You have an empty repo, an AI that's feeling helpful, and a demo at **09:00** for **Fridge Oracle** — snap a photo of your fridge, get tonight's dinner. Ten decisions take you from idea to demo. Every answer changes the next scene, switching between three routes:

| Route | Mood | How you get there |
|---|---|---|
| **Blueprint** | "Spec first. Chaos later." | Plan-heavy answers |
| **Full send** | "Momentum over method." | Ship-first answers |
| **Curious** | "Ask first. Ask again." | Ask-first answers |

At 09:00 you get one of **8 vibe coder archetypes**, a vibe mix, an operating manual and the 10-step log of your night.

No backend, no build step, no accounts, no analytics. Just `index.html` and `quiz.js`.

## Play locally

Clone it (or just download `index.html` and `quiz.js`) and open `index.html` in a browser. That's it — it works from `file://` and needs no server, no install and no build.

```sh
git clone https://github.com/TheBooleanJulian/quiz-vibe-coder.git
```

- **Keyboard:** `Enter` starts, `1` / `2` / `3` pick an answer, `R` replays from the result. Everything is also reachable with Tab and Enter/Space.
- **Light / dark:** follows your system preference on first visit; the button in the title bar remembers your choice.
- **Sharing:** finish a run and the URL becomes `#r=0120120120` (ten digits, one per answer). **Copy link** shares that exact result; opening it shows the same ending.
- **Vibe Dex:** your discovered archetypes are saved locally (`localStorage`, key `vibecheck.dex.v1`). Nothing leaves your browser.

## Screenshots

| Intro (dark) | Question — mid-run, branching |
|---|---|
| ![Intro screen: "What kind of vibe coder are you?" with the Fridge Oracle mission brief](docs/screenshots/01-intro-dark.png) | ![Scene 05 on the Curious route with progress bar and three choices](docs/screenshots/03-question-midrun-dark.png) |

| Result (dark) | Result (light) |
|---|---|
| ![Result page for The Curious Pair with vibe mix, operating manual and build log](docs/screenshots/04-result-dark.png) | ![Result page for The Ship Gremlin in the light theme](docs/screenshots/07-result-light.png) |

| Opening scene (dark) | Intro (light) |
|---|---|
| ![Scene 01, The idea arrives, with three numbered choices](docs/screenshots/02-question-dark.png) | ![Intro screen in the light theme](docs/screenshots/05-intro-light.png) |

| Mobile question (390px) | Mobile result (390px) |
|---|---|
| ![Question screen on a 390px phone viewport](docs/screenshots/09-mobile-question.png) | ![Result screen on a 390px phone viewport](docs/screenshots/10-mobile-result.png) |

All screenshots are real captures of the local page (Edge via Playwright) in `docs/screenshots/`.

## The eight vibes

| Code | Archetype | Tagline |
|---|---|---|
| ARC-01 | The Systems Architect | You build the blueprint before the building. |
| PRM-02 | The Prompt Whisperer | You don't write code. You write context. |
| SHIP-03 | The Ship Gremlin | Main is your staging environment. |
| AGT-04 | The Agent Wrangler | You herd stochastic interns for a living. |
| PXL-05 | The Pixel Perfectionist | The backend is on fire. The easing is immaculate. |
| ALC-06 | The Snippet Alchemist | Three tabs, one answer, zero pure ingredients. |
| SAF-07 | The Safety-Rails Engineer | You commit before you sneeze. |
| WHY-08 | The Curious Pair | You use AI like a patient senior, not an oracle. |

## How it works

- **28 scenes, 84 choices.** `q1` is the fixed opener. Levels 2–9 have one variant per route (`plan`, `ship`, `ask`) and level 10 has three finale variants. That gives `3^10 = 59,049` possible runs, every one exactly 10 scenes long.
- **Scoring.** Every choice awards **2 points** (primary) and **1 point** (secondary) to two archetypes. Your top score wins.
- **Ties.** Highest total → more 2-point picks → points from the latest choice working backwards (`q10` → `q1`) → fixed archetype order. Deterministic, no randomness.
- **Vibe mix.** Whole-number percentages use the largest-remainder method so they always total 100%.
- **Build log.** Each choice has a short consequence line ("beat") shown at the top of the next scene and as "how your night ended" on the result page.

## Files

| File | What it is |
|---|---|
| `index.html` | Markup, Julian Unified UI token styles and the UI controller. No dependencies. |
| `quiz.js` | All quiz content plus the pure engine (`evaluate`, `encodePicks`, `decodeRun`). Loads as `window.VibeQuiz` in the browser and `module.exports` in Node. |
| `tests/quiz.test.mjs` | `node --test` suite for data shape and engine behaviour. |
| `docs/plans/2026-12-26-vibe-coder-quiz.md` | The agreed plan. |
| `docs/screenshots/` | Real screenshots used above. |

## Tests

Requires Node 20+ (tested on Node 22). No packages to install.

```sh
node --test tests/quiz.test.mjs
```

21 tests, about 1.5 s. They cover:

- scene graph shape (28 scenes, 84 choices, all route variants, clock order);
- malformed picks and incomplete/overlong runs;
- **all 59,049 runs** enumerated: every path completes at 10 steps, all 28 scenes are reachable, every archetype wins at least once, shares sum to 100, and ranking agrees with an independent implementation of the tie-break rules;
- run code round-trips and rejection of malformed `#r=` codes;
- the browser-global export path.

The UI was checked separately in headless Edge via Playwright: full keyboard and mouse runs, deep links and `hashchange`, invalid hash fallback, copy result / copy link (including the legacy fallback and failure message), theme toggle and persistence, Vibe Dex persistence across runs, reduced-motion behaviour, and layout overflow at 1280, 768, 390 and 320 px with no console errors.

## Design notes

- Styling follows the **Julian Unified UI** system. Tokens are copied from `thebooleanjulian-brand/dist/tokens.css` into `index.html`; everything else reads `var(--token)`. Re-sync them from `thebooleanjulian-brand` if the tokens change.
- Fonts: Chakra Petch (display), IBM Plex Sans (body), JetBrains Mono (data) via Google Fonts, with system fallbacks so it still reads offline.
- Dark is the default; light mode uses the same layout with darker accent ink. Text contrast and control borders were checked against the token pairs in both themes.
- No emoji, no images in the app — inline stroke icons only. The cyan→magenta signal gradient appears only on the brand mark, progress bar and top vibe-mix bar.
- `localStorage` holds only `vibecheck.theme` and `vibecheck.dex.v1`.

## Status

Public static project at [TheBooleanJulian/quiz-vibe-coder](https://github.com/TheBooleanJulian/quiz-vibe-coder), live at **https://quiz-vibe-coder.thebooleanjulian.dev** on Cloudflare Workers (static assets, `npx wrangler deploy` from `main`). Not listed in the games hub. Everything runs client-side: no backend, no secrets, no user data.

Built by TheBooleanJulian
