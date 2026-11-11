# DESIGN.md

Visual and content direction for the next revamp of seanka.github.io (after 3.0 bento). Written from an interview with Sean on 2026-11-06. The antislop skills in `.claude/skills/` treat this file as the design source and still run their own Delivery Gate on whatever gets built.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

> Reading this as: a personal portfolio for people hiring iOS developers, in a calm editorial style with one product-showcase moment, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

## 1. Purpose and audience

- **Primary reader:** recruiters and engineering managers hiring iOS developers, including global and remote roles (the site headline and LinkedIn both say "open to global opportunities"). Everything is ordered and weighted for them, and the copy is written in English for readers who don't know Indonesian brands.
- **What they need, in order:** who Sean is, what he does now, what he has shipped on iOS, his work history, his stack, how to contact him.
- **Secondary content:** data science, ML, IoT and web projects. They stay on the site but sit below the iOS work, since they support the story without leading it.
- **Success:** a reader who skims for 30 seconds knows Sean's current role and company (iOS at Fore Coffee since Nov 2025), has seen at least one app he shipped, and can find the email link without searching.

## 2. Tone

- **Impression:** confident, with some flair. The page itself is calm and readable; the featured iOS app is the one bold moment.
- **Identity motif:** real app screenshots at true iPhone proportions with phone-screen corner radius. They show up in the featured section, on mobile project thumbnails and in the project dialog, and nothing else on the page looks like them. No device bezel images, no mock frames.
- **Copy voice:** first person, plain, conversational, short sentences. Say what was built, for whom, and with what. Keep Sean's own wording from Firestore and edit it, don't replace it.
- **Copy rules:**
  - No em dashes. No buzzwords (seamless, cutting-edge, passionate, next-level).
  - Sentence case for every heading, label and button. No all-caps labels.
  - A button names its action: "Email me", "View on the App Store", "See project details", "Show all projects". Never "Learn more" or "Explore".
  - Numbers appear only when real and sourced (dates, years from real employment data). No invented download counts, ratings or user numbers.
- **References:** Sean will send reference sites later. Add them here when they arrive and re-check the dials against them. They calibrate feel only and are not templates to copy.

### Content source

- **Firestore is the single source of truth** for everything the site shows (Sean decided this on 2026-11-06). The CV and LinkedIn are copied from it, never the other way round. To change a fact, fix it in Firestore first, then copy it to the CV and LinkedIn in the same sitting.
- **One version of every fact.** Job titles, dates, employers and metrics read the same in all three places. The CV may show fewer entries than the site, but never different ones.
- **Metrics carry their context.** Each number says what was measured, for which feature, at which job. App Store rank, rating and download counts change over time, so they show an "as of" month and year, or they don't show at all.
- **Years of experience come from one field.** `profile.iosSince` holds the month Sean's iOS work started, and the site works out the years from it, so the figure never goes stale. Use the same figure everywhere.
- **Known mismatches** between the CV, LinkedIn and the site as of 2026-11-06 are listed in section 9. Fix them before the revamp ships, since the new layout puts these facts in the first screen.

## 3. Layout

### Page order

One column, read top to bottom. No bento grid, no routing.

| # | Section | Width | What it holds |
|---|---|---|---|
| 0 | Header | wide | Anchor links (Work, Experience, Contact) and the theme toggle. Sticky: an opaque `--bg` bar 56px tall with a `--divider` hairline under it, so Contact stays one click away on a long page. No blur, no shadow. Anchor jumps land below it. |
| 1 | Intro | text | Cover photo, name (the only `h1`), one-line pitch, the "Now" line (role at company), location, and two links only: LinkedIn and email. Every other channel is in Contact. |
| 2 | Featured iOS work | wide | One lead app shown large, plus 1 or 2 smaller "also shipped" cards. No chips. |
| 3 | More projects | wide | Category filter chips and a grid of thumbnails. Featured apps are left out here so they don't repeat. |
| 4 | Experience | text | Vertical timeline, current role first. |
| 5 | Skills and education | wide | Skills grouped (software development and iOS first), then education. Certifications sit behind a disclosure button. Wide, so the two columns on wide screens get about 540px each; at 720px the education column ran three times taller than the skills. |
| 6 | Contact | text | Short invitation with "Email me" as the one primary action, next to a list of the other channels (side by side from medium, stacked on narrow). Each row is one link: brand mark, name, and a short note on what the channel is for. Then interests as one human line (from Firestore; currently travelling and tonkatsu). |

- **Widths:** text sections max 720px for readable line length. Wide sections (featured, projects) max 1120px. This change in width is the main rhythm break (RHYTHM 2): narrow reading sections, wide visual sections.
- **Sections are not cards.** They sit on the page background, separated by space and a heading. Cards are used only for bounded objects: "also shipped" apps, project thumbnails, the project dialog.

### Featured iOS work

- **Lead app (wide screens):** text on the left (about 40%): app name, one sentence on what it does, Sean's role, stack as plain text, links. 3 to 5 screenshots on the right (about 60%).
- **Lead app (narrow screens):** text first, then the screenshots in a manual swipe carousel contained inside the section, so the page never scrolls sideways.
- **Also shipped:** 1 or 2 smaller cards, each with name, one line and one screenshot, opening the project dialog. Two across on wide screens, stacked on narrow ones.
- **Which apps:** chosen in Firestore, not in code. Fore Coffee and Klik Indomaret 2.0 have had project entries since 2026-11-06.
- **Employer apps:** link the App Store page and describe Sean's part (features he owned, not the whole app). Show only screenshots that are already public (App Store listing) or that the employer allows.
- **Data:** the `featured` number on a project marks it and sets its order: 1 is the lead, 2 and 3 are "also shipped" (CONTENT-MODEL.md §2). Only mobile projects with real screenshots qualify.

### Breakpoints

Mobile first. Three states, with exact widths set where the content actually breaks during the build:

- **Narrow (roughly under 640px):** everything stacks. Project grid 1 column (2 if thumbnails still read well).
- **Medium (roughly 640 to 1024px):** project grid 2 columns. Featured text sits above a row of screenshots. Skills and education stack.
- **Wide (roughly 1024px and up):** featured text and screenshots side by side, project grid 3 columns, skills and education side by side.

No `100vh` sections. No horizontal page scroll at 320px. Every tap target is at least 44 by 44px with a gap between neighbours.

### Spacing and shape

- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48, 64, 96.
- **Between major sections:** 96 on wide screens, 56 on narrow. The featured section gets the most space above and below because it is the focal point. Heading to content is 24 to 32. Items within a section are 16 to 24.
- **Radius:** cards and dialog 16px; images 12px; controls and chips 10px; screenshots about 14% of their width so they read as phone screens. No pill shapes.
- **Elevation:** no shadows. Surface tone shows elevation. The dialog sits on a scrim (`rgba(0,0,0,0.6)` in both themes).
- **Not used:** glass, glow, gradients, background patterns.

## 4. Color

Two themes, following the system setting on first visit, with a toggle in the header. The choice is saved in `localStorage` and applied by an inline script in `index.html` before first paint, so the page never flashes the wrong theme.

The reason for a toggle: nothing about the site needs a fixed dark theme, and recruiters read on everything from office laptops in light mode to phones at night. Both themes ship and both are checked (R-34).

Tokens become CSS variables on `:root[data-theme]`, replacing today's hardcoded Tailwind hex classes.

### Tokens

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#1E1E1E` | `#F4F3EF` | Page background |
| `--surface` | `#2A2A2A` | `#FFFFFF` | Cards, dialog |
| `--surface-raised` | `#363636` | `#EBE9E3` | Hover and pressed backgrounds, nested panels |
| `--text` | `#FFFFFF` | `#1A1A1A` | Headings, primary text |
| `--text-body` | `#C0C0C0` | `#4A4945` | Paragraphs |
| `--text-muted` | `#A6A6A6` | `#5C5A55` | Dates, locations, metadata |
| `--accent` | `#F47C5C` | `#B93A1A` | Swift orange (see placement below) |
| `--on-accent` | `#1E1E1E` | `#FFFFFF` | Text on an accent fill |
| `--control-border` | `#7A7A7A` | `#85837D` | Outlines of chips, buttons, timeline nodes |
| `--divider` | `#3A3A3A` | `#E2E0D9` | Decorative hairlines only |

- **Why Swift orange:** Swift is Sean's main language and its logo is orange, so the accent points at the iOS identity without copying Apple's UI blue. It replaces gold `#AF8E25`.
- **Why light `#F4F3EF`:** a warm off-white pairs with the orange and avoids the flat pure-white default. Cards stay pure white on it.
- **Palette size:** neutrals plus one accent (R-29). There is no separate error red: error states use text and an icon in the normal text color, so the darker light-mode orange never gets mistaken for an error.

### Accent placement

The accent appears in these four places only:

1. The "Now" line: current role and company in the intro, and the current entry in the experience timeline.
2. The active project filter chip: accent fill with `--on-accent` text.
3. The focus ring: 2px solid `--accent`, 2px offset, on every interactive element.
4. The "Email me" action in the contact section.

Everywhere else is neutral. Links use `--text` with an underline. Hover uses `--surface-raised`, never the accent.

### Checked contrast

All ratios from `.claude/skills/antislop-human/contrast-check.py` (run with `python3 -I`). WCAG AA: text needs 4.5:1 (3:1 at 18px and up); component edges and indicators need 3:1.

**Dark theme**

| Foreground | on `--bg` #1E1E1E | on `--surface` #2A2A2A | on `--surface-raised` #363636 |
|---|---|---|---|
| `--text` #FFFFFF | 16.67 | 14.35 | 12.08 |
| `--text-body` #C0C0C0 | 9.16 | 7.89 | 6.64 |
| `--text-muted` #A6A6A6 | 6.85 | 5.90 | 4.96 |
| `--accent` #F47C5C | 6.26 | 5.39 | 4.54 |
| `--control-border` #7A7A7A (non-text) | 3.88 | 3.34 | 2.82 (don't rely on it here) |

`--on-accent` #1E1E1E on `--accent` #F47C5C: 6.26.

**Light theme**

| Foreground | on `--bg` #F4F3EF | on `--surface` #FFFFFF | on `--surface-raised` #EBE9E3 |
|---|---|---|---|
| `--text` #1A1A1A | 15.67 | 17.40 | 14.34 |
| `--text-body` #4A4945 | 8.12 | 9.01 | 7.42 |
| `--text-muted` #5C5A55 | 6.20 | 6.89 | 5.67 |
| `--accent` #B93A1A | 5.14 | 5.70 | 4.70 |
| `--control-border` #85837D (non-text) | 3.41 | 3.79 | 3.12 |

`--on-accent` #FFFFFF on `--accent` #B93A1A: 5.70.

**Thin margins to watch:** dark `--accent` on `--surface-raised` is 4.54 and light `--accent` on `--surface-raised` is 4.70. Re-run the script before darkening a raised surface or lightening the accent.

### Retired colors (why they go)

| Color | Problem |
|---|---|
| `#666666` | 2.50:1 on card `#2A2A2A` and 2.90:1 on page `#1E1E1E`. Fails even for large text. |
| `#939393` | 3.93:1 on hover surface `#363636`. Fails for normal text. Replaced by `#A6A6A6`. |
| `#AF8E25` gold | 3.87:1 on `#363636`, and white text on a gold fill (the active tab today) is 3.13:1. Both fail for normal text. Replaced by Swift orange. |
| `#CCCCCC`, `#444`, `#333` | One-off greys outside the token set. Folded into `--text-body`, `--control-border`, `--divider`. |

## 5. Typography

- **Typeface:** SF, through the system font stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. Sean is an iOS developer and SF is the voice of the platform he builds for, so on Apple devices the type itself says "Apple platforms" before any copy does.
- **Why not self-host:** Apple's SF Pro license is written for mockups of Apple-platform UI. Serving the `.woff` files from a public website sits outside that. With the system stack, Apple devices render SF through the OS and nothing is shipped. Sean chose this on 2026-11-06.
- **Trade-off:** on Windows and Android the page renders in Segoe UI or Roboto. There, identity rests on the screenshot motif, the accent and the layout, not the typeface. Check the name heading in both before calling the type done.
- **Weights:** 400 for body, 500 for meta and labels, 700 for headings, 900 for the name only. No semibold or extrabold. Where a platform font lacks a weight (Segoe UI has no 500), the browser uses the nearest one. That's acceptable as long as headings still read heavier than body.
- **Remove:** the nine self-hosted SF Pro `.woff` files and their `@font-face` rules, and replace the `font-sfpro` class with the stack above.
- **Minimum size:** 14px. Today's 10px category labels and 12px uppercase labels go.

| Role | Size | Weight | Line height |
|---|---|---|---|
| Name (`h1`) | `clamp(2.5rem, 2rem + 3vw, 4.5rem)` | 900 | 1.05, letter-spacing -0.02em |
| Section heading (`h2`) | `clamp(1.5rem, 1.25rem + 1vw, 2rem)` | 700 | 1.2 |
| Item title (`h3`: app, company, project) | 1.25rem | 700 | 1.3 |
| Pitch / lead paragraph | `clamp(1.125rem, 1rem + 0.5vw, 1.375rem)` | 400 | 1.5 |
| Body | 1rem | 400 | 1.6, max 68ch |
| Meta (dates, location, stack) | 0.875rem | 500 | 1.4 |

The heavy 900 name is used once and is the typographic signature. Everything else stays at 400 to 700 so the name keeps its weight.

## 6. Motion

MOTION 1: nothing moves unless the visitor did something. Motion only confirms the visitor's own action.

**Allowed**

| Trigger | Motion | Duration |
|---|---|---|
| Hover, press | Background or underline change | 120ms |
| Focus | Ring appears | instant |
| Open project dialog | Fade plus 16px rise; close is a fade | 200ms in, 150ms out, ease-out |
| Change project filter | Grid cross-fades; no shuffling of items | 150ms |
| Carousel | Follows the finger on swipe; arrow or thumbnail moves one slide | Embla default |
| Disclosure (certifications) | Height expands, up to 384px. A longer list scrolls inside its box. | 200ms |

**Not allowed:** page-load entrances, staggered fade-ups, scroll reveals, parallax, autoplay, scale-in thumbnails, anything that loops (pulse, float, spin outside a loading state).

**Reduced motion:** under `prefers-reduced-motion: reduce`, every transition above becomes instant, or an opacity change of 100ms or less. The carousel still follows a finger drag (that's direct manipulation), but arrow and thumbnail moves jump without sliding. All motion is CSS (ARCHITECTURE.md §12, D1), and transitions sit inside `@media (prefers-reduced-motion: no-preference)`.

## 7. Components and states

- **Theme toggle:** a real `<button>` with a visible icon and an accessible name that says what it will do ("Switch to light theme").
- **Filter chips:** the only chip row on the page. Inactive chips have a `--control-border` outline and `--text-body` text. Hover uses `--surface-raised`. Active is an accent fill. Each chip is a button with `aria-pressed` and is at least 44px tall.
- **Project dialog:** keeps the 3.0 behavior (bottom sheet on narrow screens, centered on wide). It traps focus, closes with Escape and on the scrim, and returns focus to the thumbnail that opened it.
- **Carousel:** manual only, with swipe, previous and next buttons, and thumbnails. Every screenshot has `alt` text naming the app and the screen.
- **Timeline:** vertical. The current entry's node and "Now" text use the accent, with no glow. Past nodes use `--control-border`.
- **Media:** every image has `width` and `height` or `aspect-ratio`. The cover photo is an `<img>` with `fetchpriority="high"` and is never lazy. Screenshots below the fold are lazy.
- **Icons:** real brand marks for LinkedIn, GitHub, email and WhatsApp, each with a text label or `aria-label`. Real tech logos in skills. No emoji, and no decorative icons on headings.
- **Cursor:** `cursor: pointer` on every enabled control, set once in the base CSS.

**Data states (R-27)**

- **Loading:** a loading message with text ("Loading projects…") in a space the size of the content, so the layout doesn't jump when data arrives. No bare spinner.
- **Error:** "Couldn't load this section. Retry" with a retry button, plus a plain `mailto:` link that doesn't depend on Firestore, so a recruiter can still reach Sean.
- **Empty filter:** "No IoT projects yet." with a "Show all projects" button. A section with no data at all is hidden, heading included.

## 8. Keep and drop

**Keep**

| Trait | Reason |
|---|---|
| Single page, no routing | The content is one story and fits one scroll. The header links are real anchors. |
| Firestore as the content source | It's the single source of truth for site, CV and LinkedIn content, and edits don't need a deploy. |
| SF as the typeface (via the system stack) | It's the iOS platform voice, matching the audience. The OS provides it, so there's no licensing question. |
| Dark neutrals `#1E1E1E` / `#2A2A2A` / `#363636` | They keep continuity with 3.0 and pass the checks with the new text tokens. Dark is now one of two themes. |
| Project detail dialog | It keeps the project list scannable, and details load on demand. |
| Embla carousel, manual only | Swiping is the natural way to flip through phone screenshots. |
| Category filter chips | A real filter over a real list, and the only chip row on the page. |
| Vertical work timeline | Dates read in order and it works the same on every width. |
| Collapsed certifications | They're a long list with low weight for iOS hiring. |
| Real cover photo | A real photo of Sean, already in the project. |

**Drop**

| Trait | Reason |
|---|---|
| Bento grid | The content is a sequence the reader follows in order, not a set of mixed-size tiles (R-05). |
| Dark-only theme | There's no reason for a fixed theme. Follow the system setting and offer a toggle (R-21). |
| Gold accent `#AF8E25` | Replaced by Swift orange. It also failed contrast on hover surfaces and under white text. |
| `#939393` and `#666666` text | They fail WCAG AA on the surfaces they sit on (see Retired colors). |
| Pulsing "Currently" dot | Sean chose to drop it. The "Now" text carries the state, and an endless pulse has no purpose (R-19, R-31). |
| Glow on the current timeline node | It's decoration on an element that already has color and text to mark it (R-13). |
| Autoplay carousel | It moves content away from slow readers and had no pause control (R-39). Manual only. |
| Staggered entrance fade-ups and thumbnail scale-in | They're template motion with no purpose, and they ignored reduced-motion settings (R-19, R-39). |
| Uppercase wide-tracked labels ("CURRENTLY") | Generic AI typography (R-06). Sentence case instead. |
| Emoji in UI text (📍) | Decoration that adds nothing the word "Jakarta" doesn't already say. |
| 10px and 12px text | Too small to read comfortably. The minimum is 14px. |
| Full-screen spinner with no text | It says nothing about what's loading and offers nothing if Firestore fails (R-27). |
| Self-hosted SF Pro `.woff` files (nine weights) | They're outside Apple's license for web use and add download weight. The system stack replaces them. |

## 9. Open items for Sean

1. **Reference sites:** send them, then update section 2 and re-check the dials.
2. **Featured apps:** picked and set in Firestore. Still needed: screenshots at iPhone proportions that are public or employer-approved, and App Store links for Fore Coffee and Klik Indomaret 2.0.
3. **Contact links for an iOS-hiring audience:** add GitHub if there's public code. Instagram and WhatsApp stay, in Contact only (decided 2026-11-11); the intro shows LinkedIn and email.
4. **Light theme background:** confirm the warm off-white `#F4F3EF`, or ask for a cooler one (re-check contrast).
5. **Reconcile the content.** Pick one version of each of the facts below, fix Firestore, then copy to the CV and LinkedIn. Compared on 2026-11-06 from the CV PDF, the LinkedIn profile export and the live site:

| Fact | CV | LinkedIn | Site (Firestore) |
|---|---|---|---|
| Years of experience | 4+ | 4+ in headline, 3+ in About | 5+ |
| Title at Fore Coffee | iOS Developer | iOS Developer | iOS Engineer |
| Indomaret end date | Nov 2025 | Nov 2025 | "Present" |
| Indomaret, Sep 2022 to mid 2023 | iOS Developer | Mobile Application Developer Intern (React Native), then MDPS-IT iOS Developer from Jun 2023 | Internship, then MDPS-IT from Jun/Jul 2023 |
| Hunting | Full Stack Developer, Apr 2023 to Jun 2024 | Software Engineer, Apr 2023 to Jun 2024 | Software Engineer, Mar to Aug 2022 (same dates as Diskominfo) |
| Fore conversion metric | Purchase-based recommendations, 26% to 45% order completion (A/B, 2 weeks) | "Product Taste" feature, ~40% conversion uplift | not shown |
| The 90% figure | Regression bugs cut 90% (Fore) | Crash rate cut ~90% (Indomaret) | not shown |
| Email | One personal address | A different address in contact info, the CV's address in About | not checked |
| Certifications | Unit Testing in Swift, Power BI, iOS and Swift Bootcamp | Flutter and Dart, Python, KMMI UI/UX, Unit Testing Swift | not checked (collapsed) |
| Bootcamp length | Sep 2024 to Apr 2025 | Sep 2024 to Apr 2025 | Same dates, but the text says "3 months" |
| Fore and Klik Indomaret apps | Lead the summary | Lead the summary | Missing from Projects |

The LinkedIn About text also shows literal `&amp;` and `&nbsp;` and is missing line breaks.

**Settled in the v4 Firestore collections (2026-11-06):**
- Years of experience now come from `iosSince` and read 4+, matching the CV and the LinkedIn headline.
- Indomaret ends Nov 2025.
- Hunting runs Apr 2023 to Jun 2024.
- Fore Coffee and Klik Indomaret 2.0 have project entries.
- The Fore conversion metric and the 90% figure follow LinkedIn's wording; the CV still differs.

The other rows are still open.
