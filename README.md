# ofed-internship-project — Campus Lost & Found

> **OFED Internship Project**: Built on the existing `ofed-internship-project` repository for the Campus Lost & Found (Brief 1) assignment.

A modern, responsive, accessible college lost-and-found board built with semantic HTML5, CSS3, and modular vanilla JavaScript. Students and campus staff can report lost or found items, search and filter listings, mark recovered items as returned, and view live dashboard statistics with persistent browser storage (`localStorage`).

## Features

- **Report Lost or Found Items**: Validated submission form capturing:
  - Status (`Lost` or `Found`)
  - Item name (`2–80` characters)
  - Category (`Electronics`, `IDs & Keys`, `Books & Notes`, `Bags & Wallets`, `Clothing`, `Personal Items`, `Other`)
  - Description (`5–500` characters with live character counter)
  - Campus location (`2–100` characters with campus building suggestions)
  - Date lost or found (valid calendar date, today or earlier)
  - Contact email (**email only**; phone numbers are rejected in both the contact field and item descriptions)
- **Interactive Item Cards**: Displays status badges (`Lost`, `Found`, `Returned` with original report type), category pills, description, location, formatted date, clickable `mailto:` contact link, and a **Mark as Returned** button.
- **Live Search & Multi-Criteria Filtering**:
  - Instant search across item names and descriptions
  - Status filter pills (`All`, `Lost`, `Found`, `Returned`)
  - Category filter dropdown and sort options (`Newest First`, `Oldest First`, `Name A–Z`)
- **Dashboard Statistics**: Live counters for **Total Items**, **Lost Items**, **Found Items**, and **Returned Items** (`Lost + Found + Returned = Total`).
- **Persistent Storage & Sample Data**: Automatically seeds **10 realistic sample campus items** on first visit and persists all additions and status updates in `localStorage`, plus a **Reset Sample Data** confirmation dialog and an **Undo** option on return actions.
- **Accessible & Responsive UI**: Mobile-friendly layout, skip link, explicit `<label>` associations, `aria-invalid` / `aria-describedby` error feedback, live status announcements (`aria-live`), and clear empty, success, and error states.

## Project Structure

```text
.
├── .gitignore                  # Excludes OS, editor, cache, log, and dependency files
├── index.html                  # Semantic HTML layout and form/board markup
├── css/
│   └── styles.css              # Responsive styling, accessible contrast, and card/toast UI
├── js/
│   ├── data.js                 # Categories, date helpers, and 10 initial sample items
│   ├── validation.js           # Form validation rules and email-only enforcement
│   ├── storage.js              # localStorage persistence, stats calculation, filtering/sorting
│   └── app.js                  # DOM rendering, form handling, filters, and toast notifications
├── tests/
│   ├── unit.test.js            # Automated Node unit tests (validation, storage, stats, filters)
│   └── ui.test.js              # HTML accessibility & app.js DOM integration tests
├── evidence/
│   ├── EVIDENCE_CHECKLIST.md   # Screenshot & 60s demo checklist and capture status
│   ├── UAT-Tester-1.md         # Classmate 1 UAT record template
│   ├── UAT-Tester-2.md         # Classmate 2 UAT record template
│   ├── UAT-Tester-3.md         # Classmate 3 UAT record template
│   ├── 01-homepage.png         # Captured live browser screenshots (01–09)
│   └── demo-60s.mp4            # 60-second live browser walkthrough recording
├── TESTING.md                  # Step 3 manual testing checklist, classmate cases & bugs log
├── SUBMISSION_DRAFT.md         # OFED Brief 1 submission report draft
└── README.md                   # Project documentation
```

## Live Demo

- **GitHub Pages**: https://mokshith1222.github.io/ofed-internship-project/
- **Repository**: https://github.com/mokshith1222/ofed-internship-project

## Setup Instructions

No build step or external dependencies are required.

### Option 1: Run with a Local Static Server (Recommended)

From the project root directory, run either command:

```bash
# Python 3
python -m http.server 8080
```

Or with Node.js:

```bash
npx --yes serve -l 8080 .
```

Then open `http://localhost:8080` in your browser.

### Option 2: Open Directly

You can also open `index.html` directly in any modern web browser (`file://`). All scripts use standard browser script tags without module CORS issues.

## Usage

1. **Browse & Search**: View the 10 preloaded campus items in the board, search by keywords in the item name or description, or filter by status (`All`, `Lost`, `Found`, `Returned`) and category.
2. **Report an Item**: Choose **I Lost This** or **I Found This**, fill in all required fields using a valid email address (no phone numbers), and click **Submit Report**.
3. **Mark as Returned**: Click **Mark as Returned** on any active card to move it to the returned state, update dashboard statistics, and optionally **Undo** via the toast notification.
4. **Reset Sample Data**: Click **Reset Sample Data** in the header and confirm in the dialog to restore the 10 initial items.

## Manual Testing (OFED Step 3)

See [TESTING.md](TESTING.md) for the manual feature checklist, 10-sample-item verification list, 3 classmate test scenarios, feedback recording template, bugs/fixes log, and evidence collection guide.

## Running Automated Unit Tests

Requires Node.js (v18+ recommended):

```bash
node --test tests/unit.test.js tests/ui.test.js
```

## Limitations

- **Client-Side Persistence Only**: Data is stored in the browser's `localStorage` (`campus_lost_found_items_v1`). Items are local to the current browser profile and device and are not shared across different users or devices without adding a backend API and database.
- **No User Authentication**: Anyone using the local browser session can mark any item as returned or reset sample data.
- **No Image Uploads**: Listings are text-based to keep storage lightweight within `localStorage` limits.
- **Email Client Dependency**: Clicking a contact email opens the user's configured `mailto:` email client rather than sending an in-app message.
