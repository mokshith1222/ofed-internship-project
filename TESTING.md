# Campus Lost & Found — Step 3 Manual Testing Guide & Evidence Log

> **Integrity Notice**: This document is a testing template prepared for Step 3 of the OFED assignment. No human classmate testing has been executed or recorded here yet. All manual test checkboxes and classmate feedback rows are intentionally left blank to be completed with genuine observations.

---

## 1. Pre-Test Setup & 10 Sample Items Verification

1. Start the application locally from the project root:
   ```bash
   python -m http.server 8080 --bind 127.0.0.1
   ```
   Open `http://127.0.0.1:8080` in a modern browser (or open `index.html` directly).
2. If prior test data exists in `localStorage`, click **Reset Sample Data** in the header and confirm **Reset Items**.
3. Confirm the initial board displays **10 realistic sample items** and dashboard statistics read:
   - **Total Items**: `10`
   - **Lost Items**: `5`
   - **Found Items**: `4`
   - **Returned Items**: `1`

### Baseline 10 Sample Items Checklist

Use this list to verify that all 10 initial items load properly before testing begins:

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

## 2. Practical Manual Testing Checklist (All Major Features)

| ID | Feature Area | Steps to Execute | Expected Result | Status |
|---|---|---|---|---|
| **M-01** | Initial Load & 10 Sample Items | Open the app in a fresh browser window (or after resetting sample data). | 10 sample cards render; stats show `10` Total, `5` Lost, `4` Found, `1` Returned; zero errors in browser DevTools Console. | [ ] Pass / [ ] Fail |
| **M-02** | Empty Form Validation | Click **Submit Report** without filling in any fields. | Submission is blocked; summary error banner appears; field errors appear for Status, Item Name, Category, Description, Location, Date, and Contact Email; focus moves to the first invalid control. | [ ] Pass / [ ] Fail |
| **M-03** | Email-Only Contact & Phone Rejection | Enter `555-123-4567` in Contact Email and submit; then test `Call 555-987-6543` in Description with a valid email. | Both inputs are rejected with clear error messages reminding users that only email contacts are allowed (no phone numbers). | [ ] Pass / [ ] Fail |
| **M-04** | Invalid Email & Future Date Validation | Enter `invalid@email` in Contact Email and tomorrow's date in Date, then submit. | Clear field-level errors appear for invalid email format and future date; submission is blocked. | [ ] Pass / [ ] Fail |
| **M-05** | Add New Lost Item | Select **I Lost This**, enter valid item name, category, description, location, today's/past date, and email, then submit. | Success banner and toast appear; new `Lost` card appears at the top of the board; **Total Items** and **Lost Items** each increment by `1`. | [ ] Pass / [ ] Fail |
| **M-06** | Add New Found Item | Select **I Found This**, enter valid details with a `.edu` email, and submit. | Success banner and toast appear; new `Found` card appears; **Total Items** and **Found Items** each increment by `1`. | [ ] Pass / [ ] Fail |
| **M-07** | Search by Item Name | Type `"AirPods"` into the search bar. | Only matching card(s) appear; results counter updates accurately; clear (`×`) button appears inside the search bar. | [ ] Pass / [ ] Fail |
| **M-08** | Search by Description | Clear search, then type `"paracord"` (a word from the backpack description, not the title). | Only the `Navy North Face Borealis Backpack` card appears. | [ ] Pass / [ ] Fail |
| **M-09** | Filter by Status (`Lost`, `Found`, `Returned`, `All`) | Click each status pill (`Lost`, `Found`, `Returned`, `All`). | Displayed cards and results count match each selected status; `Lost` shows only active lost items; `Found` shows only active found items; `Returned` shows only returned items. | [ ] Pass / [ ] Fail |
| **M-10** | Filter by Category & Empty State | Select `"Electronics"` in Category filter, then select `"Other"` (when no `"Other"` items exist). | `"Electronics"` shows only Electronics cards; `"Other"` displays `"No matching items found"` empty state with working **Clear Search & Filters** button. | [ ] Pass / [ ] Fail |
| **M-11** | Mark as Returned & Undo | Click **Mark as Returned** on an active card; verify stats; optionally test **Undo** on the toast and re-mark as returned. | Card updates to `Returned` badge + disabled `Returned` button; active Lost/Found count decreases by `1` and **Returned Items** increases by `1`; toast **Undo** restores active status if clicked. | [ ] Pass / [ ] Fail |
| **M-12** | `localStorage` Persistence Across Refresh | Refresh the browser page (`F5` / Reload) after adding items and marking one returned. | Newly added items and `Returned` status remain intact; dashboard statistics match the pre-refresh numbers. | [ ] Pass / [ ] Fail |
| **M-13** | Reset Sample Data Dialog | Click **Reset Sample Data**, test **Cancel** first, then click again and choose **Reset Items**. | Cancel keeps current data unchanged; Reset Items restores exactly the 10 initial sample items and `10 / 5 / 4 / 1` stats. | [ ] Pass / [ ] Fail |
| **M-14** | Mobile Responsiveness & Console Check | Open DevTools responsive mode at `375×812` and `320×568` (or test on a smartphone). | No horizontal scrollbar (`scrollWidth <= innerWidth`), readable text and tap targets, clean card stacking, and zero JS/network errors in Console. | [ ] Pass / [ ] Fail |

---

## 3. Test Cases for Three Classmates

Ask each classmate to complete their assigned tasks independently without hints while you observe and take notes. Reset sample data (`10 / 5 / 4 / 1`) before starting if you want each tester to begin from a clean baseline.

### Classmate 1 (Tester 1) — Reporting a Lost Item & Input Validation

- **Scenario**: You lost your wireless mouse in the Main Library today and want to report it on the board.
- **Tasks**:
  - [ ] **T1.1**: Inspect the initial dashboard stats and locate the 10 sample items on the board.
  - [ ] **T1.2**: Try clicking **Submit Report** on the blank form to observe validation behavior.
  - [ ] **T1.3**: Try entering a phone number (e.g., `555-234-5678`) in the **Contact Email** field and confirm it is blocked.
  - [ ] **T1.4**: Enter valid details for a **Lost** item (`Logitech MX Master Mouse`, `Electronics`, description, `Main Library`, today's date, valid email) and submit.
  - [ ] **T1.5**: Verify the new card displays email-only contact (`mailto:` link) and dashboard stats update (`Total: 11`, `Lost: 6`).
- **Tester 1 Observed Result**: _[Record actual pass/fail and notes after testing]_

### Classmate 2 (Tester 2) — Reporting a Found Item, Searching & Filtering

- **Scenario**: You found a silver house key near the Student Union and also want to check whether anyone reported a lost backpack.
- **Tasks**:
  - [ ] **T2.1**: Submit a valid **Found** item (`Silver House Key`, `IDs & Keys`, description, `Student Union`, valid date, email).
  - [ ] **T2.2**: Search by item name (e.g., `"Calculus"`) and then clear the search bar.
  - [ ] **T2.3**: Search by a word inside an item description (e.g., `"paracord"` or `"MagSafe"`).
  - [ ] **T2.4**: Use the **Lost** and **Found** filter buttons together with the **Category** dropdown (`Electronics`, then `Other` to view the empty state).
  - [ ] **T2.5**: Click **Clear Search & Filters** and verify all items return.
- **Tester 2 Observed Result**: _[Record actual pass/fail and notes after testing]_

### Classmate 3 (Tester 3) — Returning an Item, Persistence & Mobile Usability

- **Scenario**: An item on the board has been returned to its owner, and you want to verify stats, refresh persistence, and mobile layout.
- **Tasks**:
  - [ ] **T3.1**: Note the current **Lost**, **Found**, and **Returned** counts on the dashboard.
  - [ ] **T3.2**: Click **Mark as Returned** on an active item card and verify the card badge, disabled button, toast notification, and updated dashboard counts.
  - [ ] **T3.3**: Refresh the browser page (`Ctrl+R` / `F5`) and verify the added items and returned status persist via `localStorage`.
  - [ ] **T3.4**: Open the site on a phone or resize the browser to `375px` width (via DevTools) and verify you can read cards, search, and submit the form without horizontal scrolling.
  - [ ] **T3.5**: Click **Reset Sample Data** and confirm the board cleanly resets back to the 10 sample items.
- **Tester 3 Observed Result**: _[Record actual pass/fail and notes after testing]_

---

## 4. Feedback Recording Template

Record genuine feedback from each classmate immediately after their session. Leave unused rows untouched until testing occurs.

| Tester Number | Task | Issue Found | Suggested Improvement |
|---|---|---|---|
| Tester 1 | _e.g., T1.2–T1.4 Reporting a lost item_ | _[Leave blank until observed]_ | _[Leave blank until observed]_ |
| Tester 1 | _[Task ID / description]_ | _[Leave blank until observed]_ | _[Leave blank until observed]_ |
| Tester 2 | _e.g., T2.2–T2.5 Search & filtering_ | _[Leave blank until observed]_ | _[Leave blank until observed]_ |
| Tester 2 | _[Task ID / description]_ | _[Leave blank until observed]_ | _[Leave blank until observed]_ |
| Tester 3 | _e.g., T3.2–T3.4 Return, refresh & mobile_ | _[Leave blank until observed]_ | _[Leave blank until observed]_ |
| Tester 3 | _[Task ID / description]_ | _[Leave blank until observed]_ | _[Leave blank until observed]_ |

---

## 5. Bugs and Fixes Log

### Part A: Pre-Testing Bugs Discovered & Fixed During Automated/Code QA

| Bug ID | Issue Found | Root Cause & File | Fix Applied | Verification |
|---|---|---|---|---|
| **QA-01** | Browser logged `404` for `/favicon.ico` on page load | No `<link rel="icon">` defined in `index.html` | Added inline SVG data-URI favicon in `index.html` | Verified `<link rel="icon">` check in `tests/ui.test.js` |
| **QA-02** | Unhyphenated 10-digit phone numbers (e.g., `5552345678`) slipped past description phone check; naive fix briefly blocked 13-digit ISBNs | Missing separator boundary rules in `PHONE_PATTERN` (`js/validation.js`) | Updated `PHONE_PATTERN` to catch 10-digit phone numbers while requiring `+` or separator before any country code | Verified via `tests/unit.test.js` (`5552345678` rejected; `ISBN 9780134685991` allowed) |
| **QA-03** | Tight layout on `320px` mobile screens for 2-column `.stat-card` and `<select>` wrappers | Fixed padding/icon sizing and missing `min-width: 0` on `.form-control` and mobile `.select-wrap` (`css/styles.css`) | Added `min-width: 0; max-width: 100%;` on `.form-control`, mobile `.select-wrap` shrink rule, and compact `@media (max-width: 479px)` sizing | Audited CSS rules; pending live mobile viewport screenshot |
| **QA-04** | Stale `"Undo"` toast and validation state persisted across **Reset Sample Data**; `date.max` did not refresh past midnight | `handleResetSampleData()` didn't clear `#toast-region` or `touchedFields`/`hasSubmittedOnce` (`js/app.js`) | Cleared toasts and validation tracking on reset; updated `els.itemDate.max` on submit | Verified toast clearing on reset in `tests/ui.test.js` |

### Part B: Bugs Found During Classmate Testing (To Be Recorded Live)

| Bug ID | Reported By (Tester #) | Task | Description & Steps to Reproduce | Fix Applied | Re-Tested? |
|---|---|---|---|---|---|
| **UAT-01** | _[Tester #]_ | _[Task]_ | _[Describe exact issue observed]_ | _[File & change summary]_ | [ ] Yes / [ ] No |
| **UAT-02** | _[Tester #]_ | _[Task]_ | _[Describe exact issue observed]_ | _[File & change summary]_ | [ ] Yes / [ ] No |
| **UAT-03** | _[Tester #]_ | _[Task]_ | _[Describe exact issue observed]_ | _[File & change summary]_ | [ ] Yes / [ ] No |

---

## 6. How to Record Genuine Testing Evidence for OFED Step 3

To document authentic, verifiable user testing evidence for your submission:

1. **Take Dated Screenshots (Saved Locally, e.g. in an `evidence/` folder)**:
   - Initial load showing the 10 sample items and `10 / 5 / 4 / 1` dashboard counters.
   - Validation error state after submitting an empty form or entering a phone number.
   - Newly added Lost and Found cards alongside updated dashboard statistics.
   - Search results and Empty State (`No matching items found`).
   - A card marked as `Returned`, plus browser **DevTools -> Application -> Local Storage** (`campus_lost_found_items_v1`) before and after page refresh.
   - Mobile view (`375px` width in DevTools Device Toolbar or a real smartphone screenshot) and an open **DevTools -> Console** tab showing zero errors.
2. **Capture Real Classmate Sessions**:
   - Record the date/time and browser/device used by Tester 1, Tester 2, and Tester 3 (e.g., Chrome on Windows, Safari on iOS).
   - Write down what each classmate actually struggled with, misunderstood, or suggested in Section 4 **without** editing their comments to sound artificially positive.
3. **Include Automated Test Output**:
   - Run `node --test tests/unit.test.js tests/ui.test.js` and save or screenshot the terminal output alongside your manual checklist results.
