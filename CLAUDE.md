# React Portfolio Web

## Overview

Sean Anderson's portfolio site, live at https://seanka.github.io/React-Portfolio-Web/. React 18, TypeScript and Vite, with all content read from Firebase Firestore at runtime.

- **Live:** version 3.0.0, a single-page bento grid of dark cards.
- **In progress:** 4.0 on branch `revamp-4.0.0`. A one-column page aimed at people hiring iOS developers, with light and dark themes. The docs below define it.

## Public Repository

**This repo is public on GitHub.** Anything committed, including its git history, can be read by anyone, recruiters included. Deleting a file later does not remove it from history.

- Never write private information into any committed file: Markdown docs and specs, `CLAUDE.md`, code comments, or commit messages. Private means:
  - phone numbers
  - email addresses other than the one the live site already shows
  - salary, offer or job-search details
  - employer-internal or unreleased product information
  - credentials, API keys and tokens
- Secrets stay out of source. Firebase config lives in `.env.local`, ignored by the `*.local` rule.
- Private files such as CVs, profile exports and personal notes live outside the repo, or in files listed in `.git/info/exclude`. That list is local to this clone and never pushed. Excluded files don't exist in worktree or cloud sessions.
- Check every new doc against this list before writing it. If a task needs private facts, ask Sean where they should live instead of committing them.

## Docs

Specs live in `docs/`. Read the one that matches the task before starting.

| Doc | Read it for |
|---|---|
| `docs/DESIGN.md` | Any UI or copy work. Layout, tokens, type, motion, states. It wins on visual questions, and the antislop skills treat it as the design source. |
| `docs/ARCHITECTURE.md` | Any code work. Stack, folders, data flow, theming, primitives, performance, CI. Also the list of 3.0 problems (§2) and decisions waiting on Sean (§12). |
| `docs/CONTENT-MODEL.md` | Anything that reads or changes Firestore. The v4 collections, the normalization rules, the security rules, and the v1/v2 backup. |
| `docs/REVAMP-4.0.md` | Picking up revamp work. Phases, what blocks each one, and when each counts as done. Temporary, removed after 4.0 ships. |

## Working rules

- **Build 4.0, don't extend 3.0.** The 3.0 code is deleted in phase 5. Fix its bugs by building the 4.0 version, not by patching it.
- **Firestore is the source of truth for facts.** Don't type names, titles, dates or metrics into code or docs; read them from Firestore.
- **4.0 reads only the v4 collections** (`profile`, `jobs`, `projects`, `projectCategories`, `skills`, `education`, `certifications`).
- **Never write to or delete the v1 and v2 collections.** The live 3.0 site reads v2, and Sean keeps both as a permanent backup (CONTENT-MODEL.md §7).
- **Colors come from tokens.** No hex values in class names. No Tailwind default palette.
- **Controls are native.** Actions are `<button>`, navigation is `<a href>`. No clickable `div`.
- **No em dashes** in UI text, docs, comments or commit messages (antislop R-02).
- **Run it before calling it done.** Build, open it, and click every control you touched, in both themes, at narrow and wide widths (antislop R-35).

## Commands

```bash
npm ci             # install exact versions
npm run dev        # local dev server
npm run build      # tsc, then vite build into dist/
npm run preview    # serve the built dist/
npm run lint       # eslint, zero warnings allowed
npm run test       # vitest
npm run check:tokens  # fails on hex colors in class names
```

Lint and `check:tokens` skip the 3.0 folders (`src/Common`, `Data`, `Domain`, `Presentation`, `Resources`) until phase 5 deletes them. `.github/workflows/check.yml` runs lint, `check:tokens`, test and build on every pull request, with no secrets.

**Local setup.** The app needs Firebase config to fetch anything, and none is committed. Copy `.env.example` to `.env.local` and fill it in. Ask Sean for the values. Without it, the build still passes and fetching fails with an error naming the missing variables.

## Deploy

Pushing to `master` runs `.github/workflows/deploy.yml`. It passes the Firebase config from repository secrets as `VITE_FIREBASE_*` env variables, builds, and publishes `dist/` to the `gh-pages` branch. There is no `npm run deploy`. Vite's `base` is `/React-Portfolio-Web/`. `dist/` is gitignored.

Firestore security rules live in `firestore.rules` and deploy on their own with `firebase deploy --only firestore:rules`, from a Google account with access to the Firebase project. Pushing to `master` doesn't deploy them.

## Current code (3.0, being replaced)

- Since phase 3, `src/main.tsx` renders the 4.0 `App`, so none of the 3.0 code below runs any more. It stays in the tree for reference until phase 5 deletes it.
- `src/content/firestore.ts` initializes the Firebase app from the env variables. It is the first 4.0 file; 3.0's `BaseRemote.ts` uses it.
- `src/Data/Remotes`: one data source class per area (`HomeDataSource`, `AboutDataSource`, `PortolioDataSource`, filename typo included). `Base/BaseRemote.ts` initializes Firestore and runs queries.
- `src/Domain`: entity types and repository interfaces.
- `src/Presentation/Modules/Bento`: the page grid, its cards, and `BentoViewModel`, which fetches everything and holds page state.
- `src/Presentation/Modules/Components`: the projects grid and dialog, and the work timeline.
- `src/Presentation/Modules/About/ViewController/Component`: older views. `TechSkillsView`, `TechSkillCard` and the two education cards are still used by bento cards; `EducationView` and the work views are dead.
- `src/Presentation/Common`: Embla carousel, full-screen image viewer, spinner.
- `src/Common`: enums, sort helpers, image imports. `src/Resources`: icons. Phase 3 deleted the SF Pro fonts.
- Firestore collections: `home-v2`, `about-v2`, `portfolio-v2`. 4.0 switches to the v4 collections instead.
- Styling: Chakra `Box` and `Text` carrying Tailwind v4 classes with hardcoded hex colors.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.claude/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.claude/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.claude/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.claude/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.claude/skills/antislop-layoutmobile/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
