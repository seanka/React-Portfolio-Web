# CONTENT-MODEL.md

The Firestore data behind the site: the v4 collections 4.0 reads, the rules that clean them, the security rules, and the older collections kept as backup.

- Firestore is the single source of truth for every fact on the site (DESIGN.md §2). Fix a fact there first, then copy it to the CV and LinkedIn.
- Code that applies these rules lives in `src/content/` (ARCHITECTURE.md §5).

Rewritten 2026-11-06, the day the v4 collections were created.

## 1. Ground rules

- **The data is shaped by what it is, not by where it sits on the page.** A job is a job and a project is a project. The next redesign changes the code, not the collections.
- **4.0 reads only the v4 collections** listed in §2.
- **v1 and v2 are a permanent backup.** The live 3.0 site reads v2. Never write to, migrate or delete any v1 or v2 collection (§7).
- **Doc IDs are slugs**: lowercase letters, digits and dashes, such as `poke-peek`. Never display text.
- **Dates are strings:** `"YYYY-MM"` everywhere, with `"YYYY"` also allowed for education. They sort as text and read clearly in the console.
- **One `published` flag per doc** (except `profile`). Only `published: true` docs reach the site.
- **No layout state or icon URLs.** Link types and categories are keys; the code draws icons and labels from them.

## 2. Collections

### `profile/main`

One doc.

| Field | Type | Notes |
|---|---|---|
| `name` | string | The page's only `h1`. |
| `pitch` | string | One line under the name. `{iosYears}` is replaced with the derived years (rule 4). |
| `iosSince` | `"YYYY-MM"` | The month Sean's iOS work started. The only input for years of experience. |
| `location` | string | Intro location line. |
| `interests` | string | One line for Contact, in Sean's words. |
| `contactInvite` | string | The short invitation above "Email me". |
| `links[]` | `{ type, url, published }` | Array order is display order. `type`: `email`, `linkedin`, `github`, `instagram`, `whatsapp`. |
| `coverPhoto` | `{ url, alt, width, height }` | Unless decision D3 moves the photo into the repo (ARCHITECTURE.md §8). |
| `summary`, `nationality` | string | Kept from v2, not yet placed by DESIGN.md (§8). |

### `jobs/{slug}`

| Field | Type | Notes |
|---|---|---|
| `company`, `location` | string | |
| `roles[]` | `{ title, team?, employment, start, end? }` | `employment`: `full-time`, `contract`, `internship`, `self-employed`. A role with no `end` is the current role. Leave the field out; don't write `null` or "Present". |
| `published` | boolean | |

### `projects/{slug}`

| Field | Type | Notes |
|---|---|---|
| `title` | string | |
| `category` | string | A `projectCategories` doc ID. |
| `date` | `"YYYY-MM"` | When the project started. The grid sorts newest first. |
| `featured` | number or `null` | 1 is the lead, 2 and 3 are "also shipped" (rule 5). |
| `jobId` | string or `null` | A `jobs` doc ID, for work done at a job. |
| `role` | string | Sean's role on the project. Required for featured apps. |
| `stack` | string[] | Shown as plain text. Required for featured apps. |
| `summary` | string | One sentence on what it is. |
| `description[]`, `features[]`, `responsibilities[]` | string[] | Plain text, one paragraph or bullet per item. No HTML. |
| `images[]` | `{ url, alt, width, height }` | The first image is the thumbnail. `alt` names the app and the screen. |
| `links[]` | `{ type, url }` | `type`: `app-store`, `play-store`, `github`, `website`, `demo`, `dashboard`, `video`. |
| `published` | boolean | |

### `projectCategories/{slug}`

`label` (full name), `shortLabel` (for filter chips and the empty message), `order` (number), `published`.

### `skills/{slug}`

`title`, `order`, `published`, and `items[]` of `{ name, logo }`, where `logo` is an image URL. The name is always shown next to the logo.

### `education/{slug}`

`institution`, `program`, `degree` (optional), `grade`, `start`, `end`, `highlights[]`, `logo` (image URL), `published`.

### `certifications/{slug}`

One doc per certificate: `title`, `issuer`, `issuerLogo`, `issued` (`"YYYY-MM"`), `credentialUrl`, `published`. The code groups them by issuer.

## 3. What each section reads

| Section (DESIGN.md §3) | Reads |
|---|---|
| Header | Nothing. Its links depend on which sections rendered. |
| Intro | `profile/main` (name, pitch, location, links), and `jobs` for the "Now" line. |
| Featured iOS work | `projects` with `featured` set. |
| More projects | `projectCategories`, and `projects` without `featured`. |
| Experience | `jobs`. |
| Skills and education | `skills`, `education`, `certifications`. |
| Contact | `profile/main` (links, `contactInvite`, `interests`). |

## 4. Normalization rules

These are the contract for `src/content/mappers.ts`. Each one has a unit test.

1. **Published.** Queries ask for `published == true`, and the security rules enforce it (§6). Profile links with `published: false` are dropped by the mapper. A project in an unpublished category is dropped too.
2. **Order.**
   - Jobs: newest first, by their latest role `start`.
   - Roles: newest first, by `start`.
   - Projects in the grid: newest `date` first.
   - Featured projects: ascending `featured`.
   - Education: newest `end` first.
   - Certifications: newest `issued` first, then grouped by issuer.
   - Skills and categories: ascending `order`. Ties keep their order.
3. **Current role.** The role with no `end`. The Intro "Now" line and the accent in Experience both read this one result. If more than one role has no `end`, the newest wins and the mapper logs a warning.
4. **Years of iOS experience.** Whole years from `iosSince` to today, floored, shown as "N+", and substituted for `{iosYears}`. If `iosSince` is missing or malformed, the mapper drops the string that uses the token and logs an error. No number is better than a wrong one (R-17).
5. **Featured.** A project is featured when `featured` is a whole number of 1 or more and it has at least one image. The lowest number is the lead, and at most 3 show. Featured projects are left out of the More projects grid.
6. **References.** A project whose `category` doesn't match a published category is dropped. A `jobId` that doesn't match a job is ignored. Both log a warning.
7. **Text.** Strings are trimmed, an empty string counts as missing, and empty array items are dropped.
8. **Links.** Only `https:` and `mailto:` URLs pass. Others are dropped with a warning.
9. **Images.** Entries without a URL are dropped. A missing `alt` falls back to "<project title> screenshot <n>" with a warning.
10. **No mutation, no randomness.** Mappers return new objects, and the same input always gives the same output.

## 5. Editing content

- **Day to day:** edit in the Firebase console. Changes show on the next page load.
- **Adding a project:** create `projects/<slug>` with every field from §2, and `published: false` until it has images and alt text. Set `featured` only on a mobile project with real screenshots at iPhone proportions (DESIGN.md §3).
- **Changing years of experience:** change `iosSince`, never the pitch text.
- **Bulk edits:** Sean has a local import script (not in this repo). It does a dry run first, only ever writes the seven v4 collections, and never deletes.

## 6. Security rules

The Firebase web config is readable in the deployed bundle, which is normal for Firebase, so the rules are the only thing protecting the data. They live in `firestore.rules`, committed so they can be reviewed, since they aren't secret. They deploy on their own with `firebase deploy --only firestore:rules`, not with the site.

For the v4 collections:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /profile/{id} {
      allow read: if true;
    }
    match /{collection}/{id} {
      allow read: if collection in ['jobs', 'projects', 'projectCategories', 'skills',
                                    'education', 'certifications']
                  && resource.data.published == true;
    }
    // Keep the existing v1 and v2 read rules here unchanged.
    // No write rules: console and admin edits bypass security rules.
  }
}
```

- **Drafts stay private.** A doc with `published: false` can't be read by the public, and a query must include `where("published", "==", true)` or it is rejected as a whole. That's why every query in `src/content/queries.ts` filters on it.
- **Watch for a catch-all.** Rules add up: if any rule allows a read, the read goes through. A catch-all such as `match /{document=**} { allow read: if true; }` makes the drafts public again. If the current rules have one, replace it with explicit read rules for the v1 and v2 collections.
- **Writes are denied.** No rule allows writes, and the Firebase console and the Admin SDK aren't affected by rules.
- **Read cost.** The site reads each published doc on every visit, about 42 reads today. On the free Spark plan that allows roughly 1,200 visits a day before reads start failing for the rest of the day. ARCHITECTURE.md §12 (D5) records the alternative if that ever becomes a problem.

## 7. The v1 and v2 backup

The live 3.0 site reads `home-v2`, `about-v2` and `portfolio-v2`. Nothing has read `about-data`, `about-sections`, `home-contact-data`, `portfolio-category` or `portfolio-data` since 3.0. All of them stay in Firestore permanently as a backup:

- No code, script or migration writes to them or deletes them.
- After 4.0 ships, nothing reads them, and that is fine.
- `home-v2/RUNNING` (the running stats removed in 3.0) lives only there.

## 8. Open questions

1. **`summary` and `nationality`** are kept in `profile/main`, but DESIGN.md §3 has no place for them. Place them or leave them unused.
