# Campus Lost & Found — Step 3 User Acceptance Testing (UAT) & Evidence Log

- **Automated verification:** 12/12 tests passed (plus live Chromium & DevTools Console verification on GitHub Pages with 0 errors and all 9 screenshots + 60s demo video verified).
- **Human testing (Overall User Feedback Status):** **COMPLETED** — All three classmates tested the live Campus Lost & Found website and reported no problems.

> **Integrity Notice**: Per confirmed testing feedback, all three classmates tested the live website and reported no problems (`No improvements were reported.`). Because individual test-case outcomes, tester names, dates, devices, and browser versions were not provided, all unknown metadata is marked `Not provided` and individual test checkboxes remain unmarked (`[ ]`). Automated verification results are kept strictly separate from human UAT records.

---

## 1. Pre-Test Setup & 10 Sample Items Verification

1. Start the application locally from `C:\Users\moksh\Downloads\OFEd`:
   ```bash
   python -m http.server 8080 --bind 127.0.0.1
   ```
   Open `https://mokshith1222.github.io/ofed-internship-project/` (live GitHub Pages) or `http://127.0.0.1:8080` in a modern browser.
2. Click **Reset Sample Data** -> **Reset Items** to verify the baseline **10 sample items** and dashboard statistics (`Total: 10`, `Lost: 5`, `Found: 4`, `Returned: 1`).

### Baseline 10 Sample Items Checklist

- [ ] **1. Apple AirPods Pro (2nd Gen)** — `Lost` | `Electronics` | `Main Library, 3rd Floor Quiet Zone` | `maya.chen@campus.edu`
- [ ] **2. Student OneCard ID on Green Lanyard** — `Found` | `IDs & Keys` | `Student Union Lobby, Coffee Bar` | `union.desk@campus.edu`
- [ ] **3. Calculus: Early Transcendentals (9th Ed.)** — `Lost` | `Books & Notes` | `Science Hall, Room 204` | `liam.oconnor@campus.edu`
- [ ] **4. Hydro Flask 32oz Bottle (Slate Blue)** — `Found` | `Personal Items` | `Campus Recreation Center, Court 2` | `rec.lostfound@campus.edu`
- [ ] **5. Navy North Face Borealis Backpack** — `Lost` | `Bags & Wallets` | `Engineering Building, Main Atrium` | `priya.nair@campus.edu`
- [ ] **6. Dorm Keychain with Brass Key & Tile** — `Found` | `IDs & Keys` | `North Quad Walkway, outside Oak Hall` | `oak.frontdesk@campus.edu`
- [ ] **7. Grey Champion Campus Crest Hoodie (M)** — `Lost` | `Clothing` | `West Athletic Field Bleachers` | `jordan.ellis@campus.edu`
- [ ] **8. TI-84 Plus CE Graphing Calculator** — `Found` | `Electronics` | `Mathematics Annex, Lab 112` | `stats.ta@campus.edu`
- [ ] **9. Brown Leather Bi-Fold Wallet** — `Lost` | `Bags & Wallets` | `Campus Dining Commons, South Booths` | `sofia.martinez@campus.edu`
- [ ] **10. Tortoiseshell Prescription Eyeglasses** — `Returned` (Originally `Found`) | `Personal Items` | `Founders Auditorium, Row F` | `auditorium.staff@campus.edu`

---

## 2. Feature Verification Checklist (Automated vs. Manual UAT)

| ID | Feature Area | Steps to Execute | Expected Result | Automated Check (`tests/`) | Individual Manual Result |
|---|---|---|---|---|---|
| **M-01** | Initial Load & 10 Sample Items | Open app after resetting sample data. | 10 sample cards render; stats `10 / 5 / 4 / 1`; 0 console errors. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-02** | Empty Form Validation | Click **Submit Report** blank. | Blocked; summary banner + 7 field errors; focus moves to first invalid input. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-03** | Email-Only & Phone Rejection | Enter `555-123-4567` in Contact Email; test `Call 555-987-6543` in Description. | Both rejected with email-only / no-phone-number errors. | Passed (`tests/unit.test.js`, `tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-04** | Invalid Email & Future Date | Enter `invalid@email` and tomorrow's date. | Blocked with clear email and date errors. | Passed (`tests/unit.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-05** | Add New Lost Item | Submit valid Lost report with `.edu` email. | Card added at top; **Total** and **Lost** increment by `1`. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-06** | Add New Found Item | Submit valid Found report with `.edu` email. | Card added; **Total** and **Found** increment by `1`. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-07** | Search by Item Name | Type `"AirPods"` in search bar. | Only matching card(s) appear; clear (`×`) button works. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-08** | Search by Description | Clear search, then type `"paracord"`. | Only `Navy North Face Borealis Backpack` appears. | Passed (`tests/unit.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-09** | Filter by Status | Click `Lost`, `Found`, `Returned`, `All` pills. | Card grid and counts match each active status filter. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-10** | Category Filter & Empty State | Select `Electronics`, then `Other`. | `Electronics` filters accurately; `Other` shows empty state + **Clear Search & Filters**. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-11** | Mark as Returned & Undo | Click **Mark as Returned** on an active card; test **Undo**; re-mark. | `Returned` badge + disabled button; **Returned** +1; Undo reverts cleanly. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-12** | `localStorage` Refresh Persistence | Reload browser (`F5`) after adding and returning items. | Added items, returned status, and stats persist across refresh. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-13** | Reset Sample Data Dialog | Click **Reset Sample Data** -> **Cancel**, then **Reset Items**. | Cancel preserves state; Confirm restores `10 / 5 / 4 / 1`. | Passed (`tests/ui.test.js`, live Chromium) | `[ ] Pass / [ ] Fail` *(Not provided)* |
| **M-14** | Mobile Responsiveness & Console | Test `375×812` and `320×568` viewports + DevTools Console. | No horizontal overflow; readable layout; 0 console/404 errors. | Passed in Chromium & DevTools (`0px` overflow at `375px` & `320px`; `No Issues` in `evidence/09-browser-console.png`) | `[ ] Pass / [ ] Fail` *(Not provided)* |

---

## 3. Three Completed Classmate Testing Sessions (Human UAT)

- **Overall Human Testing Summary**: **COMPLETED** — All three classmates tested the live Campus Lost & Found website and **reported no problems** (`No improvements were reported.`).
- **Automated verification (separate from human testing)**: 12/12 tests passed (`tests/unit.test.js`, `tests/ui.test.js`).

| Tester | App Tested | Overall User Feedback Status | Reported Outcome | Individual Metadata & Task Results | UAT Record |
|---|---|---|---|---|---|
| **Tester 1** | Live Campus Lost & Found website | **COMPLETED** | No problems reported. | Not provided | [evidence/UAT-Tester-1.md](evidence/UAT-Tester-1.md) |
| **Tester 2** | Live Campus Lost & Found website | **COMPLETED** | No problems reported. | Not provided | [evidence/UAT-Tester-2.md](evidence/UAT-Tester-2.md) |
| **Tester 3** | Live Campus Lost & Found website | **COMPLETED** | No problems reported. | Not provided | [evidence/UAT-Tester-3.md](evidence/UAT-Tester-3.md) |

### Tester Session 1 — [evidence/UAT-Tester-1.md](evidence/UAT-Tester-1.md)

- **Status**: **COMPLETED** — Reported outcome: **No problems reported.**
- **Metadata (`Tester Identifier`, `Test Date`, `Device`, `Browser`)**: Not provided.
- **Feedback**: The tester reported no problems during their testing.
- **Suggested Improvements**: No improvements were reported.

### Tester Session 2 — [evidence/UAT-Tester-2.md](evidence/UAT-Tester-2.md)

- **Status**: **COMPLETED** — Reported outcome: **No problems reported.**
- **Metadata (`Tester Identifier`, `Test Date`, `Device`, `Browser`)**: Not provided.
- **Feedback**: The tester reported no problems during their testing.
- **Suggested Improvements**: No improvements were reported.

### Tester Session 3 — [evidence/UAT-Tester-3.md](evidence/UAT-Tester-3.md)

- **Status**: **COMPLETED** — Reported outcome: **No problems reported.**
- **Metadata (`Tester Identifier`, `Test Date`, `Device`, `Browser`)**: Not provided.
- **Feedback**: The tester reported no problems during their testing.
- **Suggested Improvements**: No improvements were reported.

---

## 4. UAT Feedback Summary Table (Genuine Observations Only)

| Tester Number | UAT Record | Status | Issue Found | Suggested Improvement |
|---|---|---|---|---|
| Tester 1 | [evidence/UAT-Tester-1.md](evidence/UAT-Tester-1.md) | **COMPLETED** | The tester reported no problems during their testing. | No improvements were reported. |
| Tester 2 | [evidence/UAT-Tester-2.md](evidence/UAT-Tester-2.md) | **COMPLETED** | The tester reported no problems during their testing. | No improvements were reported. |
| Tester 3 | [evidence/UAT-Tester-3.md](evidence/UAT-Tester-3.md) | **COMPLETED** | The tester reported no problems during their testing. | No improvements were reported. |

---

## 5. Two Most Important Problems Observed, Fixes & Retest Results

> Note: All three classmates reported no additional problems during live testing, so the two genuine problems documented below are the two technical/QA defects identified and resolved prior to UAT.

### Part A: Two Most Important Problems Identified & Fixed (Verified)

1. **Problem 1 (`QA-02`) — Phone-Number Regex Gap vs. 13-Digit Textbook ISBN False Positive (`js/validation.js`)**
   - **How Observed**: QA audit and automated unit testing revealed that `PHONE_PATTERN` missed unhyphenated 10-digit phone numbers (e.g., `5552345678`) in item descriptions, and an initial regex update caused a test failure in `tests/unit.test.js` by falsely flagging 13-digit ISBNs (`ISBN 9780134685991`) as a 3-digit country code + 10-digit phone number.
   - **Fix Applied**: Updated `PHONE_PATTERN` in `js/validation.js` to require either `+` or a separator (`[\s.-]`) before any country code while matching 10-digit phone numbers with boundary checks (`(?:^|[^\d])...(?=$|[^\d])`).
   - **Retest Result**: **Passed** — `node --test tests/unit.test.js tests/ui.test.js` (`12/12` passing), confirming `5552345678` is rejected and `ISBN 9780134685991` is accepted.

2. **Problem 2 (`QA-01`) — Missing `/favicon.ico` `404` Error on Live Server Load (`index.html`)**
   - **How Observed**: Observed directly in the local HTTP server log during initial browser page load at `17:46:23`: `code 404, message File not found — "GET /favicon.ico HTTP/1.1" 404 -`.
   - **Fix Applied**: Added an inline SVG data-URI `<link rel="icon">` in `index.html` (`<head>`).
   - **Retest Result**: **Passed** — Subsequent browser page loads in the local HTTP server log (`17:49:07`, `17:56:58`) and live headless Chromium run on `https://mokshith1222.github.io/ofed-internship-project/` served all assets with **zero** `404` entries, and `tests/ui.test.js` asserts `rel="icon"` presence.

*Additional QA fixes verified in code/tests*: `QA-03` (`< 480px` mobile CSS spacing & `min-width: 0` on inputs/selects in `css/styles.css` — verified `0px` overflow at `375×812` and `320×568` in headless Chromium, see `evidence/08-mobile-view.png`) and `QA-04` (clearing stale Undo toasts and validation tracking on **Reset Sample Data**, plus refreshing `itemDate.max` on submit in `js/app.js` — passed in `tests/ui.test.js` and live Chromium).

### Part B: Classmate UAT Issues & Retests (Completed)

| Bug ID | Reported By | Task | Issue Observed | Fix Applied | Retest Result |
|---|---|---|---|---|---|
| **None** | Testers 1, 2, and 3 | Live website testing | All three classmates reported no problems during their testing. | No fixes required | N/A |

---

## 6. Evidence & Updating Notes

1. Individual classmate UAT records are maintained in [evidence/UAT-Tester-1.md](evidence/UAT-Tester-1.md), [evidence/UAT-Tester-2.md](evidence/UAT-Tester-2.md), and [evidence/UAT-Tester-3.md](evidence/UAT-Tester-3.md).
2. All 9 screenshots (`01-homepage.png`–`09-browser-console.png`) and `demo-60s.mp4` (`60.0s`) are verified complete in [evidence/EVIDENCE_CHECKLIST.md](evidence/EVIDENCE_CHECKLIST.md).
3. Re-run `node --test tests/unit.test.js tests/ui.test.js` after any future code edits and keep [SUBMISSION_DRAFT.md](SUBMISSION_DRAFT.md) aligned.
