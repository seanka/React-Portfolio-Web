# CONTENT-MODEL.md

The Firestore data behind the site: what is stored today, which section reads what, the rules that clean it, and the fields 4.0 adds.

- Firestore is the single source of truth for every fact on the site (DESIGN.md §2). Fix a fact there first, then copy it to the CV and LinkedIn.
- Code that applies these rules lives in `src/content/` (ARCHITECTURE.md §5).

Written 2026-11-06 from the 3.0 code. Field lists come from the TypeScript types and the queries, so a document can hold fields the code never reads. Check the Firebase console before deleting anything.

## 1. Ground rule: additive changes only

The live 3.0 site reads the same collections. Until 4.0 ships:

- **Add** fields and documents. 3.0 ignores fields it doesn't know.
- **Don't rename, move or delete** existing fields or documents. 3.0 would break on the live site.
- Legacy fields get cleaned up after 4.0 ships (§7).

## 2. What is stored today

```
home-v2/                            query: categoryPublished == true, orderBy position
  INTRODUCTION                      the only doc the site reads
    greeting          string        the name, shown as the main heading
    headline          string        "Engineered iOS apps for 5+ years"
    summary           string        three claims joined with " • "
    coverImage        string        photo URL
    demographic[]     {icon, title, value, position}   location, nationality; icon is an emoji
    interest[]        {icon, title, value, position}   hobby, favorite food
    contact           map of {url, image, position, published}   image is an icon URL

about-v2/
  WORK-EXP/data/{companyId}
    title             string        company
    location          string
    position          number        higher = more recent (sorted descending)
    duration          string        free text
    currentWork       boolean
    detail[]          {division, duration, employment, description}
                                    stored oldest first; division is the role title,
                                    duration is free text ("Sept 2022 - Jun 2023"),
                                    description is never shown
  TECH-SKILLS/data/{groupName}      the doc ID is shown as the group heading
    position, published, expanded
    data[]            {alt, image, title, hover, makeLarge}   hover is the tooltip text
  EDU/data/FORMAL
    title
    data              map of {organization, field, degree, grade, duration,
                              description[], image, position, published}
  EDU/data/INFORMAL
    title             "Certifications and Licenses"
    data              map of {organization, image, position, published,
                              data[]: {title, issued "YYYY-MM", credential URL}}
  {EDU, WORK-EXP, TECH-SKILLS}      parent docs with title, position, categoryPublished;
                                    read by requestAboutV2(), which nothing calls

portfolio-v2/{categoryId}           query: categoryPublished == true, orderBy position
  title, position, categoryPublished
  data[]              {title, created, published}   the project list for the grid
  data/{projectTitle}               detail doc; its ID must equal the title above
    description       string        HTML
    image[]           {alt, image, title, hover}
    externalLink[]    {url, icon, title}            icon is an image URL
    published         boolean
```

`portfolio` and `home-contact` (v1 collections) are still named in `Collection.ts`, but nothing has read them since 3.0.

### Problems in the current model

1. **Projects are joined by title.** A detail doc is found by matching its ID to the title in the category's `data[]`. Renaming a project in one place breaks the link silently, and 3.0 then opens a dialog that says "No detail available."
2. **Two publish flags per project**, one in the brief list and one on the detail doc. Both must be true.
3. **Display text used as IDs.** Skill group headings and filter chip IDs are document IDs.
4. **Dates are free text.** "Nov 2025 - Present", "Sept 2022 - Jun 2023", "2019 - 2023". They can't be sorted reliably or used to derive years of experience, and "Present" goes stale when a job ends (one already has, see DESIGN.md §9).
5. **Role order is implied.** `detail[]` is stored oldest first and the UI reverses it. Two components then disagree on which role is current (ARCHITECTURE.md §2, row 7).
6. **Presentation state in content.** `expanded` and `makeLarge` are layout switches, not content.
7. **Icons as content.** Emoji in `demographic`/`interest`, and icon image URLs for contacts and project links. DESIGN.md §7 wants real brand marks bundled with the site and visible labels.
8. **Publish rules differ by collection.** Informal education checks `published`, formal education doesn't. The `about-v2` parent docs have `categoryPublished`, but nothing reads them.
9. **Type drift.** `About.categoryPublished` is typed as a string but filtered as a boolean. `HomeIntroduction.contact` is typed as an array of maps but read as one map. Informal education is cast with `as any`.

## 3. What each 4.0 section reads

| Section (DESIGN.md §3) | Reads |
|---|---|
| Header | Nothing. Its links depend on which sections rendered. |
| Intro | `home-v2/INTRODUCTION`: name, pitch, location, contacts. Work history for the "Now" line. Cover photo from a static file if decision D3 holds (ARCHITECTURE.md §8). |
| Featured iOS work | Portfolio detail docs with `featured` set. |
| More projects | Portfolio categories and every published project that isn't featured. |
| Experience | `about-v2/WORK-EXP/data`. |
| Skills and education | `about-v2/TECH-SKILLS/data`, `about-v2/EDU/data`. |
| Contact | `home-v2/INTRODUCTION`: contacts, `contactInvite`, `interestsLine`. |

Not placed by DESIGN.md: `summary`, `demographic` (other than location), `coverImage`. See §8.

## 4. Normalization rules

These are the contract for `src/content/mappers.ts`, and each one has a unit test. A rule marked *after migration* applies once the field in §5 exists. Until then the mapper falls back to the 3.0 behavior noted.

1. **Published.** An entry shows only when `published === true`. A project also needs its category's `categoryPublished === true` and both of its own flags. Work entries have no flag and always show. *Before switching*, set `published: true` explicitly on formal education entries, since 3.0 never checked it there.
2. **Order.** Ascending `position`. A missing position sorts last, `0` is a real position, and ties keep stored order. Exceptions:
   - Jobs: newest first by their latest role `start` *after migration*; until then by `position` descending, as today.
   - Roles within a job: newest first by `start` *after migration*; until then the stored array reversed.
   - Projects in the grid: newest `created` first.
   - Featured projects: ascending `featured`.
   - Certifications within an issuer: newest `issued` first.
3. **Current role.** A job is current when one of its roles has no `end` *after migration*; until then, when `currentWork` is true. The current role is that job's newest role. The Intro "Now" line and the accent in Experience both read this one result.
4. **Years of iOS experience.** Whole years from the earliest `start` among roles marked `ios: true`, to today, floored, shown as "N+". The mapper substitutes it for the `{iosYears}` token in any profile string, such as `headline`. If no role is marked, the mapper drops that string and logs an error. No number is better than a wrong one (R-17).
5. **Featured.** A project is featured when `featured` is a whole number of 1 or more and it has at least one screenshot. The lowest number is the lead; at most 3 show (lead plus two "also shipped"). Featured projects are left out of the More projects grid.
6. **Project join.** A brief entry whose detail doc is missing or unpublished is dropped, with a console warning. A card that opens onto nothing is a dead control.
7. **Text.** Strings are trimmed, and an empty string counts as missing.
8. **Links.** Only `https:` and `mailto:` URLs pass. Others are dropped with a warning.
9. **Images.** Entries without a URL are dropped. A missing `alt` falls back to "<project title> screenshot <n>" with a warning, so gaps show up during the build.
10. **No mutation, no randomness.** Mappers return new objects, and the same input always gives the same output.

## 5. Fields 4.0 adds

All optional for 3.0, which ignores them. "Needed" means the 4.0 section can't be built properly without it.

### `home-v2/INTRODUCTION`

| Field | Type | Needed | Purpose |
|---|---|---|---|
| `location` | string | Yes | Intro location line. Replaces looking it up in `demographic` by title. |
| `contactInvite` | string | Yes | The Contact section's short invitation. Sean writes it. |
| `interestsLine` | string | Yes | Interests as one line in Contact (DESIGN.md §3). Sean writes it. |
| `contact.<key>.type` | `"email" \| "linkedin" \| "github" \| "instagram" \| "whatsapp"` | Yes | Picks the bundled brand icon and the label. Replaces `image`. |
| `headline` | string | No change | May contain `{iosYears}` (rule 4). |

### `about-v2/WORK-EXP/data/{companyId}`

| Field | Type | Needed | Purpose |
|---|---|---|---|
| `detail[].start` | `"YYYY-MM"` | Yes | Sorting, date display, years of experience. |
| `detail[].end` | `"YYYY-MM"`, absent while current | Yes | "Present" shows only for a role with no end. |
| `detail[].ios` | boolean | Yes, if the headline uses `{iosYears}` | Marks roles that count toward years of iOS experience. Which roles count is Sean's call. |

Dates are formatted in code from `start` and `end`, so every range on the site reads the same way.

### `about-v2/TECH-SKILLS/data/{groupId}`

| Field | Type | Needed | Purpose |
|---|---|---|---|
| `title` | string | Yes | Group heading, instead of the doc ID. |
| `data[].title` | string | Yes | Visible skill name next to the logo (DESIGN.md §7). 3.0 shows it only as a tooltip. |

Order the groups with `position` so software development and iOS come first (DESIGN.md §3).

### `about-v2/EDU/data/FORMAL`

Set `published: true` explicitly on each entry (rule 1).

### `portfolio-v2/{categoryId}`

| Field | Type | Needed | Purpose |
|---|---|---|---|
| `shortTitle` | string | No | Shorter label for filter chips and the empty message ("IoT" for "Internet of Things"). Falls back to `title`. |

### `portfolio-v2/{categoryId}/data/{projectTitle}`

| Field | Type | Needed | Purpose |
|---|---|---|---|
| `featured` | number | For featured apps | 1 is the lead, 2 and 3 are "also shipped" (rule 5). Mobile projects with real screenshots only. |
| `summary` | string | For featured apps | One sentence on what the app does. |
| `role` | string | For featured apps | Sean's part: the features he owned, not the whole app (DESIGN.md §3). |
| `stack` | string[] | For featured apps | Shown as plain text, not chips. |
| `externalLink[].type` | `"app-store" \| "github" \| "website"` | Yes | Picks the icon and the button label, such as "View on the App Store". Replaces `icon`. |
| `image[].width`, `image[].height` | number | No | Real dimensions, to avoid layout shift. Without them, screenshots use the phone ratio and other images a fixed thumbnail ratio. |

**Alt text:** every `image[].alt` names the app and the screen (DESIGN.md §7).

**New projects:** the Fore Coffee app and Klik Indomaret 2.0 each need a detail doc in the mobile category, a matching entry in that category's `data[]` (same title, `published: true`), and screenshots that are public or employer-approved (DESIGN.md §3 and §9).

## 6. Security rules

The Firestore rules are not in this repo, and the web config is readable in the deployed bundle, which is normal for Firebase. So the rules are the only thing stopping a stranger from writing to the database. Project descriptions are rendered as HTML, so an open write rule would let anyone put links on the site.

- Check in the Firebase console that every collection allows public reads and denies all writes. Console edits use admin access and aren't affected.
- Consider committing the rules as `firestore.rules`. They aren't secret, and a file in the repo can be reviewed.

## 7. Cleanup after 4.0 ships

Once the live site runs 4.0, these can go. Confirm in the console that nothing else reads them first.

- Work: `duration` (job and role), `currentWork`.
- Skills: `expanded`, `makeLarge`, `hover`.
- Home: `demographic[].icon`, `interest[].icon`, `contact.*.image`, and `coverImage` if the photo moves to a static file.
- Portfolio: `externalLink[].icon`.
- The v1 collections `portfolio` and `home-contact`, and the `about-v2` parent docs if nothing reads them.
- Later, an optional `slug` per project to replace the join by title.

## 8. Open questions

1. **`summary`** (the three claims joined with " • ") has no place in DESIGN.md §3. Fold it into the pitch, move parts to Contact, or drop it.
2. **Nationality** is stored in `demographic` but not placed in DESIGN.md §3. Keep it or drop it.
3. **Which roles count as iOS** for `{iosYears}`. This settles the "years of experience" mismatch in DESIGN.md §9.
