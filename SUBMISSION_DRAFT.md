# OFED Brief 1 Submission Draft — Campus Lost & Found

- **GitHub Repository**: https://github.com/mokshith1222/ofed-internship-project
- **Live Website URL**: https://mokshith1222.github.io/ofed-internship-project/ *(verified live: HTTP 200)*
- **Status**: Application, automated tests (`12/12`), live browser & DevTools QA, all 9 screenshots (`01`–`09`), 60s demo video (`demo-60s.mp4`), and 3-classmate UAT records (**COMPLETED — No problems reported**) complete.

---

## 1. What I did

I built **Campus Lost & Found**, a responsive college lost-and-found board using semantic HTML5 (`index.html`), CSS3 (`css/styles.css`), and modular vanilla JavaScript (`js/data.js`, `js/validation.js`, `js/storage.js`, `js/app.js`). Users report lost or found items via a validated 7-field form (`Lost`/`Found` status, item name, category, description, location, date, and email-only contact), browse cards with `mailto:` links, search by name or description, filter by status (`All`, `Lost`, `Found`, `Returned`) and category, mark items returned with an Undo toast, and monitor live dashboard counts (`Total`, `Lost`, `Found`, `Returned`). Data persists in `localStorage` (`campus_lost_found_items_v1`) seeded with 10 sample items.

I also created unit and DOM integration tests (`tests/unit.test.js`, `tests/ui.test.js`), documentation (`README.md`, `TESTING.md`), three classmate UAT records (`evidence/UAT-Tester-1..3.md`), `evidence/EVIDENCE_CHECKLIST.md`, 9 live screenshots (`01`–`09`), and `evidence/demo-60s.mp4`.

---

## 2. Steps

1. **UI & Accessibility**: Built `index.html` with semantic landmarks, skip link, explicit `<label>` elements, `aria-describedby` / `aria-invalid` links, and a `<dialog>` reset confirmation modal; styled responsive layouts in `css/styles.css` (`>= 1024px` sticky sidebar, adaptive card grid, and `< 480px` mobile rules).
2. **Modular Logic & Security**: Separated sample seeding and local dates (`js/data.js`), validation (`js/validation.js`), `localStorage` persistence and filtering (`js/storage.js`), and XSS-safe DOM rendering via `createElement`/`textContent` (`js/app.js`).
3. **Testing & QA Fixes**: Built 12 automated Node tests, fixed 4 defects (`QA-01`–`QA-04`), and verified live workflows plus DevTools Console output on https://mokshith1222.github.io/ofed-internship-project/ (`1280×800`, `375×812`, `320×568`).
4. **UAT & Evidence Collection**: Connected local `main` via `git reset --mixed origin/main` to preserve `73d44b4`, pushed the application (`dc032cc`), captured `evidence/01-homepage.png`–`09-browser-console.png` and `evidence/demo-60s.mp4`, and recorded the completed three-classmate UAT outcomes in `evidence/UAT-Tester-1..3.md` and `TESTING.md`.

---

## 3. Results

### Automated & Live Browser Verification
- **Automated Tests (`12/12` passing)** via `node --test tests/unit.test.js tests/ui.test.js` (`10` unit tests in `tests/unit.test.js`; `2` HTML/simulated-DOM integration tests in `tests/ui.test.js`).
- **Live GitHub Pages & DevTools Verification**: Chromium verified https://mokshith1222.github.io/ofed-internship-project/ (`HTTP 200`): confirmed 10 sample items (`10/5/4/1`), empty and phone/future-date validation errors, Lost and Found reporting (`12/6/5/1`), name and description search, filters and empty state, Mark as Returned + reload persistence (`12/5/5/2`), `0px` horizontal overflow at `375px` and `320px`, and `No Issues` (`0` console/page/HTTP errors) in Chromium DevTools Console (`evidence/09-browser-console.png`). Captured all 9 screenshots (`01-homepage.png`–`09-browser-console.png`) and `evidence/demo-60s.mp4` (`60.0s`, `1280×720` H.264).

### Human UAT Outcome (Three Classmates)
- **Overall UAT Status**: **COMPLETED** (`evidence/UAT-Tester-1.md`, `evidence/UAT-Tester-2.md`, `evidence/UAT-Tester-3.md`, and `TESTING.md`). All three classmates tested the live Campus Lost & Found website and **reported no problems** (`No improvements were reported.`). No additional bugs were raised by testers; individual task results, tester names, dates, devices, and browser versions were not provided and remain marked `Not provided`.

### Two Most Important Technical Problems Documented & Fixed (`TESTING.md`)
1. **Phone-Number vs. 13-Digit ISBN Validation (`QA-02`)**: `PHONE_PATTERN` (`js/validation.js`) initially missed unhyphenated 10-digit numbers (`5552345678`) and an initial fix broke `ISBN 9780134685991`; fixed with prefix/separator rules and retested (`12/12` passing).
2. **Missing `/favicon.ico` `404` (`QA-01`)**: Local HTTP server logs recorded `GET /favicon.ico 404`; fixed via inline SVG favicon in `index.html` and verified `0` failed requests on subsequent local and GitHub Pages runs.

---

## 4. Advanced (Sem 5+)

- **Zero-Dependency UMD Modules**: `data.js`, `validation.js`, and `storage.js` run cleanly via `<script defer>` (`http://` and `file://`) and Node `require()` without build tools.
- **XSS & Privacy Hardening**: DOM cards use `createElement`/`textContent` (no `innerHTML` with user strings), and validation rejects phone numbers in both contact and description fields.
- **Storage & UX Resilience**: `loadItems`/`saveItems` handle corrupted or restricted `localStorage` gracefully, `Mark as Returned` offers toast `Undo`, and `Reset Sample Data` confirms via `<dialog>`.

---

## 5. What I learned and what I'd change

Testing positive and negative edge cases matters: tightening phone-number matching broke 13-digit ISBNs until unit tests exposed the regression. I also learned that `git reset --mixed origin/main` safely attaches local files to an existing repository without losing history, and that inspecting real browser screenshots catches sticky-header and fixed-toast overlaps that automated assertions miss.

Next, I would add a backend API and database for cross-device sync and campus authentication, support item image uploads, and fix CSS rule ordering between `.mobile-jump-btn` and `.btn` on desktop.

---

## 6. AI-use note

I used AI assistance (Google Antigravity) to scaffold HTML/CSS/JS modules, write Node unit/UI tests, run automated Chromium QA and DevTools Console verification, capture all 9 screenshots (`01`–`09`) and the 60-second silent walkthrough video (`demo-60s.mp4`), and draft `README.md`, `TESTING.md`, `evidence/EVIDENCE_CHECKLIST.md`, `evidence/UAT-Tester-1..3.md`, and this draft. All automated tests (`12/12`), live URL checks (`HTTP 200`), evidence file checks, and Git pushes were verified from real tool outputs. AI did not fabricate tester names, dates, devices, browser versions, or individual task results; it recorded only my confirmed statement that all three classmates tested the live website and reported no problems.
