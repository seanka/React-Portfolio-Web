# REVAMP-4.0.md

The build order for 4.0: phases, what each one delivers, and when it counts as done. Delete or archive this file once 4.0 ships. Its lasting parts belong in ARCHITECTURE.md and CLAUDE.md.

- What to build: `docs/DESIGN.md`
- How to build it: `docs/ARCHITECTURE.md`
- What data it reads: `docs/CONTENT-MODEL.md`

Branch: `revamp-4.0.0`. Commits follow the 3.0 pattern, `Revamp 4.0.0 - Phase N - <what changed>`. One pull request to `master` at the end. The merge deploys.

## Done before the build

- **v4 collections created (2026-11-06).** `profile`, `jobs`, `projects`, `projectCategories`, `skills`, `education` and `certifications`, converted from v2 and imported. v1 and v2 were confirmed unchanged afterwards and stay as a permanent backup.
- **Decisions made:** D1 (CSS motion only), D2 (no image viewer), D4 (delete the App Check secret), D5 (read collections directly). See ARCHITECTURE.md §12.
- **Featured apps picked**, and Fore Coffee and Klik Indomaret 2.0 added as projects.

## Phase 0: content and decisions (Sean, outside the code)

These block specific phases, not the start. Phases 1 to 3 need none of them.

| Item | Source | Blocks |
|---|---|---|
| D3: cover photo as a static file or from Firestore | ARCHITECTURE.md §12 | Intro (it can be built either way, then switched) |
| Security rules for the v4 collections, with drafts kept private | CONTENT-MODEL.md §6 | Phase 2 testing against live data, ship |
| `profile.interests` written | CONTENT-MODEL.md §2 | Contact |
| Screenshots at iPhone proportions for the featured apps (public or employer-approved), with alt text naming each screen | DESIGN.md §3 | Featured section |
| App Store links and screenshots for Fore Coffee and Klik Indomaret 2.0 | CONTENT-MODEL.md §5 | Publishing those two projects |
| Alt text for the other project images | DESIGN.md §7 | Ship |
| Remaining facts in DESIGN.md §9 item 5 | DESIGN.md §9 | Ship |
| Contact links for the iOS audience (GitHub, Instagram, WhatsApp) | DESIGN.md §9 item 3 | Intro, Contact |
| The fallback email for error states: the one the live site shows | ARCHITECTURE.md §5.3 | Phase 4 |
| Light background confirmed | DESIGN.md §9 item 4 | Ship |
| `summary` and `nationality` placed or left unused | CONTENT-MODEL.md §8 | Nothing |
| Reference sites | DESIGN.md §9 item 1 | Nothing, but they may move the dials |

## Phase 1: groundwork

The 3.0 page still renders at the end of this phase. Nothing visual changes yet.

- Remove the unused dependencies and files listed in ARCHITECTURE.md §3 and §10. Chakra, Emotion, Framer Motion, Embla autoplay and `html-react-parser` stay until phase 5, since 3.0 still uses them.
- Move Firebase config to `VITE_FIREBASE_*` env variables, and add `.env.example`. Remove the App Check line from `deploy.yml` (D4).
- Commit `firestore.rules` (CONTENT-MODEL.md §6), with the existing v1 and v2 read rules kept as they are.
- Wire `@vitejs/plugin-react`, and add the `@/` alias and `.nvmrc`.
- Untrack `dist/` and ignore it.
- Update `deploy.yml`, and add `check.yml` (ARCHITECTURE.md §10).

**Done when**

- A fresh clone with no `.env.local` passes `npm ci && npm run lint && npm run build`.
- With `.env.local` filled in, `npm run dev` shows the 3.0 page with live data and a clean console.
- The `check.yml` workflow passes on a pull request.

## Phase 2: content layer

- `src/content/`: `firestore.ts` on Firestore lite, plus `raw.ts`, `types.ts`, `mappers.ts`, `queries.ts` and `useResource.ts`.
- `raw.ts` types match CONTENT-MODEL.md §2 field for field.
- Every query filters `published == true` and never uses `orderBy`.
- Mapper unit tests for every rule in CONTENT-MODEL.md §4. Fixtures cover a current job with two roles, two roles with no `end`, a missing or malformed `iosSince`, a featured project with no images, a project in an unpublished category, and a `jobId` that doesn't exist.

**Done when**

- `npm run test` passes, and `src/content` has no `any`.
- A throwaway page or a log prints the mapped data from live Firestore, and it matches the Firebase console.
- With the security rules deployed, a query without the `published` filter is rejected, so a draft can't leak.

## Phase 3: tokens, theme and primitives

- `styles/tokens.css` and `styles/base.css` (ARCHITECTURE.md §6 and §7).
- Remove the SF Pro fonts and the `font-sfpro` class.
- Theme script in `index.html`, `app/theme.ts` and the toggle.
- The `ui/` primitives, with motion in CSS only (D1).
- Switch `main.tsx` to render the new `App`. The 3.0 files stay in the tree untouched, for reference, until phase 5.

**Done when**

- Both themes render with no flash of the wrong theme on reload, including with `localStorage` blocked.
- `check:tokens` finds no hex classes in the new code.
- Every primitive works by keyboard: Tab order, Enter and Space, Escape closes the dialog, focus returns to the opener, and the focus ring is visible in both themes.
- With reduced motion on, nothing animates except opacity changes of 100ms or less.

## Phase 4: sections, in page order

Build each section against DESIGN.md §3 to §7 with its loading, error and empty states. A section is done when it passes the checks below at 320, 768 and 1280px in both themes.

Phase 3 left a temporary page, `src/app/PrimitivesPreview.tsx`, that exercises every primitive with live content. Delete it once the real sections render in its place.

| Section | Section-specific checks |
|---|---|
| Header | Links only for sections that rendered. The toggle's name says what it will do. Not sticky. |
| Intro | One `h1`. The pitch shows years from `iosSince`. The "Now" line uses the shared current-role rule. The cover photo has its dimensions, `fetchpriority="high"` and no lazy loading. With `jobs` failing, the intro still renders without the "Now" line. |
| Featured iOS work | Order follows `featured`. Lead app side by side on wide screens. On narrow screens the carousel stays inside the section, with no page-level horizontal scroll at 320px. "Also shipped" cards open the dialog. |
| More projects | Featured apps excluded. Chip labels from `shortLabel`. Chips are buttons with `aria-pressed` and at least 44px tall. The grid cross-fades with no reshuffling. An empty filter shows "No … projects yet." with "Show all projects". |
| Project dialog | Bottom sheet on narrow screens, centered on wide. No full-screen image viewer (D2). Escape and scrim click close it, and focus returns to the card. Text renders from the arrays, with no HTML parsing. Links use `noopener`. |
| Experience | Vertical, current role first, accent only on the current role, no glow. Dates formatted from `start` and `end`. |
| Skills and education | Logos with visible names in `order`, no shuffle. Certifications grouped by issuer behind a disclosure button with `aria-expanded`. |
| Contact | `contactInvite` above "Email me", which is the only accent action and a real `mailto:`. The `interests` line from Firestore. |

**Done when**

- All sections pass their checks.
- Blocking Firestore in dev tools shows every section's error state, with a working Retry and `mailto:`.

## Phase 5: remove 3.0 code

- Delete `src/Presentation`, `src/Domain`, `src/Data`, `src/Common` and `src/Resources`, plus the remaining 3.0 dependencies: Chakra, Emotion, Framer Motion, Embla autoplay and `html-react-parser`.
- Remove the 3.0 folder lists from `.eslintrc.cjs`, `scripts/check-tokens.mjs` and the `@source not` lines in `src/styles/index.css`, and the `FirebaseConfig.ts` line from `.gitignore`.
- Bump `package.json` to `4.0.0`.
- This removes code only. The v1 and v2 collections stay in Firestore.

**Done when**

- `npm run build` passes, and initial JS is under 400 KB decoded in the `vite build` output.
- Nothing imports a deleted path.

## Phase 6: verify and ship

1. Run the click-through in ARCHITECTURE.md §11 on `npm run preview` and record it element by element.
2. Run the antislop Delivery Gate and put the PASS/FAIL report in the pull request. A FAIL blocks the merge.
3. Measure the build the same way as the 3.0 baseline (ARCHITECTURE.md §2), and put both numbers in the pull request, labelled as lab numbers.
4. Check DESIGN.md §1's success test: in a 30-second skim, a reader finds the current role and company, sees one shipped app and finds the email link.
5. Rewrite the "Current code" part of CLAUDE.md to describe 4.0 as built.
6. Merge to `master`. GitHub Actions deploys. The v1 and v2 collections stay where they are.
