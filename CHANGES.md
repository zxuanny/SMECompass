# SMECompass prototype – built from the Figma design (26 Nov 2026)

## Run it
Copy the folder into `C:\xampp\htdocs\SMECompass\` and open `http://localhost/SMECompass/login.html`.
Click **"Explore with a sample account"** to see every screen filled with the Bruh Kitchen MITC sample data from Figma.

## Screens (match the Figma frames)
| Figma frame | File | What works |
|---|---|---|
| Sign In | login.html | Validation, show/hide password, remember me, sample account |
| Sign Up | signUp.html | First/last name, email, password rules, confirm, terms checkbox |
| Dashboard | dashboard.html | Hero, 4 stat cards, **Improvement Tasks** (progress tracking: update %, tick complete, filter, add, delete, pagination), task-status donut, readiness-by-area chart |
| Business Profile | profile.html | Dark banner, Business Details + completion bar, Current Digital Tools (editable), Social, Business Summary tiles, Edit Profile form |
| Assessment | assessment.html | Assessment Progress list, segmented progress, Never→Always answers, autosave, Save & exit, review & submit |
| Archive | history.html | Assessment History table + search, level/date filters, sorting, details, delete, CSV export |
| *(not in Figma)* | results.html, recommendations.html | Built in the same style: score, area chart, strengths/gaps; recommendations with priority, RM cost, impact, filters, "Add to Improvement Tasks" |
| Footer links | getinfo, help, errorReport (Contact Us), updateNews, devCredits, options | Same layout |

## Files
- `styling.css` – all styles; colours/fonts in `:root` (Inter + Poppins via Google Fonts).
- `js/data.js` – areas, 24 questions, levels (Beginner <40, Developing 40–59, Intermediate 60–69, Advanced 70+), recommendation rules, sample data, storage.
- `js/app.js` – login guard, sidebar, toasts, dialogs, charts. One script per page for the rest.
- `assets/auth-photo.jpg` – your skyline photo, used in place of the Figma stock photo.

## Differences from Figma (deliberate)
- Hero people image → drawn illustration (export the real image from Figma into `assets/` to swap it in).
- Table header "COMPANIES" → "TASK"; "Mark all as read" on Assessment → "Save & exit".
- Assessment Progress lists Business Profile + all six areas (Figma listed five areas; the chart lists six incl. Customer).
- Added Previous/Next on questions, filters on Archive, sign-out in the sidebar.

## Still needs backend (PHP/MySQL)
1. Accounts: `password_hash()` / `password_verify()` + PHP sessions (prototype stores accounts in the browser).
2. Replace `SMEC.store.load/save` in `js/data.js` with fetch() calls. Suggested tables: users, business_profiles, assessments, assessment_answers, tasks, contact_messages.
3. Forgot-password email flow; Contact form endpoint.
4. Credits page names; review indicative RM costs.
