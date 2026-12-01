# ARCHITECTURE.md

How the 4.0 code is built: stack, folders, data flow, theming, accessibility, performance, build and deploy.

- `docs/DESIGN.md` says what the page looks like and why. This file says how the code delivers it. When they disagree on a visual point, DESIGN.md wins.
- `docs/CONTENT-MODEL.md` covers the Firestore data and the rules that clean it.
- `docs/REVAMP-4.0.md` is the build order and the definition of done.

Written 2026-11-06 from a full scan of the 3.0 code on branch `revamp-4.0.0`. Updated the same day after the v4 Firestore collections were created and decisions D1, D2, D4 and D5 were made (§12).

## 1. Goals

- **One styling system.** Tailwind with design tokens. No component library.
- **Clean data at the edge.** Firestore documents are typed and normalized in one folder. Components never see raw documents.
- **Sections fail on their own.** Each section loads, fails and retries independently. A Firestore outage never leaves a blank page or an endless spinner.
- **Accessible by default.** Native elements, one focus style, reduced motion handled once in the base CSS.
- **Smaller.** Initial JavaScript under 400 KB decoded, down from 896 KB today.
- **Checkable without secrets.** A fresh clone type-checks and builds without the Firebase config, so pull requests get a CI check.

## 2. What the 3.0 scan found

Each row is fixed by the 4.0 structure described below, not patched in 3.0.

| # | Finding | Where | Fixed by |
|---|---|---|---|
| 1 | Any failed Firestore request leaves the full-screen spinner up forever. `requestAll` awaits `Promise.all`, a rejection skips `setIsLoading(false)`, and nothing catches it. | `BentoViewModel.ts:38` | Per-section states (§5.3) |
| 2 | The page shows nothing until every query finishes, including one subcollection query per project category. | `BentoViewModel.ts:38`, `:134` | Per-section hooks (§5.2) |
| 3 | Two styling systems on every element: Chakra `<Box className>` wrapping Tailwind classes, with Emotion underneath. | every component | Plain HTML and Tailwind (§3) |
| 4 | 13 hex values hardcoded in class names. `#666`, `#939393` and the gold fail contrast where they sit (DESIGN.md §4). | every component | Tokens only (§6) |
| 5 | There is no `<button>` or `<a href>` anywhere. Every control (10 kinds) is a clickable `div`: no keyboard access, no focus style, no accessible name. External links use `window.open` without `noopener`. | `ProjectsBentoCard.tsx:49`, `SocialsCard.tsx:31`, `ProjectDetailModal.tsx:54`, `EducationBentoCard.tsx:44`, `TechSkillCard.tsx:24`, `PortfolioItemView.tsx:120`, `InformalEducationCard.tsx:37`, `CarouselThumb.tsx:20`, `CarouselView.tsx:130`, `ProjectThumbnailCard.tsx:24` | Primitives (§7) |
| 6 | The project modal has no focus trap, no Escape and no focus return. The full-screen image viewer stacks a second modal on top with the same gaps. | `ProjectDetailModal.tsx`, `FullScreenModalView.tsx` | Native `<dialog>` (§7) |
| 7 | "Current role" is picked two ways. The timeline marks the first role after reversing; the status card shows the last. They disagree once the current job has two roles. | `WorkExpBentoCard.tsx:63`, `CurrentStatusCard.tsx:18`, `BentoViewModel.ts:184` | One mapper rule (CONTENT-MODEL.md §4) |
| 8 | Skill icons are reshuffled at random on every render. | `TechSkillCard.tsx:16` | Firestore order |
| 9 | `SortArrayByPosition` treats `position: 0` as missing and sorts it last. Sort helpers mutate their input, and the view model writes `expanded` into fetched objects. | `ArrayExtension.ts:13`, `BentoViewModel.ts:79` | Pure mappers (§5.1) |
| 10 | The bento grid declares 10 columns but cards span 12, so the browser adds 2 implicit columns. | `BentoViewController.tsx:52` | Gone with the bento grid |
| 11 | Carousel event listeners are added on every effect run and never removed. | `CarouselView.tsx:99` | Carousel primitive (§7) |
| 12 | Firebase config is a gitignored TS file that only CI generates. Without it `tsc` fails, so a fresh clone can't build. The generated `AppCheckKey` is never read. | `BaseRemote.ts:13`, `.github/workflows/deploy.yml` | Env variables (§10) |
| 13 | `dist/` is committed (last built June 2026) although CI builds and deploys it. It holds the SF Pro font files. | repo root | Untrack `dist/` (§10) |
| 14 | Nine self-hosted SF Pro `.woff` files (1.5 MB in `src/Resources/Fonts`, plus an unused `Academy Engraved LET Fonts.ttf`). | `index.css` | System font stack (DESIGN.md §5) |
| 15 | Firestore HTML in `description` is rendered by `html-react-parser` with no tag allowlist. | `PortfolioItemView.tsx:131` | Plain text in the v4 data (§5.4) |
| 16 | `<title>` is "seanka". No meta description, no link-preview tags. | `index.html` | §8 |
| 17 | Dead code and dependencies, listed in §3 and §4. `@vitejs/plugin-react` is installed but missing from `vite.config.ts`, so there is no Fast Refresh. | various | Phase 1 cleanup |

**Baseline**, measured once on the live site in the Claude browser pane on 2026-11-06. This is a single lab sample, not field data: one JS file of 896 KB decoded, LCP 3.98 s, 5 font files and 27 images requested. Re-measure the same way before and after so the comparison is fair.

## 3. Dependencies

| Package | 4.0 | Reason |
|---|---|---|
| `react`, `react-dom` 18 | Keep | No 4.0 feature needs React 19. Upgrade separately later. |
| `vite`, `typescript` | Keep | |
| `@vitejs/plugin-react` | Wire up | Already installed. Adds Fast Refresh in dev. |
| `tailwindcss`, `@tailwindcss/vite` v4 | Keep | Tokens live in CSS (§6). |
| `firebase` | Keep, import `firebase/firestore/lite` | The site only does one-time reads. Lite drops realtime listeners and the IndexedDB cache, which is most of the Firestore weight. Trade-off: repeat visits refetch, which is fine for a page a recruiter reads once. |
| `embla-carousel-react` | Keep | Manual carousel for screenshots (DESIGN.md §8). |
| `html-react-parser` | Drop | Project text in the v4 collections is plain strings, so there is no HTML to parse (CONTENT-MODEL.md §2). |
| `@chakra-ui/react`, `@emotion/react`, `@emotion/styled` | Drop | Only `Box`, `Text`, `Image`, `Tooltip` and `Divider` are used, and each is a plain element. Chakra's global reset and color-mode system overlap Tailwind preflight and the `data-theme` toggle. |
| `framer-motion` | Drop (D1, decided) | MOTION 1 leaves four transitions: dialog fade and rise, grid cross-fade, disclosure height, hover. CSS does all four, and one `prefers-reduced-motion` block covers them. |
| `embla-carousel-autoplay` | Drop | Autoplay is dropped (DESIGN.md §8). |
| `embla-carousel-auto-height`, `react-router-dom`, `localforage`, `match-sorter`, `sort-by` | Drop | Never imported. |
| `gh-pages` | Drop | Deploys go through GitHub Actions. There is no `deploy` script, so `npm run deploy` doesn't exist. |
| `playwright` | Drop | Nothing imports it. The §11 click-through runs in a browser. |
| `vitest` | Add (dev) | Unit tests for the mappers, the riskiest logic in the app (§11). |

## 4. Folder structure

The 3.0 layers (Common, Data, Domain, Presentation, with ViewController and ViewModel) map onto a flatter tree. The MVVM split stays: a section component is the view, its `use…` hook is the view model, and `content/` is the model. Repository interfaces go, since each had one implementation and nothing was ever injected through them.

```
index.html                 static shell, theme script, meta tags, preconnects
public/                    favicon (and the cover photo, if D3 is accepted)
firestore.rules            security rules, committed for review (CONTENT-MODEL.md §6)
src/
  main.tsx                 renders <App />
  config.ts                site constants: fallback email
  app/
    App.tsx                skip link, <Header>, <main> with sections in page order
    theme.ts               read, apply and toggle the theme
    ThemeToggle.tsx        the header button
    usePageTitle.ts        names the tab from Firestore: name and current role
  content/                 everything Firestore
    firestore.ts           app init from env, Firestore lite instance
    raw.ts                 document types exactly as stored
    types.ts               clean domain types the UI uses
    mappers.ts             raw to domain: publish filters, sorting, current role, derived years
    mappers.test.ts
    queries.ts             one function per v4 collection, each filtered on published == true
    useResource.ts         shared fetch state with cache and retry
    useResource.test.ts
    resources.ts           one hook per kind of content (useProfile, useWorkHistory, useProjects, ...)
  sections/                one folder per page section, in page order
    Header/  Intro/  FeaturedWork/  Projects/  Experience/  SkillsEducation/  Contact/
    shared/                the project card, thumbnail and dialog, date and label formatting
    visibility.ts          whether each section renders; the header links follow it
  ui/                      shared primitives (§7), one component per file, plus icons.tsx for control glyphs
  styles/
    index.css              the one entry: Tailwind, then tokens, base and components
    tokens.css             theme variables and the Tailwind @theme mapping
    base.css               page colors, cursor, focus ring
    components.css         dialog and disclosure CSS, with their motion
  assets/icons/            brand mark paths (LinkedIn, GitHub, email, WhatsApp, Instagram)
```

**Naming.** Folders lowercase; components PascalCase, one component per file, named exports. Hooks and utilities camelCase. Add a `@/` path alias for `src/` in `tsconfig.json` and `vite.config.ts`, which ends imports like `../../../../../Domain/...`.

**What moves where**

| 3.0 | 4.0 |
|---|---|
| `Data/Remotes/*DataSource.ts`, `Base/BaseRemote.ts` | `content/queries.ts`, `content/firestore.ts` |
| `Domain/Entities/*` | `content/raw.ts` (as stored) and `content/types.ts` (as used) |
| `Domain/Repositories/*` | Removed |
| `Common/Core/Utils/ArrayExtension.ts` | Sorting rules in `content/mappers.ts` |
| `Common/Enum/*` | Constants in `content/queries.ts` |
| `Presentation/Modules/Bento/ViewModel/BentoViewModel.ts` | One hook per section |
| `Presentation/Modules/Bento`, `Components`, `About` | `sections/*` |
| `Presentation/Common/Carousel` | `ui/Carousel.tsx` |
| `Presentation/Common/FullScreenModal`, `SpinnerLoader` | Removed (D2, decided; §5.3) |

## 5. Data flow

```
Firestore --queries.ts--> raw docs --mappers.ts--> domain types --useResource--> section hook --> section view
```

### 5.1 Mappers

`content/mappers.ts` holds every rule that turns stored documents into what the page shows. The rules are listed in CONTENT-MODEL.md §4. Mappers are pure: no mutation of their input, no randomness, no React. That makes them the one place to unit-test.

Domain types are strict where the mapper guarantees a value (a `Job` always has `roles: Role[]`, newest first) and optional only where the content really can be missing. No `any`, and no `BaseResponse<T>` with an optional `data` reaching the UI.

### 5.2 Fetching

`useResource(key, fetcher)` returns `{ status: "loading" | "error" | "ready", data, retry }`.

- A module-level cache keyed by `key` holds the promise, so two sections that need the same query share one request. Intro and Experience both read work history for the "Now" line.
- `retry()` clears the cache entry and fetches again.
- No data-fetching library. A handful of one-shot reads doesn't need one.

**Queries.** One flat query per v4 collection, plus a single doc read for `profile/main`. All of them run in parallel, and each section waits only for the ones it needs.

- Every query includes `where("published", "==", true)`. The security rules reject any query without it (CONTENT-MODEL.md §6).
- Queries never use `orderBy`. The mappers sort, so no composite indexes are needed.
- FeaturedWork and Projects share the `projects` and `projectCategories` results through the cache.

The site never reads the v1 or v2 collections.

### 5.3 Section states

Every data section renders through one `SectionState` wrapper with the three states from DESIGN.md §7:

- **Loading:** a text message ("Loading projects…") in a box with a `min-height` close to the loaded section, measured per breakpoint, so the layout doesn't jump. No bare spinner.
- **Error:** "Couldn't load this section." with a Retry button, plus a plain `mailto:` link built from `config.ts`. It never depends on Firestore.
- **Empty:** the section is not rendered, heading included, and its header link is removed too (R-24).

Sections that combine queries degrade in parts. If work history fails, Intro still renders without the "Now" line, and Experience shows the error.

### 5.4 Text

Project and education text is plain strings in arrays (CONTENT-MODEL.md §2): `description[]` renders as paragraphs, and `features[]`, `responsibilities[]` and `highlights[]` render as lists. Nothing is parsed as HTML, and nothing uses `dangerouslySetInnerHTML`. Links only come from `links[]`, as real `<a href>` elements with `rel="noopener noreferrer"`.

## 6. Styling and theming

**Tokens.** `styles/tokens.css` defines DESIGN.md §4's tokens as CSS variables on `:root[data-theme="dark"]` and `:root[data-theme="light"]`, each with the matching `color-scheme`. Tailwind reads them through `@theme inline`:

```css
@theme {
  --color-*: initial;                       /* remove Tailwind's default palette */
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}
@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-surface-raised: var(--surface-raised);
  --color-fg: var(--text);
  --color-fg-body: var(--text-body);
  --color-fg-muted: var(--text-muted);
  --color-accent: var(--accent);
  --color-on-accent: var(--on-accent);
  --color-control-border: var(--control-border);
  --color-divider: var(--divider);
}
```

With the default palette removed, `text-gray-400` doesn't exist, and a token is the only color a class can name. Arbitrary hex classes (`bg-[#…]`) are banned. The one exception is CSS system colors under the `forced-colors:` variant, such as `forced-colors:bg-[color:Highlight]` on the pressed filter chip, because forced-colors mode replaces every other author color. A `check:tokens` script in `package.json` greps `src` for them and runs in CI. The spacing scale, radii and type sizes from DESIGN.md §3 and §5 go into the same `@theme` block.

**Theme script.** An inline script at the top of `<head>` in `index.html` runs before first paint:

1. Read `localStorage.theme` inside `try`/`catch`. Private modes can throw.
2. If it holds `light` or `dark`, use it. Otherwise follow `prefers-color-scheme`.
3. Set `document.documentElement.dataset.theme`.

**Toggle.** `app/theme.ts` stores only an explicit choice. Until the visitor picks one, the page follows system changes live through a `matchMedia` listener. The toggle button's accessible name says what it will do ("Switch to light theme").

**Type.** System font stack only. Remove the `@font-face` rules, the `font-sfpro` class and `src/Resources/Fonts`.

## 7. UI primitives

Everything interactive is built once in `ui/` and reused. This is where R-26, R-32 and R-39 get satisfied, so sections can't drift.

| Primitive | Built on | Behavior |
|---|---|---|
| `Button`, `LinkButton` | `<button>`, `<a href>` | Actions are buttons, navigation is links. External links get `target="_blank" rel="noopener noreferrer"`. Minimum 44 by 44px. |
| `Chip` | `<button aria-pressed>` | The project filter. Active chip uses the accent fill. |
| `Disclosure` | `<button aria-expanded aria-controls>` and a region | Certifications. Height animates with `grid-template-rows: 0fr` to `1fr` (200ms). |
| `Dialog` | Native `<dialog>` with `showModal()` | The browser makes the page behind it inert and closes on Escape. Add close on scrim click. Check that focus goes back to the thumbnail that opened it, and restore it by hand if a browser doesn't. Bottom sheet under the narrow breakpoint, centered above. The open fade and rise uses `@starting-style`. The close fade needs `transition-behavior: allow-discrete`, and where a browser can't animate the exit, closing is instant. |
| `Carousel` | Embla | Swipe, previous and next buttons with names, thumbnails as buttons with `aria-current`. Under reduced motion, buttons and thumbnails call `scrollTo(i, true)` to jump, while finger drag still follows. Listeners are removed on unmount. |
| `Screenshot` | `<img>` | Phone proportions through `aspect-ratio` and a radius of about 14% of width (DESIGN.md §2). `alt` is required by its type. Lazy below the fold. |
| `SectionState` | | Loading, error and empty, as in §5.3. |
| `BrandIcon` | Bundled SVG | Brand mark with `aria-hidden="true"`. The visible label or `aria-label` sits on the link. |
| `Section` | `<section aria-labelledby>` | Heading level, width (720px text or 1120px wide) and spacing from DESIGN.md §3. |

**Base CSS** (`styles/base.css`, after Tailwind's preflight):

- The pointer-cursor layer from `.claude/skills/antislop-human/references/A11Y-PATTERNS.md`.
- `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`. Never `outline: none` without a replacement.
- A skip link to `#main`.
- All transitions inside `@media (prefers-reduced-motion: no-preference)`. Under `reduce` they become instant or a 100ms opacity change, as in DESIGN.md §6.

**Page semantics.** `<html lang="en">`, a `<header>` holding a `<nav>` of anchor links, one `<main id="main">`, one `h1` (the name), an `h2` per section and an `h3` per item. No skipped levels.

**Header links.** "Work" points at the first section that rendered out of Featured and More projects. "Experience" and "Contact" point at their sections. A link is rendered only when its section is (R-24).

## 8. Document head and LCP

`index.html` gets:

- `<title>` and `<meta name="description">` naming Sean, with no job title: the role is a Firestore fact, and `app/usePageTitle.ts` adds it to the tab title once the work history loads.
- Open Graph and Twitter card tags (`og:title`, `og:description`, `og:url`), so links shared on LinkedIn or chat show a preview. `og:image` needs a static image at an absolute URL, so it waits on D3.
- A favicon in `public/`, linked as `/favicon.svg`. Vite adds the base in dev and in the build; `%BASE_URL%` here would add it twice in dev. The current one is a placeholder initial in the accent color.
- The theme script (§6).
- `<link rel="preconnect">` to `firestore.googleapis.com` and `firebasestorage.googleapis.com`, so both connections open while the JS loads.

**Cover photo (D3, open).** The photo URL comes from `profile.coverPhoto` in Firestore, so the browser can't start downloading it until the JS bundle has run and the profile read has returned. LCP waits on both.

- **Until D3 is decided:** render it from Firestore with its stored `width` and `height`, so nothing shifts when it arrives.
- **If D3 is accepted:** ship the photo as a static file in `public/`, and preload it from the HTML with `<link rel="preload" as="image" href="%BASE_URL%cover.webp" fetchpriority="high">`. The facts stay in Firestore; the photo is an asset that rarely changes. Sean provides the file (R-23).

Either way, the `<img>` uses `fetchpriority="high"` and is never lazy. In React 18 write the attribute lowercase, `fetchpriority`; React 19 accepts `fetchPriority`.

## 9. Performance

- **Budget:** initial JS under 400 KB decoded. Read it from the `vite build` output and record it in the pull request.
- **Code-split** the project dialog and the carousel with `React.lazy` if the budget needs it. No one needs them until they open a project or reach the featured section.
- **Media:** every `<img>` gets the `width` and `height` stored with it in Firestore (CONTENT-MODEL.md §2). Thumbnails still sit in fixed-ratio boxes with `object-fit: cover`, and screenshots use the phone ratio.
- **Lazy loading:** images below the fold get `loading="lazy" decoding="async"`. The cover photo never does.
- **Numbers:** report only what was measured, with how and where (R-40). Lab numbers from the browser pane are labelled as lab numbers.

## 10. Config, build and deploy

**Firebase config.** Replace the generated `FirebaseConfig.ts` with Vite env variables:

- `content/firestore.ts` reads `import.meta.env.VITE_FIREBASE_*`.
- Local values go in `.env.local`, which the existing `*.local` rule in `.gitignore` already ignores.
- Commit `.env.example` with the variable names and no values.
- In CI, pass the secrets as `env:` on the build step.

These values end up in the public bundle anyway, since Firebase web config identifies the project and doesn't authorize anything. What protects the data is Firestore security rules, which must deny public writes (CONTENT-MODEL.md §6). Keeping the values out of source still follows the repo rule in `CLAUDE.md`. If config is missing, `firestore.ts` throws one clear error, and every section shows its error state.

**App Check (D4, decided).** CI writes an `AppCheckKey` that no code reads. Delete the line that writes it from `deploy.yml`, and the `FIREBASE_APP_CHECK_KEY` repository secret.

**Security rules.** Commit `firestore.rules` with the rules from CONTENT-MODEL.md §6, and deploy them with the Firebase CLI (`firebase deploy --only firestore:rules`). Keep the v1 and v2 read rules in the file unchanged, since the live 3.0 site depends on them until 4.0 ships.

**Repo hygiene.**

- Remove `dist/` from the index and add it to `.gitignore`. The SF Pro files stay in history either way. Rewriting history is a separate decision.
- Delete `tailwind.config.js`. Tailwind v4 only reads it through an `@config` line, which doesn't exist, so it does nothing.
- Delete `react-app-env.d.ts`. `vite/client` types already cover image imports.
- Add `.nvmrc` with the Node LTS that CI uses.

**Scripts:** `dev`, `build` (`tsc && vite build`), `preview`, `lint`, `test` (Vitest), `check:tokens`. Drop `predeploy`.

**CI.**

- `deploy.yml` keeps its shape: on push to `master`, build, upload `dist`, publish to `gh-pages`.
- Update it to `actions/checkout@v4` and `actions/setup-node@v4` reading `.nvmrc` with the npm cache, and `npm ci`. Pass the Firebase secrets as env.
- Add `check.yml`: on pull requests, run `npm ci`, `lint`, `check:tokens`, `test` and `build`, with no secrets. This works because of the env change above.

## 11. Verification

- **Unit tests** (`content/mappers.test.ts`) cover the rules in CONTENT-MODEL.md §4: publish filters, ordering (including ties and `order: 0`), roles newest first, one current role, years from `iosSince`, featured selection and exclusion from the grid, broken references.
- **Click-through** before calling any phase done (R-35). Run `npm run build && npm run preview`, then use every control at 320, 768 and 1280px, in light and dark, keyboard only, and with reduced motion on. Record element by element what happened, and check the console stays clean.
- **Failure check:** block Firestore in dev tools and confirm every section shows its error state with a working Retry and `mailto:`.
- **Contrast:** any color that isn't in DESIGN.md §4 gets checked with `python3 -I .claude/skills/antislop-human/contrast-check.py` before it's used.
- **Delivery Gate:** the antislop gate report goes in the pull request that ships 4.0.

## 12. Decisions

| # | Decision | Status |
|---|---|---|
| D1 | Drop Framer Motion for CSS transitions | **Decided 2026-11-06: drop.** All motion is CSS (DESIGN.md §6). |
| D2 | Drop the full-screen image viewer inside the project dialog | **Decided 2026-11-06: drop.** The dialog already shows screenshots large, and a modal on a modal is the hardest pattern to make accessible. |
| D3 | Cover photo as a static file instead of a Firestore URL | **Open.** Recommendation: static file, for LCP (§8). Needs the image from Sean. |
| D4 | App Check: wire it up or delete the unused secret | **Decided 2026-11-06: delete** the secret and the CI line (§10). |
| D5 | Read the v4 collections directly, or through one generated snapshot doc | **Decided 2026-11-06: read directly.** Edits show on the next page load with no publish step, and each section fails and retries on its own. The cost is about 42 reads per visit (CONTENT-MODEL.md §6). If reads ever run out, the alternative is a publish script that writes one public snapshot doc for the site to read, which brings it to 1 read per visit. |
