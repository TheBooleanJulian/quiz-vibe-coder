# Vibe Coder Quiz — plan

Date: 2026-12-26
Status: built, pushed to GitHub and deployed to Cloudflare Workers (2026-12-26)
Project: `quiz-vibe-coder` (github.com/TheBooleanJulian/quiz-vibe-coder; local working copy `vibe-coder-quiz`)

## Goal

Build a for-fun, roughly two-minute quiz called **What kind of vibe coder are you?**.
It should feel like a tiny choose-your-own-adventure game, not a flat personality test:
answers change the next scene, every run reaches one of eight playful archetypes, and the
result is fun to copy and share.

## What already exists

Checked `thebooleanjulian-branding/repos.toml` and the GitHub account before building.

- `are-you-donkey` — single-page static quiz with a separate question bank. Reuse that
  static-quiz pattern, not the content or scoring.
- `miku-kahoot` — live multiplayer quiz. Not a fit.
- `iq-aptitude-test` — linear practice quiz with printable worksheet. Not a fit.
- `thebooleanjulian-games` — hub for playable games. Built standalone first; listing it
  on the hub is a later deployment decision.

No existing vibe-coder quiz or branching narrative quiz was found.

## Experience

**Premise.** It is 23:47. You have an empty repo, an awake AI, and a 09:00 demo for
**Fridge Oracle** (snap a fridge photo, get dinner). Ten decisions take you from idea to
demo. Each scene has three choices; a choice sets the flavour of the next scene.

**Routes.** Every scene after the opening has three variants:

| Route | Flavour | Key |
| --- | --- | --- |
| Blueprint | Spec first. Chaos later. | `plan` |
| Full send | Momentum over method. | `ship` |
| Curious | Ask first. Ask again. | `ask` |

**Scene graph.** 28 scenes total: 1 opening, 8 decision layers × 3 route variants
(levels 2–9), and 3 finale variants (level 10). Every run is exactly 10 questions.
Every choice scores two archetypes (2 points + 1 point); choices on levels 1–9 also pick
the next scene's route. Each choice has a short consequence beat shown at the top of the
next scene and used as the ending on the result page.

**Archetypes (8).** Systems Architect, Prompt Whisperer, Ship Gremlin, Agent Wrangler,
Pixel Perfectionist, Snippet Alchemist, Safety-Rails Engineer, Curious Pair.

**Scoring.** Highest total wins. Ties break on count of 2-point choices, then final-scene
points, then last-to-first choice points. The result shows the full mix, so a near-tie
still reads as a blend rather than a contradiction.

## Screens

1. **Title** — hero panel, mission brief, route preview, Vibe Dex (`0 / 8`) from local storage.
2. **Scene** — progress (`n / 10`), route label, previous consequence beat, scene title and
   body, three large numbered choices. Keys `1`–`3` choose; no going back.
3. **Result** — archetype name, tagline, description, ending beat, vibe mix bars, operating
   manual (superpower, kryptonite, habitat, battle cry), 10-step build log, copy result /
   copy link / run it back. Result run is encoded in the URL hash (`#r=012…`) so a copied
   link reopens the same result. Vibe Dex updates on first discovery.

## Visual and UX direction

- Julian Unified UI tokens (dark default, light mode, system preference first, remembered).
- Display: Chakra Petch. Body: IBM Plex Sans. Data: JetBrains Mono.
- "Vibe Check" build-simulator shell: title bar, dot-grid content well, panels, status bar
  with the required "Built by TheBooleanJulian" footer text.
- One bracketed panel per view; signal gradient only on progress, top mix bar and brand mark.
- Cyan for action/focus, magenta sparingly for the live dot, "Curious" route and new-vibe badge.
- No emoji, no decorative images, inline Lucide-style stroke icons only.
- Responsive from 320px up; keyboard reachable; visible focus; live status announcements;
  reduced-motion honoured; choices show selected state before advancing.

## Technical design

- `index.html` — markup, CSS and UI controller, no dependencies or build step.
- `quiz.js` — data, scene graph and pure scoring engine (browser global + CommonJS export).
- `tests/quiz.test.mjs` — `node --test` coverage of graph shape, scoring, reachability, URL
  encoding and copy helpers.
- Dynamic import of `quiz.js` via a plain script tag works from `file://`. Google Fonts load
  with system fallbacks offline. Everything else is local; no analytics, backend or secrets.
- Responsive, safe DOM rendering (static trusted content; no third-party HTML or user input).

## Validation

- Unit tests: every scene reachable, every path exactly 10 scenes, all 84 choices valid, all
  eight archetypes can win, tie-breaking deterministic, exhaustive 3^10 run audit, encode/
  decode round-trip and malformed run strings rejected.
- Browser check (Playwright + local Edge): full run for each route, keyboard play, hash
  restore, reload persistence of theme and Dex, copy button, light theme, 390px mobile,
  no console errors, screenshots for README.

## Out of scope

Adding to the games hub, accounts, leaderboards, audio and analytics stay out of scope.
Deployment to Cloudflare was added after the build, on request. (Creating the GitHub repository and registering it in `repos.toml` were requested
after the build and done separately.)

Note: `tests/quiz.test.mjs` is the test entry point; copy-result and hash helpers live inside
`index.html` and are covered by the browser checks rather than the unit suite.
