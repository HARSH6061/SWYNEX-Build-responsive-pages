# Swynex Web Development Internship — Task 01: Build Responsive Pages

> **Live Demo (GitHub Pages):** https://harsh6061.github.io/SWYNEX-Build-responsive-pages/pages/index.html  
> **Synthetic Practice Data Notice:** This repository is a simulated service booking website project created for Swynex Technologies Curriculum V2 / Task 01. All 24 service records and all validation fixtures are **fictional / synthetic**. No real clients, accounts, credentials, or production systems are used.

---

## 1. Project Purpose
Convert the supplied 24-record service booking dataset (`input/practice-data.csv` and `input/mock-input.json`) into **accessible, responsive web pages** while preserving original inputs untouched, documenting assumptions before modifications, preventing silent defaults on missing values, and proving behavior with reproducible validation evidence.

---

## 2. Repository Structure

```text
SWYNEX-Build-responsive-pages/
├── input/                                 # Untouched original files supplied by Swynex
│   ├── practice-data.csv                  # 24 fictional records, 5 fields (unmodified)
│   ├── data-dictionary.csv                # Field definitions & units (unmodified)
│   └── mock-input.json                    # JSON mirror of practice-data.csv (unmodified)
├── working/                               # Assumptions, working copy & synthetic test fixtures
│   ├── assumptions.md                     # Input assumptions recorded before edits
│   ├── data-changes.md                    # Explicit log of data handling/changes
│   ├── services-working.json              # Separate working copy with synthetic metadata wrapper
│   └── test-cases/
│       ├── T02-empty-input.json           # Synthetic empty array ([]) for T02a
│       ├── T02-missing-field.json         # Synthetic missing-field records for T02b
│       └── T03-constraint-violation.json  # Synthetic invalid records for T03
├── pages/                                 # Deliverable web pages (zero build dependencies)
│   ├── index.html                         # Main responsive & accessible service catalog
│   ├── service.html                       # Individual service detail & simulated booking page
│   ├── styles.css                         # WCAG AA high-contrast responsive stylesheet
│   ├── validator.js                       # CSV/JSON parser, schema validator & embedded fallback
│   └── app.js                             # Interactive filter, sort, view toggle & alert UI
├── tests/
│   └── validate.mjs                       # Zero-dependency Node automated validation suite
├── validation/
│   ├── validation-template.csv            # Completed validation table (T01–T05)
│   ├── verification-log.txt               # Headless Edge browser verification log
│   └── screenshots/                       # Visual evidence for T01–T05
│       ├── T01-normal-desktop.png
│       ├── T01-table-view.png
│       ├── T02a-empty-input.png
│       ├── T02b-missing-field.png
│       ├── T03-constraint-violation.png
│       ├── T04-mobile-375px.png
│       ├── T04-tablet-768px.png
│       └── T05-detail-page.png
└── README.md
```

---

## 3. Original-to-Output Workflow

```text
input/practice-data.csv (untouched, 24 rows, 5 fields)
  └──► working/assumptions.md + working/services-working.json (rules documented first)
         └──► pages/validator.js (schema validation: unique ID, >0 min, >=0 price, 24h HH:MM)
                └──► pages/app.js + pages/styles.css
                       └──► pages/index.html & pages/service.html (Card View, Table View, Detail View)
```

1. **Preserve Originals:** `input/practice-data.csv`, `input/data-dictionary.csv`, and `input/mock-input.json` remain untouched.
2. **Document First:** Assumptions and field rules are recorded in `working/assumptions.md` before building UI logic.
3. **Validate & Render:** `pages/validator.js` checks every record against documented constraints, flags missing values without inventing defaults, rejects invalid records with explicit error messages, and passes accepted records to `pages/index.html` and `pages/service.html`.
4. **Local + Server Compatibility:** Over HTTP (`http://localhost`), `app.js` fetches `../input/mock-input.json` and `../working/test-cases/*.json` directly; when opened via `file://` (where browser CORS blocks `fetch`), it falls back to the verified mirror in `validator.js` and also supports uploading any `.csv` or `.json` file directly in the browser.

---

## 4. Tools & Environment
- **Frontend:** Semantic HTML5, CSS3 (Grid/Flexbox, responsive media queries, `:focus-visible`, `prefers-reduced-motion`), Vanilla ES6 JavaScript (zero external packages or build steps required).
- **Automated Testing:** Node.js (`v24.22.1`) built-in `node:assert` (`tests/validate.mjs`).
- **Browser Verification:** Microsoft Edge Headless (`1280x900`, `768x1024`, `375x812`) via Chrome DevTools Protocol.

---

## 5. How to Run & Reproduce

### Option A: Quickest Local Viewing (Any Browser)
Open `pages/index.html` directly in your browser. Use the **Load Test Dataset** dropdown (`T01`, `T02a`, `T02b`, `T03`) or **Upload Custom CSV / JSON File** to test any input.

### Option B: Recommended Local HTTP Server (Live `fetch()` of JSON Files)
From the repository root:
```bash
npx serve .
```
*(or `python -m http.server 8000`)*  
Then open `http://localhost:8000/pages/index.html` (adjust port if using `serve`).

### Option C: Run Automated Validation Tests
```bash
node tests/validate.mjs
```
Expected output: `4/4 automated validation suites passed.` (`T01`, `T02a`, `T02b`, `T03`).

---

## 6. Input Assumptions (Summary)
Full details are in [`working/assumptions.md`](working/assumptions.md):
- **Synthetic Data Only:** All records are fictional practice values.
- **`service_id` as Text Key:** Preserved verbatim (`SERVICE-0001`–`SERVICE-0024`) and enforced as unique because `name` repeats (`Sample A`, `Sample B`, `Sample C`).
- **`duration_min`:** Interpreted in minutes (`min`); must be `> 0`.
- **`price`:** Must be `>= 0`; **currency is unspecified** in the source dictionary, so no currency symbol is invented (`currency unspecified` is shown explicitly).
- **`available_slot`:** Strict 24-hour `HH:MM` format (`00:00`–`23:59`); **timezone is unspecified**.
- **No Silent Defaults:** Missing fields are rendered as `Not provided (missing)` with a visible `Warning:` badge rather than silently converting blanks to `0`.

---

## 7. Data Changes Made
Full details are in [`working/data-changes.md`](working/data-changes.md):
- **Original input files:** **0 changes** made to `input/practice-data.csv`, `input/data-dictionary.csv`, or `input/mock-input.json`.
- **Working copy:** Created `working/services-working.json` mirroring all 24 records with a synthetic metadata wrapper.
- **Synthetic test inputs:** Created `working/test-cases/T02-empty-input.json`, `T02-missing-field.json`, and `T03-constraint-violation.json` solely for validation testing, because the supplied 24 records contain no blanks or invalid values.

---

## 8. Accessibility & Responsive Highlights
- `<html lang="en">`, unique `<title>` per page, skip-to-content link, semantic `<header>`, `<nav>`, `<main>`, `<footer>`, and strict `<h1>`–`<h3>` hierarchy.
- Dual views on `index.html`: responsive **Card View** (1 col on mobile `375px`, 2 cols on tablet `768px`, 3–4 cols on desktop `1280px`) and **Accessible Table View** (`<caption>`, `<th scope="col">`, `<th scope="row">`, horizontal scroll container).
- High-contrast palette, `44px` minimum touch/click targets, visible `:focus-visible` outlines, `aria-live` status updates, and icon/text prefixes (`Warning:`, `Error:`) so meaning never relies on color alone.

---

## 9. Limitations
1. **Unspecified Currency & Timezone:** Source files do not state currency for `price` or timezone for `available_slot`.
2. **Limited Sample Variety:** Only 3 service names (`Sample A`, `Sample B`, `Sample C`) and 3 time slots (`09:00`, `11:00`, `15:30`) exist in the 24 supplied records.
3. **Simulated Booking Only:** `pages/service.html` demonstrates an accessible confirmation state without persistent storage, authentication, or a backend API.

---

## 10. Validation Summary (`validation/validation-template.csv`)
| Test ID | Test Case | Result | Evidence |
|---|---|---|---|
| `T01` | Normal input (24 records, Card & Table views) | **PASS** | `validation/screenshots/T01-normal-desktop.png`, `T01-table-view.png` |
| `T02` | Missing or empty input (`T02a` empty, `T02b` blank fields) | **PASS** | `validation/screenshots/T02a-empty-input.png`, `T02b-missing-field.png` |
| `T03` | Constraint violation (duplicate ID, `-15` min, `25:99` slot, `-75` price) | **PASS** | `validation/screenshots/T03-constraint-violation.png` |
| `T04` | Responsive viewports (`375px`, `768px`, `1280px`) | **PASS** | `validation/screenshots/T04-mobile-375px.png`, `T04-tablet-768px.png` |
| `T05` | Accessibility & detail page simulated booking (`SERVICE-0001`) | **PASS** | `validation/screenshots/T05-detail-page.png` |
