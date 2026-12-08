# Campus Lost & Found — Evidence Package & Recording Checklist

> **Integrity Notice**: This `evidence/` folder contains the 3 completed classmate UAT records (`UAT-Tester-1.md`–`3.md`), all **9 genuine automated Chromium screenshots (`01-homepage.png`–`09-browser-console.png`)**, and the **60-second browser walkthrough video (`demo-60s.mp4`)** captured against the live site `https://mokshith1222.github.io/ofed-internship-project/`. All artifacts reflect real browser execution and genuine testing outcomes without fabrication.

---

## Pre-Capture Setup

1. Live deployment verified at `https://mokshith1222.github.io/ofed-internship-project/` (`HTTP 200 OK`, serving commit `dc032cc`). Local fallback server also works via `python -m http.server 8080 --bind 127.0.0.1`.
2. Sample data was cleared/reset before capturing the baseline screenshot (`Total: 10`, `Lost: 5`, `Found: 4`, `Returned: 1`).

---

## Genuine Screenshot Checklist

| # | Required Screenshot | Filename | How Captured / Setup | What Is Visible | Captured? | Date & Browser |
|---|---|---|---|---|---|---|
| **1** | **Homepage showing all 10 sample items** | `evidence/01-homepage.png` | Reset `localStorage` on live URL; full-page desktop (`1280×800`). | Header, stats (`10 / 5 / 4 / 1`), empty form, and all 10 sample cards. | [x] | `2026-12-08` / Chromium 1228 (Playwright) |
| **2** | **Lost and Found submission form** | `evidence/02-report-form.png` | Populated Lost item (`Black Anker Power Bank`, `.edu` email) before submit. | All 7 form fields cleanly filled with `72 / 500` character counter. | [x] | `2026-12-08` / Chromium 1228 (Playwright) |
| **3** | **Form validation errors** | `evidence/03-validation-errors.png` | Clicked **Submit Report** on empty form. | Red summary alert (`Please fix the 7 highlighted fields...`) and 7 field-level errors. | [x] | `2026-12-08` / Chromium 1228 (Playwright) |
| **4** | **Search results** | `evidence/04-search-results.png` | Typed `"AirPods"` into search box at `y=0`. | Search query with `×` button, `Showing 1 of 12 items`, and matching `AirPods Pro` card. | [x] | `2026-12-08` / Chromium 1228 (Playwright) |
| **5** | **Category and status filters** | `evidence/05-filters.png` | Selected **Lost** pill + **Electronics** category. | Active `Lost` pill, `Electronics` dropdown, `Clear Filters`, and `Showing 2 of 12 items`. | [x] | `2026-12-08` / Chromium 1228 (Playwright) |
| **6** | **Item successfully marked as Returned** | `evidence/06-returned-item.png` | Clicked **Mark as Returned** on `Black Anker Power Bank`. | `Returned` (`Originally Lost`) badge, disabled button, `Undo` toast, and updated stats. | [x] | `2026-12-08` / Chromium 1228 (Playwright) |
| **7** | **Dashboard statistics** | `evidence/07-dashboard-stats.png` | Captured stats bar immediately after marking item Returned. | Live counters showing `Total: 12`, `Lost: 5`, `Found: 5`, `Returned: 2`. | [x] | `2026-12-08` / Chromium 1228 (Playwright) |
| **8** | **Mobile responsive view** | `evidence/08-mobile-view.png` | Resized live viewport to `375×812`, dismissed toast, full-page capture. | Stacked mobile layout, 2×2 stats (`10/5/4/1`), full-width controls, `0px` horizontal overflow. | [x] | `2026-12-08` / Chromium 1228 (Playwright) |
| **9** | **Browser console showing test results** | `evidence/09-browser-console.png` | Attached to Chromium DevTools target (`--auto-open-devtools-for-tabs`) on live site; switched to **Console** tab and evaluated live page/DOM/app checks (`location.href`, `.item-card` count, `computeStats`, `filterAndSortItems`). | Genuine Chromium DevTools **Console** panel showing `No Issues` (0 errors/warnings) and verified console outputs (`554×800`). | [x] | `2026-12-08` / Chromium 1228 DevTools |

---

## 60-Second Screen-Recording Script & Status

- **Recorded File**: `evidence/demo-60s.mp4` (**Verified** — `60.0s`, `1280×720`, H.264 `yuv420p`, `1500` frames, `4,548,623` bytes).
- **Capture Notes**: Recorded via Playwright Chromium `recordVideo` on `https://mokshith1222.github.io/ofed-internship-project/` and transcoded via FFmpeg 8.0.1 (`libopenh264`). It demonstrates the full live webpage workflow (`loading`, `validation`, `reporting`, `search`, `filters`, `Mark as Returned`, and `page.reload()` persistence); silent viewport video, paired with `09-browser-console.png` for DevTools console verification.

### Shot-by-Shot Timeline & Narration Guide (for Reference)

| Time | On-Screen Action in `demo-60s.mp4` | Suggested Voiceover / Caption |
|---|---|---|
| **0:00 – 0:10** | Load live site, show `10 / 5 / 4 / 1` dashboard stats, and scroll across the 10 sample items. | *"This is Campus Lost & Found live on GitHub Pages, preloaded with 10 sample items and live statistics."* |
| **0:10 – 0:20** | Submit empty form to trigger 7 inline errors, then test phone number `555-123-4567` in Contact Email. | *"Empty submission highlights missing fields, and phone numbers are blocked to enforce email-only contacts."* |
| **0:20 – 0:34** | Select **I Lost This**, enter `Black Anker Power Bank` details with `.edu` email, and submit. | *"Submitting a valid Lost report posts the card immediately and increments Total and Lost counts."* |
| **0:34 – 0:46** | Search `"Anker"`, search description keyword `"paracord"`, and filter **Found** + **Electronics**. | *"Search matches item names and descriptions, and users can combine status and category filters."* |
| **0:46 – 1:00** | Click **Mark as Returned** (`11 / 5 / 4 / 2`) and refresh the page to confirm `localStorage` persistence. | *"Marking an item Returned updates the badge and dashboard counts, and refreshing confirms localStorage persistence."* |

---

## Final Evidence Check

- [x] All 9 genuine screenshots (`01-homepage.png` through `09-browser-console.png`) saved and verified readable in `evidence/`.
- [x] Genuine 60-second screen recording (`evidence/demo-60s.mp4`) created and verified playable (`60.0s`, `1280×720` H.264).
- [x] All three classmate UAT records completed (`No problems reported.`) in [UAT-Tester-1.md](UAT-Tester-1.md), [UAT-Tester-2.md](UAT-Tester-2.md), and [UAT-Tester-3.md](UAT-Tester-3.md).
- [x] Application functionality remained unchanged during evidence capture.
