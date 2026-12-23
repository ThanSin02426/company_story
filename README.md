# Company story

[Live demo](https://company-story-mocha.vercel.app/) · [Source](https://github.com/ThanSin02426/company_story)

Open a local JSON file or choose **Explore a sample report**. The first visit and every reload start on the upload page. The fictional company only appears on request.

![Desktop upload page](screenshots/FileSure-Landing-v4.jpg)

![Three 390 px Chrome views showing upload, the optional example and the linked financial charts](screenshots/FileSure-Mobile-v4.jpg)

An owner can read the latest result, compare financial years and inspect the actual filings behind a warning. This independent concept has no affiliation with FileSure.

## Run locally

Use Node.js 24 LTS (24.15 or later in that release line) and npm. The test tools also support Node 22.22.2 or later in the 22.x line. Run these commands from the directory containing package.json.

```sh
npm ci
npm test
npm run build
npm run dev
```

Open the local address printed by Vite. Choose **Upload JSON**, drop a single file onto the upload area, or open the sample. **Close report** clears the current report and returns to the upload screen. Run `npm run fixtures` before using the import shortcuts on the local test page. The dev-only page at `/qa.html` shows the report in several iframe widths and checks for overflow. Use `npm run preview` after a production build to serve the static output locally.

| Command | Purpose |
| --- | --- |
| npm run typecheck | Strict TypeScript checks for app and tests |
| npm test | Node test runner with tsx, including DOM interaction tests |
| npm run build | Type check and build a relative-path site in dist |
| npm run offline | Also produce Company-story.html with the sample, fonts, styles, code and notices embedded |
| npm run fixtures | Generate stress and error cases under fixtures for Upload JSON |
| node scripts/notices.mjs | Refresh bundled dependency and font notices after dependency changes |

Only an explicit sample or reset action in the hosted build fetches `public/filings.json` as a same-origin asset via Vite’s base URL at runtime. Use an HTTP server for dist. The self-contained HTML is a separate convenience build. The Upload JSON button in the header reads a local file through File.text(), in memory only. A failed import leaves the last valid report in place. Reset to sample beside the selected filename restores the original. Original JSON downloads the complete input. No analytics, keys, external fonts, inference, upload service or backend are involved.

## Test other files

Use **Download template** at the bottom of the upload screen for a one-year example. The format help shows the same JSON. Run `npm run fixtures` to create local examples under `fixtures/`. Choose the files using the upload button. These test files are separate from the production build.

| File | Expected result |
| --- | --- |
| TEST01.json | Exclude the unsupported 2199 filing. Retain nine years and eight annual accounts. See Data notes for the rejected record. |
| TEST02.json | FY 2020–21 includes both director changes and the ₹1 lakh allotment. There is still no annual account for that year. |
| empty.json | A single recovery screen with no charts or data notes |
| malformed.json | An error and the last working report, if there was one |
| volume.json | Ten thousand rows. Open evidence and filter by ID, form or original row number. |
| reversed.json | Unchanged financial results after reordering the rows |
| zero.json | Zero revenue, a break-even result and no division by zero |

## Read the sample in a minute

1. Choose **Explore a sample report** and read the fixed result and the unit caution. FY 2024–25 reports ₹11.25 crore revenue and ₹1.02 crore profit, rounded for display.
2. Hover or select FY24, meaning the financial year ending in 2024. Both charts mark the recorded values. View filings shows S1239 with the original lakhs and the exact conversion. The introduction also links straight to this record.
3. Select FY21. Both series break. Two director filings remain visible. Switch to Table for exact rupees, then use the timeline or data notes to inspect a source.
4. Use Tab to reach the year picker. Arrow keys or the native select control change the pinned year. The adjacent buttons work by touch, mouse or keyboard. The timeline’s year and headline select the same year. Use Back to financials when ready to move.

## What informed the design

**Observed on [FileSure](https://www.filesure.in/).** I inspected the desktop homepage and public Reliance demo in Chrome, starting at Overview and moving through Financials, Profit and loss and Charts. The white header, purple mark, faint plus pattern, light colour wash, tight tabs and right-aligned statement amounts were visible. Computed active-tab styles included Geist 14/20, 12 px horizontal padding, 6 px corners, #864D94 on #F6EFF8. Keyboard navigation exposed a 2 px purple outline. I observed 150 ms background/shadow changes and 200 ms opacity with 320 ms transforms on the page. Hovering a year coordinated a band, outlined points and amount changes across the four charts. I did not independently verify the reference site at a narrow width. Numeric palette and timing details beyond these observations came from the brief.

**Design review.** Ran the [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) design-system search from the uipro-cli 2.2.3 distribution for an Indian company filings report. Follow-up searches covered time series, keyboard access, non-colour cues, mobile tables and motion. The single reading column, obvious focus, line charts and mobile table reflow were useful. FileSure’s light product view and Geist took precedence over the suggested dark theme, IBM Plex Sans and marketing calls to action.

**Adaptation.** The lead stays fixed during exploration. The desktop plots share one frame, a common year axis and one selection. Their vertical scales differ so losses remain legible. Numeric axes include zero. Straight segments stop at absent accounts. Fills close to zero. A warning triangle sits above the unusual point without shifting it. The gap has a dashed line and a text label. The phone layout stacks plots and reflows exact amounts into labelled rows. A shared picker remains available if a year column is too small to target confidently. Disclosure motion is brief. Reduced motion disables transition, animation and smooth scrolling.

## Architecture

One local import pipeline reads the selected file, validates its shape and builds an immutable-by-convention report. The charts, table, timeline, evidence and data notes read that same report. A pinned year is shared across sections. A pointer preview stays local to the charts. Only a fully parsed replacement can replace the current report.

The upload screen uses a 40 px plus grid and a pointer highlight inspired by [FileSure](https://www.filesure.in/). The footer takes inspiration from the typographic boundary at [Content Architecture](https://www.contentarchitecture.dev/). Two canvases draw the same seeded pattern of symbols. A masked layer responds to the pointer without a continuous animation loop. The artwork does not encode financial data. Touch and reduced-motion users see a static edge.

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
| src/components/Landing.tsx and src/data/starter.ts | File selection, local drop target, schema example and empty state |
| src/components/Layout.tsx and src/components/PaperEdge.tsx | Header, report actions, template download and footer |
| src/components/ReportMotion.tsx | Shared cursor highlight and interruptible report changes |
| src/components/Evidence.tsx and src/components/NoteIndex.tsx | Local filtering, five-row pages, filing shortcuts, original units and raw JSON |
| src/main.tsx and src/App.tsx | Bootstrap, loading, recovery, shared selection, timeline, navigation, notes and file actions |
| src/data/import.ts | Local read limits, JSON structure checks and safe download names |
| src/components/Motion.tsx | Measured view changes and accessible evidence panels |
| tests | Numerical regression, edge cases, DOM behaviour, contrast and reduced-motion rules |

The app reads a company object with a filings array. The sample defines the expected field names. No sample IDs, company names or financial series are embedded in rendering code. A missing name falls back to “Unnamed company”. Unknown forms and invalid records stay available in the evidence. A malformed file or wrong root displays a recovery action.

## Reconciliation and limits

- The supplied file has 19 rows, 18 distinct IDs and eight included annual accounts over nine years. Row numbers are one-based positions in the input. The full file preserves its original order. Evidence is sorted by calendar date, with deterministic tie breaks for display only.
- Dates accept strict YYYY-MM-DD and DD/MM/YYYY. Accounts and returns require a declared YYYY-YY period. Other forms without one use the filing date’s April–March year. Filing dates cannot establish effective dates. January 2021 accounts belong to FY 2019–20.
- Rupees, lakhs and crores use factors 1, 100000 and 10000000. Fields ending in _inr are rupees already. Decimal digits are scaled to integer paise. Unsafe paise values, unknown units and fractions smaller than one paisa are excluded. Input numbers must be representable by the browser’s JSON number parser. Preserve high-precision source documents separately. Compact amounts round only for display. The table provides exact INR. Profit is the field supplied, with no tax classification.
- S1081 has equivalent dates written two ways. Normalised fields match, so only one record contributes. Conflicting versions sharing an ID are excluded and surfaced. Multiple accounts need a strictly later filing marked Revised. FY 2021–22 uses S1171 at ₹412.9 lakh revenue and ₹29.8 lakh profit, replacing S1166 at ₹402.9 lakh and ₹31.5 lakh. Both remain inspectable. Ambiguous competing or invalid accounts withhold that year’s pair.
- FY 2020–21 has no accounts in this file. Both board changes were filed on 2 Dec 2020. Their order is unknown. The file cannot establish a compliance failure.
- S1190 predates S1102. A lender and amount match is only a review signal. The absence of a shared loan identifier leaves both the relationship and balance unresolved.
- A positive revenue below one tenth of each adjacent positive year triggers review. S1239 retains ₹8.91 lakh and ₹0.77 lakh. Check the source unit before comparing either neighbouring interval. Revenue change is 100 × (current − previous) / previous for consecutive, usable, unflagged years with a positive base and nonnegative current revenue. Profit sign changes use words. Percentage profit changes require two positive profits and comparable years. Profit margin is 100 × profit / revenue, calculated from integer paise and rounded to two decimal places. A flagged unit, absent account or nonpositive revenue suppresses the margin. The sample’s latest margin is 9.10%.
- The available returns show two shareholders and later five. They do not date a transfer. The model makes no inference about cause, industry, current status or completeness of annual returns.
- The parser supports start years 1800–2199 and bounds the report at the latest 100 years anchored by eligible rows. Excluded records stay accessible via Data notes. Longer ranges trigger a warning. Timeline groups load 12 at a time and evidence uses five rows per page. Event summaries are selective. Use the evidence for all records. The entire file is parsed in memory. It is intended for this schema and modest local files. Very dense histories are easier to navigate in the table.

## Verification and actual corrections

Tested with Node 24.24.0, TypeScript, Vite and Chrome. The suite checks all nine exact revenue/profit pairs, both input date formats, sorting, duplicate and revision conflicts, chart/table parity, hover restoration, synthetic touch selection, evidence focus, long names, 10,000 records, zeroes, losses, empty inputs, bad shapes, malformed JSON and unsupported fields. The bundled data was compared byte for byte with the supplied JSON.

Chrome screenshots were inspected at 320, 390, 768, 1024 and 1440 px iframe widths, including the flagged year. Content and scroll widths matched on all five. Chrome used 15 px for its scrollbar. Also checked a 640 px frame magnified 2× as a reflow proxy, keyboard selection and visible focus, mouse hover/leave, click pinning, original units, disclosure close, pagination, chart/table switching, the local production path on reload and the standalone bundle served locally. Contrast tests cover key text/surface and series/fill pairs. Tests inspect the reduced-motion CSS and dispatch simulated touch events. Native browser zoom at 200%, a physical touchscreen, OS-level reduced motion, screen readers, Safari and Firefox still need direct device checks.

**AI mistake found during review.** The first plot implementation hid “No accounts” whenever a year column was narrower than 27 px. A 320 px Chrome screenshot showed a bare dashed line in FY21. Selecting the same year at desktop width repeated the label in a floating readout. I changed the threshold to fit the rotated label, made a selected gap explicit, and moved actual amounts into the chart headings. The 320 px retest showed the label and no overflow. See the narrow-width geometry test in tests/report.test.ts and the two-label and two-segment assertions in tests/components.test.tsx. This was found by the assistant during the build.

**Precision correction.** The first review note rounded the revised and original revenues to ₹4.13 crore and ₹4.03 crore, making the exact changes harder to audit. The evidence still had the original amounts. The final note retains ₹412.9 lakh and ₹402.9 lakh and their matching profit values. The test named “the review note retains the original precision in lakhs” checks all four amounts.

**Tooling correction.** The tsx CLI attempted to create a local IPC socket that this environment denied. Running Node’s test runner with the tsx import hook worked and is now the npm test command.

**Audit regressions.** The supplied review identified two failures. I reproduced both before applying fixes. An unsupported form dated 2199-06-15 shifted the first year to 2100, creating 100 years and hiding all eight accounts. Only eligible rows now set the bounds. In a second case the special board-change sentence erased an additional ₹1 lakh share issue. Paired director and loan events now consume only their own rows. Remaining event types are summarised independently. The previously flagged unit branch also retains other events. See the two audit tests in tests/report.test.ts and the TEST01 and TEST02 fixtures.

**Evidence navigation.** The old left column went blank when long evidence opened. A sticky index now links to the notes and the current five-row page on large displays. On smaller screens the evidence flows directly below the note. In the first version, searching a second note could leave the first note highlighted when both were visible. The active index now considers the focused control. I confirmed that filtering the 10,000-row test file to R2025 showed one match and a single matching shortcut to row 14.

**Other corrections.** A large allotment file repeated the same sentence three times. Eligible issues are now summed with integer arithmetic while every underlying filing remains available. Shortening a board-change detail lost the filing date. A test caught the omission and the date was restored. Only the report remounts when a validated replacement is ready. A generation counter prevents a slower earlier selection from overwriting it.

**Current browser checks.** I checked the upload page at 320, 390, 768, 1024 and 1440 px, the mobile and desktop sample, opening and closing reports, the two audit fixtures, an empty file, a malformed file after a valid import, a long filename, a 10,000-row file and reset. The development harness sends synthetic file selections through the ordinary change handler. The unit tests also cover file drops, source ID collisions, cancellation, local-only reads and download contents. The device limitations above still apply.

## Security and privacy

- The original lockfile produced three high findings from one test dependency chain. [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84) affected parse5 7.3.0. Updating jsdom and its types resolves both paths to parse5 8.1.1. The original production-only audit was clean. Both full and production audits reported zero findings after this change. Registry findings can change. This dependency and code review cannot guarantee the absence of vulnerabilities.
- Local JSON stays in browser memory. The page renders imported names and values as text. It uses a generic page title for local reports, limits file size to 20 MiB before reading, checks up to 100,000 filing rows and accepts at most 40 nested container levels. These limits reduce accidental resource exhaustion. JSON parsing still runs on the main thread and a very large or pathological file can slow a device. The five-row evidence pages expand raw JSON on demand. The download uses a sanitised .json filename. Avoid using private company files for public demos.
- Vercel serves the static dist folder. The provided vercel.json limits scripts, styles, fonts and requests to this origin and permits embedded image data for the pattern. It also disables framing, MIME sniffing, referrer transmission and several unused capabilities. No inline styles or third-party scripts are required in production. The offline HTML embeds its own scripts and fonts and is for local review. The Vercel response headers apply only on Vercel. The local test page and generated fixtures are excluded from the production build.

## Publish an update

Use the existing [GitHub repository](https://github.com/ThanSin02426/company_story) and [Vercel site](https://company-story-mocha.vercel.app/). In the Vercel project check that the Git repository is linked, main is the production branch, the root is the repository root and Node 24.x is selected. The Vite build uses npm ci, npm run build and dist. No secrets or environment variables are needed.

Run the following from the project root before committing changes.

```sh
npm ci
npm audit
npm audit --omit=dev
npm test
npm run build
```

The repository also tracks a separate GitHub Pages copy. To refresh it after future UI changes, run `npm run build -- --outDir docs`, then `touch docs/.nojekyll` and stage the changed docs files with the source. Vercel builds from the source independently.

After pushing main, check the latest deployment against the new commit. In a signed-out window hard refresh the report, inspect the response headers and confirm the fonts and scripts load, then explicitly open the sample. Open the FY24 evidence, select FY21, compare the table with the graphs and try Upload JSON and Reset to sample. Verify the private test file never appears in a network request. Keep credentials, exports and personal files out of commits.

```sh
curl -fsSI https://company-story-mocha.vercel.app/ | grep -Ei 'content-security-policy|x-content-type-options|x-frame-options|referrer-policy|permissions-policy'
```
