# REVAMP-4.0.md

The build order for 4.0: phases, what each one delivers, and when it counts as done. Delete or archive this file once 4.0 ships. Its lasting parts belong in ARCHITECTURE.md and CLAUDE.md.

- What to build: `docs/DESIGN.md`
- How to build it: `docs/ARCHITECTURE.md`
- What data it needs: `docs/CONTENT-MODEL.md`

Branch: `revamp-4.0.0`. Commits follow the 3.0 pattern, `Revamp 4.0.0 - Phase N - <what changed>`. One pull request to `master` at the end. The merge deploys.

## Phase 0: content and decisions (Sean, outside the code)

These block specific phases, not the start. Phases 1 to 3 need none of them.

| Item | Source | Blocks |
|---|---|---|
| Decisions D1 to D4 (Framer Motion, image viewer, cover photo, App Check) | ARCHITECTURE.md §12 | Phase 1 (D4), phase 3 (D1), phase 4 (D2, D3) |
| Firestore rules deny public writes | CONTENT-MODEL.md §6 | Ship |
| Reconcile the facts in DESIGN.md §9 item 5 | DESIGN.md §9 | Ship |
| Featured apps picked, Fore Coffee and Klik Indomaret entries added with allowed screenshots | DESIGN.md §9 item 2, CONTENT-MODEL.md §5 | Featured section |
| New Firestore fields filled in | CONTENT-MODEL.md §5 | The section that reads each one |
| Contact links for the iOS audience (GitHub, Instagram, WhatsApp) | DESIGN.md §9 item 3 | Intro, Contact |
| The fallback email for error states: the one the live site shows | ARCHITECTURE.md §5.3 | Phase 4 |
| Light background confirmed | DESIGN.md §9 item 4 | Ship |
| Open questions on `summary`, nationality, iOS roles | CONTENT-MODEL.md §8 | Intro |
| Reference sites | DESIGN.md §9 item 1 | Nothing, but they may move the dials |

## Phase 1: groundwork

The 3.0 page still renders at the end of this phase. Nothing visual changes yet.

- Remove the unused dependencies and files listed in ARCHITECTURE.md §3 and §10. Chakra, Emotion, Framer Motion and Embla autoplay stay until phase 5, since 3.0 still uses them.
- Move Firebase config to `VITE_FIREBASE_*` env variables. Add `.env.example`. Handle the App Check line per D4.
- Wire `@vitejs/plugin-react`, add the `@/` alias and `.nvmrc`.
- Untrack `dist/` and ignore it.
- Update `deploy.yml` and add `check.yml` (ARCHITECTURE.md §10).

**Done when**

- A fresh clone with no `.env.local` passes `npm ci && npm run lint && npm run build`.
- With `.env.local` filled in, `npm run dev` shows the 3.0 page with live data and a clean console.
- The `check.yml` workflow passes on a pull request.

## Phase 2: content layer

- `src/content/`: `firestore.ts` on Firestore lite, `raw.ts`, `types.ts`, `mappers.ts`, `queries.ts`, `useResource.ts`.
- Mapper unit tests for every rule in CONTENT-MODEL.md §4, with fixtures for the cases 3.0 got wrong: `position: 0`, a current job with two roles, a missing detail doc, an unpublished category.

**Done when**

- `npm run test` passes.
- No `any` in `src/content`.
- A throwaway page or a log prints the mapped data for every query, and it matches the live site.

## Phase 3: tokens, theme and primitives

- `styles/tokens.css` and `styles/base.css` (ARCHITECTURE.md §6 and §7).
- Remove the SF Pro fonts and the `font-sfpro` class.
- Theme script in `index.html`, `app/theme.ts` and the toggle.
- The `ui/` primitives.
- Switch `main.tsx` to render the new `App`. The 3.0 files stay in the tree untouched, for reference, until phase 5.

**Done when**

- Both themes render with no flash of the wrong theme on reload, including with `localStorage` blocked.
- `check:tokens` finds no hex classes in the new code.
- Every primitive works by keyboard: Tab order, Enter and Space, Escape closes the dialog, focus returns to the opener, and the focus ring is visible in both themes.
- With reduced motion on, nothing animates except opacity changes of 100ms or less.

## Phase 4: sections, in page order

Build each section against DESIGN.md §3 to §7 with its loading, error and empty states. A section is done when it passes the checks below at 320, 768 and 1280px in both themes.

| Section | Section-specific checks |
|---|---|
| Header | Links only for sections that rendered. The toggle's name says what it will do. Not sticky. |
| Intro | One `h1`. The "Now" line uses the shared current-role rule. The cover photo is preloaded, sized and never lazy. With work history failing, the intro still renders without the "Now" line. |
| Featured iOS work | Lead app side by side on wide screens. On narrow screens the carousel stays inside the section with no page-level horizontal scroll at 320px. "Also shipped" cards open the dialog. |
| More projects | Featured apps excluded. Chips are buttons with `aria-pressed` and at least 44px tall. The grid cross-fades with no reshuffling. An empty filter shows "No … projects yet." with "Show all projects". |
| Project dialog | Bottom sheet on narrow screens, centered on wide. Escape and scrim click close it, and focus returns to the card. The description goes through the allowlist. Links use `noopener`. |
| Experience | Vertical, current role first, accent only on the current entry, no glow. Dates are formatted from `start` and `end`. |
| Skills and education | Logos with visible names in Firestore order, no shuffle. Certifications sit behind a disclosure button with `aria-expanded`. |
| Contact | "Email me" is the only accent action and a real `mailto:`. The interests line comes from Firestore. |

**Done when**

- All sections pass their checks.
- Blocking Firestore in dev tools shows every section's error state with a working Retry and `mailto:`.

## Phase 5: remove 3.0

- Delete `src/Presentation`, `src/Domain`, `src/Data`, `src/Common` and `src/Resources`, plus the remaining 3.0 dependencies: Chakra, Emotion, Framer Motion (if D1 holds), Embla autoplay.
- Bump `package.json` to `4.0.0`.

**Done when**

- `npm run build` passes, and initial JS is under 400 KB decoded in the `vite build` output.
- Nothing imports a deleted path.

## Phase 6: verify and ship

1. Run the click-through in ARCHITECTURE.md §11 on `npm run preview` and record it element by element.
2. Run the antislop Delivery Gate and put the PASS/FAIL report in the pull request. A FAIL blocks the merge.
3. Measure the live-equivalent build the same way as the 3.0 baseline (ARCHITECTURE.md §2) and put both numbers in the pull request, labelled as lab numbers.
4. Check DESIGN.md §1's success test: in a 30-second skim, a reader finds the current role and company, sees one shipped app and finds the email link.
5. Rewrite the "Current code" part of CLAUDE.md to describe 4.0 as built.
6. Merge to `master`. GitHub Actions deploys.
7. After it's live, do the Firestore cleanup in CONTENT-MODEL.md §7.
