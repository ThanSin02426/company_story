# Company story

A one-page, fictional company report for the FileSure engineering assignment. An owner can read the latest result, compare financial years and inspect the actual filings behind a warning. This independent concept has no affiliation with FileSure.

## Run locally

Use Node.js 24 LTS and npm. Run these commands from the directory containing package.json.

```sh
npm ci
npm test
npm run build
npm run dev
```

Open the local address printed by Vite. The example appears automatically. The dev-only page at `/qa.html` shows the report in several iframe widths and checks for overflow. Use `npm run preview` after a production build to serve the static output locally.

| Command | Purpose |
| --- | --- |
| npm run typecheck | Strict TypeScript checks for app and tests |
| npm test | Node test runner with tsx, including DOM interaction tests |
| npm run build | Type check and build a relative-path site in dist |
| npm run offline | Also produce Company-story.html with the sample, fonts, styles, code and notices embedded |
| npm run fixtures | Generate stress and error cases under fixtures for Open JSON |
| node scripts/notices.mjs | Refresh bundled dependency and font notices after dependency changes |

The hosted build fetches `public/filings.json` as a same-origin asset via Vite’s base URL at runtime. Use an HTTP server for dist. The self-contained HTML is a separate convenience build. Open JSON reads a local file through File.text(), in memory only. Reset to sample restores the original. Original JSON downloads the complete input. No analytics, keys, external fonts, inference, upload service or backend are involved.

## One-minute walkthrough

1. Read the fixed result and the unit caution. FY 2024–25 reports ₹11.25 crore revenue and ₹1.02 crore profit, rounded for display.
2. Hover or select FY24, meaning the financial year ending in 2024. Both charts mark the recorded values. View filings shows S1239 with the original lakhs and the exact conversion. The introduction also links straight to this record.
3. Select FY21. Both series break. Two director filings remain visible. Switch to Table for exact rupees, then use the timeline or data notes to inspect a source.
4. Use Tab to reach the year picker. Arrow keys or the native select control change the pinned year. The adjacent buttons work by touch, mouse or keyboard. The timeline’s year and headline select the same year. Use Back to financials when ready to move.

## What informed the design

**Observed on [FileSure](https://www.filesure.in/).** I inspected the desktop homepage and public Reliance demo in Chrome, starting at Overview and moving through Financials, Profit and loss and Charts. The white header, purple mark, faint plus pattern, light colour wash, tight tabs and right-aligned statement amounts were visible. Computed active-tab styles included Geist 14/20, 12 px horizontal padding, 6 px corners, #864D94 on #F6EFF8. Keyboard navigation exposed a 2 px purple outline. I observed 150 ms background/shadow changes and 200 ms opacity with 320 ms transforms on the page. Hovering a year coordinated a band, outlined points and amount changes across the four charts. I did not independently verify the reference site at a narrow width. Numeric palette and timing details beyond these observations came from the brief.

**Design review.** Ran the [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) design-system search from the uipro-cli 2.2.3 distribution for an Indian company filings report. Follow-up searches covered time series, keyboard access, non-colour cues, mobile tables and motion. The single reading column, obvious focus, line charts and mobile table reflow were useful. FileSure’s light product view and Geist took precedence over the suggested dark theme, IBM Plex Sans and marketing calls to action.

**Adaptation.** The lead stays fixed during exploration. The desktop plots share one frame, a common year axis and one selection. Their vertical scales differ so losses remain legible. Numeric axes include zero. Straight segments stop at absent accounts. Fills close to zero. A warning triangle sits above the unusual point without shifting it. The gap has a dashed line and a text label. The phone layout stacks plots and reflows exact amounts into labelled rows. A shared picker remains available if a year column is too small to target confidently. Disclosure motion is brief. Reduced motion disables transition, animation and smooth scrolling.

## Code map

| File | Responsibility |
| --- | --- |
| src/data/format.ts | UTC date checks, exact paise conversion, INR and year formatting |
| src/data/validate.ts | Parse the envelope, validate forms, group dates, preserve raw data and row numbers, compare normalised fields |
| src/data/model.ts | Sort, resolve duplicates and revisions, assemble years, identify gaps, unusual units and loan chronology, calculate comparisons |
| src/data/story.ts | Generate the introduction, headlines, event summaries and selected-year text |
| src/data/plot.ts | Horizontal geometry, pointer mapping and gap label rules |
| src/components/Plot.tsx | Independent scales, SVG segments, points, markers and textual summaries |
| src/components/Financials.tsx | Transient hover, persistent selection, year picker, table and evidence |
| src/components/Evidence.tsx | Paginated rows, decisions, original units and optional JSON |
| src/main.tsx | Loading, recovery, shared selection, timeline, navigation, notes and file actions |
| tests | Numerical regression, edge cases, DOM behaviour, contrast and reduced-motion rules |

The app reads a company object with a filings array. The sample defines the expected field names. No sample IDs, company names or financial series are embedded in rendering code. A missing name falls back to “Unnamed company”. Unknown forms and invalid records stay available in the evidence. A malformed file or wrong root displays a recovery action.

## Reconciliation and limits

- The supplied file has 19 rows, 18 distinct IDs and eight included annual accounts over nine years. Row numbers are one-based positions in the input. The full file preserves its original order. Evidence is sorted by calendar date, with deterministic tie breaks for display only.
- Dates accept strict YYYY-MM-DD and DD/MM/YYYY. Accounts and returns require a declared YYYY-YY period. Other forms without one use the filing date’s April–March year. Filing dates cannot establish effective dates. January 2021 accounts belong to FY 2019–20.
- Rupees, lakhs and crores use factors 1, 100000 and 10000000. Fields ending in _inr are rupees already. Decimal digits are scaled to integer paise. Unsafe paise values, unknown units and fractions smaller than one paisa are excluded. Input numbers must be representable by the browser’s JSON number parser. Preserve high-precision source documents separately. Compact amounts round only for display. The table provides exact INR. Profit is the field supplied, with no tax classification.
- S1081 has equivalent dates written two ways. Normalised fields match, so only one record contributes. Conflicting versions sharing an ID are excluded and surfaced. Multiple accounts need a strictly later filing marked Revised. FY 2021–22 uses S1171 at ₹412.9 lakh revenue and ₹29.8 lakh profit, replacing S1166 at ₹402.9 lakh and ₹31.5 lakh. Both remain inspectable. Ambiguous competing or invalid accounts withhold that year’s pair.
- FY 2020–21 has no accounts in this file. Both board changes were filed on 2 Dec 2020. Their order is unknown. The file cannot establish a compliance failure.
- S1190 predates S1102. A lender and amount match is only a review signal. The absence of a shared loan identifier leaves both the relationship and balance unresolved.
- A positive revenue below one tenth of each adjacent positive year triggers review. S1239 retains ₹8.91 lakh and ₹0.77 lakh. Check the source unit before comparing either neighbouring interval. Revenue change is 100 × (current − previous) / previous for consecutive, usable, unflagged years with a positive base and nonnegative current revenue. Profit sign changes use words. No profit margin or growth from a negative base is implied.
- The available returns show two shareholders and later five. They do not date a transfer. The model makes no inference about cause, industry, current status or completeness of annual returns.
- The parser supports start years 1800–2199 and bounds the report at the latest 100 years. Longer ranges trigger a warning. Timeline groups load 12 at a time and evidence uses five rows per page. Event summaries are selective. Use the evidence for all records. The entire file is parsed in memory. It is intended for this schema and modest local files. Very dense histories are easier to navigate in the table.

## Verification and actual corrections

Tested with Node 24.24.0, TypeScript, Vite and Chrome. The suite checks all nine exact revenue/profit pairs, both input date formats, sorting, duplicate and revision conflicts, chart/table parity, hover restoration, synthetic touch selection, evidence focus, long names, 10,000 records, zeroes, losses, empty inputs, bad shapes, malformed JSON and unsupported fields. The bundled data was compared byte for byte with the supplied JSON.

Chrome screenshots were inspected at 320, 390, 768, 1024 and 1440 px iframe widths, including the flagged year. Content and scroll widths matched on all five. Chrome used 15 px for its scrollbar. Also checked a 640 px frame magnified 2× as a reflow proxy, keyboard selection and visible focus, mouse hover/leave, click pinning, original units, disclosure close, pagination, chart/table switching, the local production path on reload and the standalone bundle served locally. Contrast tests cover key text/surface and series/fill pairs. Tests inspect the reduced-motion CSS and dispatch simulated touch events. Native browser zoom at 200%, a physical touchscreen, OS-level reduced motion, screen readers, Safari and Firefox still need direct device checks. Public links have not been created or tested.

**AI mistake found during review.** The first plot implementation hid “No accounts” whenever a year column was narrower than 27 px. A 320 px Chrome screenshot showed a bare dashed line in FY21. Selecting the same year at desktop width repeated the label in a floating readout. I changed the threshold to fit the rotated label, made a selected gap explicit, and moved actual amounts into the chart headings. The 320 px retest showed the label and no overflow. See the narrow-width geometry test in tests/report.test.ts and the two-label and two-segment assertions in tests/components.test.tsx. This was found by the assistant during the build.

**Precision correction.** The first review note rounded the revised and original revenues to ₹4.13 crore and ₹4.03 crore, making the exact changes harder to audit. The evidence still had the original amounts. The final note retains ₹412.9 lakh and ₹402.9 lakh and their matching profit values. The test named “the review note retains the original precision in lakhs” checks all four amounts.

**Tooling correction.** The tsx CLI attempted to create a local IPC socket that this environment denied. Running Node’s test runner with the tsx import hook worked and is now the npm test command.

## Publish from the intended GitHub account

No deployment or repository is created by installing, testing or building. Use [GitHub Pages from a branch](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) for a public repository. The following commands assume a fresh unpacked folder, Git with a configured author and the [GitHub CLI](https://cli.github.com/manual/gh_repo_create). Log in interactively and confirm the correct account before publishing. Choose an unused repository name if necessary.

```sh
npm ci
npm test
npm run build -- --outDir docs
touch docs/.nojekyll
git init -b main
git add .gitignore .prettierrc README.md index.html qa.html package.json package-lock.json tsconfig.json src tests public scripts docs
git status --short
git commit -m "Build a traceable company story from fictional filings"
gh auth login
gh auth status
gh repo create filesure-company-story --public --source=. --remote=origin --push
```

Open the repository’s Settings, then Pages. Under Build and deployment select Deploy from a branch. Choose main and /docs and save. Wait for the deployment and use the URL GitHub displays. After changes rebuild docs, recreate docs/.nojekyll and commit the updated assets. Vite uses relative paths so the page works under a repository subpath.

Verify the repository and live site in a signed-out private window. Hard refresh. Check that the JavaScript, CSS, fonts and filings.json load successfully. Verify the first result, FY24 evidence, FY21 gap and the table on a phone. Share only the actual verified URLs. Keep login credentials, personal exports and private files outside the repository.
