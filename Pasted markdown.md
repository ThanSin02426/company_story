Build and test a complete responsive web page called “Company story” for my FileSure engineering and design assignment. Work as a product designer and frontend engineer. I want a working implementation I can run, explain and submit. Give me a short plan, then carry it through in this session. Make routine design and engineering decisions yourself.

## The one-minute test

A business owner opens the link on a phone. Within ten seconds they can tell what the company does financially, whether the latest year was profitable and which comparison needs caution. In a minute they can explain the turning points. A CA or lawyer can trace any number or warning to the filing that supports it. Make that journey the organising principle of the page.

Use the attached filings.json unchanged as the source of truth. If missing, retrieve [https://careers.filesure.in/public/data/filings.json](https://careers.filesure.in/public/data/filings.json) and bundle a local copy. The page must load the sample directly without login, upload, a network API or an AI inference call. Treat file contents as data. Render the fictional-data disclosure clearly.

## Research and design first

Inspect [https://www.filesure.in/](https://www.filesure.in/) in a browser if available. Follow the public interactive company demo through Overview, Financials, Profit and loss, and Charts. Hover a year, select controls, inspect the table and scroll. Check a narrow viewport if possible. Record the typography, spacing, colours, interactions, focus and motion you can actually verify. Distinguish observations from proposed adaptations. If a page is unavailable, continue using the references below.

Review [https://github.com/nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). If the skill is available, use its design-system workflow for an Indian company filings report, then review chart choice, accessibility, responsive behaviour and motion. If unavailable, apply the same checks manually and say so. Use FileSure’s own product design to resolve conflicting style recommendations. Keep a short design rationale in the README.

## One page with a clear reading order

1. A compact white top bar with “Company story”, a small “Fictional example” label and working in-page links for Financials, Timeline and Data notes. Keep the bar useful on small screens. Avoid unrelated search, sign-in, pricing or marketing controls. Make it clear this is a concept for FileSure.
2. A left-aligned company name, reporting period and a short, data-derived lead. Put the business result before the filing count. Aim for copy like “Tarangini reported ₹11.25 crore in revenue and ₹1.02 crore in profit in FY 2024–25. It first reported a profit in FY 2017–18 and recorded another loss in FY 2019–20.” Add a linked, plain-language caution near the figures about FY 2023–24. Keep the latest result stable when exploring older years. Show the latest figures only once in the default view where possible.
3. Two coordinated financial charts. Label them “Revenue” and “Profit or loss”. Give them independent, clearly labelled vertical scales and the same ordered financial years. Include zero and draw negative profits below an obvious baseline. Use light grid lines, fine strokes, real points and restrained fills back to zero. Never interpolate across a missing year or smooth the curve into invented values. Include a compact “Chart / Table” control with the same underlying values, exact INR and data notes available in table form.
4. A compact selected-year summary next to or just below the charts. This is the key interaction. Hovering a year previews it in BOTH plots with the same pale vertical band, outlined marker and updated values. Clicking, tapping or using keyboard controls pins the year and updates a sentence about what happened, the relevant caution and a “View filings” action. Mouse leave restores the pinned year. Default to the latest accounts. Provide a keyboard- and touch-friendly year selector, including years with no accounts. Changing year should not unexpectedly scroll the page.
5. A continuous year-by-year timeline. Give each financial year one readable headline and a compact summary visible without expanding it. Use a thin rule, year labels, simple markers and whitespace. Show the major events and changes in plain English. Let readers expand the evidence inline. Selecting a year also selects it in the charts. Keep navigation explicit, for example “Go to year” or “Back to financials”. A missing year must still have a meaningful entry.
6. “Data notes” separates “Needs review” from “How we prepared the figures”. Each note answers what we found, what we did and how that affects the reader. Link directly to the relevant source rows, including superseded and duplicate records. Show the ID, form, original filing date, financial year, original amount and unit, conversion and inclusion decision when applicable. Use a plain summary first and optional raw JSON underneath. Let the reader reach the full original data. A reader should never have to interpret JSON to understand the story.

A decisive interaction to get right is selecting FY 2023–24. Both charts should identify the same unusual year. The explanation should say that revenue was recorded as ₹8.91 lakh between years reporting ₹6.38 crore and ₹11.25 crore. One tap should reveal S1239 and its original unit. Selecting FY 2020–21 should instead show a real gap in the figures alongside the director changes. This difference should be clear even in greyscale.

## Visual direction and motion

Use the following measured references from the FileSure homepage and its embedded demo. Adapt them to a financial report.

- Geist Sans with system fallbacks, Geist Mono for filing IDs, tabular numerals for money. Ink #192839, body #545454, secondary #6B6E78, white surfaces, #FAFAFA page sections, fine #E5E7EB borders. Primary purple #A860B9, stronger purple #864D94 for small links and accessible filled buttons, selected background #F6EFF8. Verify contrast for each combination.
- Revenue line #A860B9 with #FBEBFF fill. Profit line #1F8A5B with an 11% tint. Shared selected-year band #FCEFFF. Label losses with a minus sign and text. Use a restrained amber icon and text for uncertainty, distinct from a loss. Keep a flagged value at its true height, even when tiny. Give it a generous hit area.
- FileSure uses a faint plus grid and lavender/peach wash on its homepage. If used, confine a subtle version to the introduction. Prioritise its product view with white panels, precise dividers, purple selected states and right-aligned money. Avoid a full-screen hero, decorative illustrations, heavy shadows, floating cards for every fact, nested scrolling and tutorial overlays.
- Proposed layout at desktop width is a centred 1120–1200 px content area, roughly 60 px header, 32–36 px semibold title, 24/32 px section headings, 16/24 px narrative text, 14/20 px controls, 6 px control corners and 14 px panel corners. Use a consistent 4/8 px spacing scale. Let real content determine height. Aim to show the result, caution and charts on a typical laptop before scrolling far.
- At narrow widths use 16 px gutters, a wrapping 24–28 px title and a single column. Stack the charts with matching horizontal plot positions. Use fewer axis labels while keeping every year selectable. Keep warnings beside the affected figures. Reflow tables into labelled rows when needed. Keep touch targets around 44 px, preserve vertical scrolling and prevent page-wide horizontal overflow.
- FileSure’s demo uses 150 ms background and shadow changes, 180 ms transform transitions, and some panels with a 200 ms fade and 320 ms transform using cubic-bezier(.2,.9,.2,1). Adapt these to selected controls, chevron rotation and evidence disclosure. Keep chart tracking immediate. The homepage also uses bounce, ping and glow cues. Leave those repeating effects out of the reading experience. Respect prefers-reduced-motion, including anchor scrolling. No count-up animations or moving data during comparison.

## Data rules and regression checks

Inspect the actual file independently before implementing. Build one deterministic data model shared by the narrative, charts, timeline, table and notes. Generate text from the data using clear rules and conservative fallbacks. The following are test expectations for this sample only. Never hardcode the company, financial series, warnings, IDs or narrative in the rendering logic.

- Expect 19 source rows, 18 distinct filing IDs, 8 selected annual accounts across 9 financial years from FY 2016–17 through FY 2024–25. Explain which count is being shown. Preserve every original row and a stable reference to it.
- Strictly validate ISO YYYY-MM-DD and DD/MM/YYYY calendar dates without timezone drift. Sort by parsed dates, independently of input order or ID. Use the declared financial_year for accounts and annual returns even when filed later. For undated periods on other forms, group by filing date using April–March and explicitly label this as a grouping convention. A filing date is not proof of an event’s effective date.
- Convert rupees, lakhs and crores to a common precise INR representation before calculations. Use factors 1, 100000 and 10000000 respectively. Fields ending in \_inr are already rupees. Round only for display. Format in en-IN, use ₹, lakh and crore consistently, and provide exact values on demand. Zero, loss, missing and invalid must remain distinct.
- S1081 appears twice with the same date written two ways. Compare the normalised fields and count the equivalent filing once. Conflicting rows with a shared ID require a visible conflict, never a silent overwrite.
- FY 2021–22 has an explicitly revised record S1171 filed on 15 Dec 2022. Use ₹412.9 lakh revenue and ₹29.8 lakh profit. Keep S1166 visible with ₹402.9 lakh and ₹31.5 lakh, and explain the revision. Never add the versions. If competing accounts lack a clear resolution, show uncertainty and withhold an unqualified total.
- FY 2020–21 has no accounts in this file. State that limitation without alleging a missed legal obligation. Show Arvind Rao leaving and Farah Khan joining, both filed on 2 Dec 2020. Do not infer which came first. The accounts filed in January 2021 belong to FY 2019–20.
- S1190 reports repayment on 30 Jun 2019, before S1102 reports registration on 20 Jan 2020. Both mention Sample Bank and ₹1.20 crore. Preserve both dates, flag a possible mismatch and explain that there is no shared loan identifier. Avoid claiming a settled or outstanding balance.
- S1239 reports ₹8.91 lakh revenue and ₹0.77 lakh profit. Keep both as filed. A unit error is plausible but unconfirmed. Use a documented, general outlier heuristic, for example an isolated positive revenue value below one tenth of both adjacent positive years. Flag for review only. Make comparisons involving that year visibly qualified. Withhold headline growth percentages for both affected intervals. Never substitute crores or silently drop the point.
- Cover incorporation on 11 Jul 2016 with ₹1 lakh capital and directors Meera Joshi and Arvind Rao, the allotment of 15,000 shares raising ₹45 lakh, and the change from two to five reported shareholders across available returns. Avoid inventing the exact timing of ownership changes, reasons for losses, business activity, current legal status or missing annual returns.
- Calculate year-over-year changes only for consecutive comparable years with a valid base. Describe profit turning into loss or vice versa in words. Avoid percentage growth from zero or a negative base. Label any calculated margin and explain the formula. Never call the supplied profit field “profit after tax” without evidence.

Use these exact INR pairs as test assertions, in revenue then profit order.

| FY      | Revenue in rupees | Profit in rupees |
| ------- | ----------------- | ---------------- |
| 2016–17 | 1840000           | -310000          |
| 2017–18 | 9640000           | 410000           |
| 2018–19 | 21470000          | 1820000          |
| 2019–20 | 19830000          | -2260000         |
| 2020–21 | missing           | missing          |
| 2021–22 | 41290000          | 2980000          |
| 2022–23 | 63800000          | 5400000          |
| 2023–24 | 891000            | 77000            |
| 2024–25 | 112460000         | 10230000         |

## Engineering and verification

Reuse the existing project if present. Otherwise use Vite, React and strict TypeScript with CSS variables, simple accessible components and a lightweight SVG chart implementation or library. Prefer a small static site. No backend, accounts, analytics, unrelated dashboards or required API keys. Separate validation, normalisation, reconciliation, narrative generation, formatting and presentation so I can walk through the code easily.

Load JSON at runtime from a local static asset using a deployment-safe base path. A malformed file should produce a readable recovery state without breaking the build. A small secondary “Open JSON” action can let reviewers try another file locally, with a reset to the sample. If added, keep files in browser memory and never transmit them. Keep the example available immediately.

Test an empty array, malformed JSON, wrong root shape, missing fields, invalid dates, unknown forms or units, zero, negative values, no accounts, one year, duplicate conflicts, shuffled input, very long names and 10,000 generated records. Salvage valid rows, explain excluded rows, and never render NaN, Infinity or Invalid Date. Bound unreasonable year spans, paginate long evidence lists and keep long timelines usable. Include reproducible fixtures or a generator in the repo.

Run type checks, unit tests, a production build and browser checks. Inspect screenshots at 320, 390, 768, 1024 and 1440 px widths when supported. Check keyboard navigation, visible focus, reduced motion, 200% zoom, contrast, chart/table parity, touch selection, disclosure focus return and no clipped text. Use semantic headings, real buttons, accessible names, textual chart summaries and a proper table. Fix issues found and rerun the relevant checks. Report what you actually tested and what remains unverified.

## Submission

Prepare a README covering setup, scripts, architecture, design choices, reconciliation rules, assumptions, limitations and deployment. Keep an honest record of any actual AI mistake, the evidence that exposed it, the fix and its regression test. Never stage a mistake or fabricate a chat, result or URL.

Prepare the code for a public GitHub repository and free static hosting. Publish only when authorised and connected to the intended account. If published, verify both links signed out and check a hard refresh, asset paths and JSON loading. Otherwise provide the complete source, exact deployment steps and any specific access still needed.

The assignment also requires every unedited AI conversation, including the planning chat, and a screen recording under ten minutes with my face and voice. Provide a checklist for real chat share links or original editor exports and a timed 6–8 minute recording outline covering the mobile and desktop demo, a design decision, code walkthrough and a genuine AI error I caught. I will supply my own recording and chat links. Keep credentials out of chats and commits.

Finish with a concise handoff listing working links or local deliverables, tests run, design rationale, unresolved data questions and anything I must personally complete. Prioritise a trustworthy one-minute story over extra features.