# Company story

A one-page, fictional company report for the FileSure engineering assignment. An owner can read the latest result, compare financial years and inspect the actual filings behind a warning. This independent concept has no affiliation with FileSure.

## Run locally

Use Node.js 24 LTS (24.15 or later in that release line) and npm. The test tools also support Node 22.22.2 or later in the 22.x line. Run these commands from the directory containing package.json.

```sh
npm ci
npm test
npm run build
npm run dev
```

Open the local address printed by Vite. The example appears automatically. Run `npm run fixtures` before using the import shortcuts on the local test page. The dev-only page at `/qa.html` shows the report in several iframe widths and checks for overflow. Use `npm run preview` after a production build to serve the static output locally.

| Command | Purpose |
| --- | --- |
| npm run typecheck | Strict TypeScript checks for app and tests |
| npm test | Node test runner with tsx, including DOM interaction tests |
| npm run build | Type check and build a relative-path site in dist |
| npm run offline | Also produce Company-story.html with the sample, fonts, styles, code and notices embedded |
| npm run fixtures | Generate stress and error cases under fixtures for Upload JSON |
| node scripts/notices.mjs | Refresh bundled dependency and font notices after dependency changes |

The hosted build fetches `public/filings.json` as a same-origin asset via Vite’s base URL at runtime. Use an HTTP server for dist. The self-contained HTML is a separate convenience build. The Upload JSON button in the header reads a local file through File.text(), in memory only. A failed import leaves the last valid report in place. Reset to sample beside the selected filename restores the original. Original JSON downloads the complete input. No analytics, keys, external fonts, inference, upload service or backend are involved.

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
- A positive revenue below one tenth of each adjacent positive year triggers review. S1239 retains ₹8.91 lakh and ₹0.77 lakh. Check the source unit before comparing either neighbouring interval. Revenue change is 100 × (current − previous) / previous for consecutive, usable, unflagged years with a positive base and nonnegative current revenue. Profit sign changes use words. No profit margin or growth from a negative base is implied.
- The available returns show two shareholders and later five. They do not date a transfer. The model makes no inference about cause, industry, current status or completeness of annual returns.
- The parser supports start years 1800–2199 and bounds the report at the latest 100 years. Longer ranges trigger a warning. Timeline groups load 12 at a time and evidence uses five rows per page. Event summaries are selective. Use the evidence for all records. The entire file is parsed in memory. It is intended for this schema and modest local files. Very dense histories are easier to navigate in the table.

## Verification and actual corrections

Tested with Node 24.24.0, TypeScript, Vite and Chrome. The suite checks all nine exact revenue/profit pairs, both input date formats, sorting, duplicate and revision conflicts, chart/table parity, hover restoration, synthetic touch selection, evidence focus, long names, 10,000 records, zeroes, losses, empty inputs, bad shapes, malformed JSON and unsupported fields. The bundled data was compared byte for byte with the supplied JSON.

Chrome screenshots were inspected at 320, 390, 768, 1024 and 1440 px iframe widths, including the flagged year. Content and scroll widths matched on all five. Chrome used 15 px for its scrollbar. Also checked a 640 px frame magnified 2× as a reflow proxy, keyboard selection and visible focus, mouse hover/leave, click pinning, original units, disclosure close, pagination, chart/table switching, the local production path on reload and the standalone bundle served locally. Contrast tests cover key text/surface and series/fill pairs. Tests inspect the reduced-motion CSS and dispatch simulated touch events. Native browser zoom at 200%, a physical touchscreen, OS-level reduced motion, screen readers, Safari and Firefox still need direct device checks. The live site was checked before this update. The new version still needs deployment and a signed-out production check.

**AI mistake found during review.** The first plot implementation hid “No accounts” whenever a year column was narrower than 27 px. A 320 px Chrome screenshot showed a bare dashed line in FY21. Selecting the same year at desktop width repeated the label in a floating readout. I changed the threshold to fit the rotated label, made a selected gap explicit, and moved actual amounts into the chart headings. The 320 px retest showed the label and no overflow. See the narrow-width geometry test in tests/report.test.ts and the two-label and two-segment assertions in tests/components.test.tsx. This was found by the assistant during the build.

**Precision correction.** The first review note rounded the revised and original revenues to ₹4.13 crore and ₹4.03 crore, making the exact changes harder to audit. The evidence still had the original amounts. The final note retains ₹412.9 lakh and ₹402.9 lakh and their matching profit values. The test named “the review note retains the original precision in lakhs” checks all four amounts.

**Tooling correction.** The tsx CLI attempted to create a local IPC socket that this environment denied. Running Node’s test runner with the tsx import hook worked and is now the npm test command.

## December update

**Motion and legibility.** On the deployed version, the year band and marker changed instantly. The selected-year area measured 71 px in one state and 78 px in another. Longer text moved the timeline too. The revised charts share one active year and keep their points mounted. The cursor eases over 145 ms, while the selected values change immediately. The underlying lines and values never tween. A hidden sizing layer reserves room for short summaries using the actual wrap width. Longer custom summaries remain free to grow. The table switch measures the incoming view. Reduced motion skips this animation and the CSS transitions.

**Corrections during review.** The first edit shortened the board summary enough to omit 2 Dec 2020. The existing regression test failed, so the date was restored. Chrome also exposed duplicate React keys on the header and report. Only the report now remounts on a successful change of file. The phone view keeps years together. The one-row import exposed a pluralisation issue in Data notes, now covered by an assertion.

**Checks on this revision.** Chrome showed no horizontal overflow in the sample at 320, 390, 768, 1024 or 1440 px. At desktop size the summary stayed at 78 px and the timeline stayed in place across FY20, FY21, FY24 and FY25. At 390 and 1440 px the development page sent synthetic File selections through the normal change handler for another company with a long filename, malformed JSON, an empty array and 10,000 records. The previous company survived the malformed file. Reset restored the sample. The first picker attempt lost its browser connection. On retry, Chrome’s file chooser successfully loaded empty.json on the standalone production page. Reset restored the sample. The production preview used the headers from vercel.json. No content security policy errors were logged. The DOM tests simulate cancellation, repeat selection, network requests and the download contents. To repeat the picker test manually, run `npm run fixtures`, choose those files through Upload JSON, cancel once and reselect the same file.

## Cursor, layout and file changes

**Reference and adaptation.** I checked the [FileSure homepage](https://www.filesure.in/) again and compared its [XBRL Viewer](https://www.filesure.in/xbrl-viewer) in Chrome. The homepage uses a fixed cross pattern with a local highlight that tracks the pointer. The viewer separates sections with white and light grey backgrounds. Both use a near-black footer with grouped links. This report uses a lavender timeline between white financials and notes, with amber for review items. The footer groups report anchors, local file actions and two external FileSure tools. Opening a tool does not attach the report.

**Motion.** The header and footer live in src/components/Layout.tsx. The pointer mask in src/components/ReportMotion.tsx updates at most once per animation frame, outside React rendering. Touch input and reduced motion leave the grid static. A valid replacement fades out the old report over 155 ms. The introduction, charts and remaining sections arrive over 400 ms with offsets of 0, 55 and 90 ms. The figures never count up. Invalid JSON keeps the report intact. A generation counter prevents a slower earlier selection from overwriting the latest one. Reduced motion skips both phases.

**Timeline correction.** In the 10,000-row example, the original summary took the first three events and often repeated an identical sentence three times. The new version combines eligible allotments by year after ID checks. It totals shares and integer paise with BigInt. The FY 2025–26 example has 1,111 rows including the accounts and annual return. Its 1,109 allotment filings report 4,436 shares and ₹4,43,600 raised. All underlying records remain available. Financial turning points take priority over the repeated headline about new shares.

**Review and fixes.** The initial entrance animation made all new sections fully transparent at once. I raised the starting opacity to match the outgoing report at 26% and verified the transition to full opacity. A financial year split after the dash in Data notes, so short amounts and years now wrap as a unit. I rechecked screenshot layouts at 320, 390, 768, 1024 and 1440 px, including the large synthetic file. None showed horizontal overflow. The Chrome checks used the development page to simulate file selection, including a malformed file and footer reset. The standalone HTML was also inspected over a local server. Automated tests cover ID conflicts, bulk sums, reduced motion, footer navigation and overlapping imports. A physical phone and OS motion settings still need a device check.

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

After pushing main, check the latest deployment against the new commit. In a signed-out window hard refresh the report, inspect the response headers and confirm the fonts, scripts and sample load. Open the FY24 evidence, select FY21, compare the table with the graphs and try Upload JSON and Reset to sample. Verify the private test file never appears in a network request. Keep credentials, exports and personal files out of commits.

```sh
curl -fsSI https://company-story-mocha.vercel.app/ | grep -Ei 'content-security-policy|x-content-type-options|x-frame-options|referrer-policy|permissions-policy'
```

## Submission walkthrough

Use your own face and voice throughout. Record a continuous seven-minute walkthrough, leaving time below the ten-minute ceiling. Check microphone levels, close personal tabs and hide credentials before recording.

| Time | Demo |
| --- | --- |
| 0:00–0:50 | Start on a phone. Explain the latest financial year, the first profit and the return to a loss. |
| 0:50–1:45 | Show the FY24 warning, original unit and exact rupees. Explain why the reported amounts stay unchanged. |
| 1:45–2:45 | Switch to desktop. Hover, pin, leave the plot, use the keyboard and open FY21. Show the two board changes and why the gap stays empty. |
| 2:45–3:30 | Open the exact table and the revised accounts. Show the repeated ID and explain the loan timing uncertainty. |
| 3:30–4:20 | Use Upload JSON with a different company and a malformed file. Show recovery and reset. |
| 4:20–5:35 | Follow one amount through validate.ts, format.ts, model.ts and Plot.tsx. Explain integer paise and the shared active year. |
| 5:35–6:35 | Explain why only selection feedback moves. Show the 320 px gap-label correction or the board-date regression and the corresponding test. Distinguish assistant findings from issues you observed personally. |
| 6:35–7:00 | Show test and audit results, the deployed page and the public repository. |

- [ ] Include every original AI conversation, including planning, implementation and follow-up fixes. Use real share links or the original unedited editor exports. Check access while signed out.
- [ ] Verify the repository, production URL and recording permissions in a signed-out browser. Confirm a hard refresh works and that the public build matches the final commit.
- [ ] Check the recording is under ten minutes with your face and voice visible and audible. Submit the recording and chat links separately from the source.
