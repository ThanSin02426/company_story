import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from '../src/data/model.ts'
import { dateKey, exact, money } from '../src/data/format.ts'
const raw = readFileSync('public/filings.json', 'utf8')
const report = build(raw),
  rows = JSON.parse(raw).filings
const sample = rows[1]
const run = (filings: unknown[], company = 'Test') => build(JSON.stringify({ company, filings }))
const pairs = (r: typeof report) =>
  r.years.map((y) => (y.account ? [y.account.revenue / 100, y.account.profit / 100] : null))
test('all filed values, counts and latest result', () => {
  assert.deepEqual(
    [report.rows.length, report.distinct, report.accounts.length, report.years.length],
    [19, 18, 8, 9],
  )
  assert.deepEqual(pairs(report), [
    [1840000, -310000],
    [9640000, 410000],
    [21470000, 1820000],
    [19830000, -2260000],
    null,
    [41290000, 2980000],
    [63800000, 5400000],
    [891000, 77000],
    [112460000, 10230000],
  ])
  assert.match(report.lead.outcome, /₹11.25 crore.*₹1.02 crore/)
  assert.match(report.lead.history, /2017–18.*2019–20/)
})
test('duplicate, correction and unit review preserve evidence', () => {
  const y = report.years
  assert.equal(y[2].rows.filter((r) => r.duplicate).length, 1)
  assert.equal(y[5].account?.id, 'S1171')
  assert.match(y[5].rows[0].decision!, /Superseded/)
  assert.match(y[7].flagged!, /8.91 lakh.*6.38 crore.*11.25 crore/)
  assert.ok(y[7].caution && y[8].caution)
  assert.ok(!y[7].comparison && !y[8].comparison && !y[5].comparison && y[6].comparison)
})
test('same-day director filings and mismatched loans', () => {
  assert.match(report.years[4].detail, /Arvind Rao.*Farah Khan.*2 Dec 2020.*unknown/)
  assert.deepEqual(
    report.review.find((n) => n.title.includes('Repayment'))?.rows.map((r) => r.id),
    ['S1190', 'S1102'],
  )
  assert.equal(report.years[3].account?.date, '2021-01-12')
})
test('shuffling does not change the story', () => {
  const shuffled = run([...rows].reverse())
  assert.deepEqual(pairs(shuffled), pairs(report))
  assert.deepEqual(
    shuffled.years.map((y) => y.summary),
    report.years.map((y) => y.summary),
  )
})
test('calendar validation and April cutover', () => {
  for (const d of [
    '2019-02-29',
    '31/04/2019',
    '2019-13-01',
    '01/1/2018',
    '31/03/2020Z',
    '2020-01-00',
  ])
    assert.equal(dateKey(d), undefined)
  assert.equal(dateKey('29/02/2020'), '2020-02-29')
  assert.deepEqual(
    run(
      ['2020-03-31', '01/04/2020'].map((filed, i) => ({ ...rows[0], filed, id: String(i) })),
    ).years.map((y) => y.year),
    [2019, 2020],
  )
})
test('missing, malformed, empty and unknown input', () => {
  for (const text of ['{bad', '[]', '{}', 'null', '{"filings":"no"}'])
    assert.throws(() => build(text))
  assert.equal(run([]).years.length, 0)
  for (const item of [
    null,
    {},
    { ...sample, unit: 'million' },
    { ...sample, filed: '2022-02-30' },
    { ...sample, financial_year: '2018-22' },
    { ...sample, form: 'something' },
    { ...sample, profit: null },
  ]) {
    const r = run([item, rows[3]])
    assert.equal(r.accounts.length, 1)
    assert.ok(r.rows.some((x) => x.reason))
  }
  assert.equal(run([rows[0]]).accounts.length, 0)
})
test('zero, negative and precise conversion', () => {
  assert.equal(money(1124.6, 'lakhs'), 11246000000)
  assert.equal(money(0.00000001, 'crores'), 10)
  assert.equal(money(0.001, 'rupees'), undefined)
  assert.equal(money(Number.MAX_VALUE, 'rupees'), undefined)
  assert.equal(exact(-123456701), '−₹12,34,567.01')
  for (const revenue of [0, -1]) {
    const r = run([{ ...sample, revenue, profit: 0 }, rows[3]])
    assert.equal(r.accounts[0].revenue, 100 * revenue)
    assert.equal(r.years[1].comparison, undefined)
  }
})
test('conflicts, ambiguous revisions and normalized amounts', () => {
  assert.equal(run([sample, { ...sample, profit: 0 }]).accounts.length, 0)
  assert.equal(run([sample, { ...sample, id: 'other' }]).accounts.length, 0)
  assert.equal(run([sample, { ...sample, id: 'other', note: 'Revised' }]).accounts.length, 0)
  assert.equal(
    run([sample, { ...sample, revenue: 18.4, profit: -3.1, unit: 'lakhs' }]).accounts.length,
    1,
  )
})
test('one year, long names, span limit and 10,000 records', () => {
  const single = run([sample], 'x'.repeat(20000))
  assert.equal(single.years.length, 1)
  assert.equal(single.company.length, 20000)
  assert.equal(run([sample, { ...rows[0], filed: '1801-04-05' }]).years.length, 100)
  const many = run(Array.from({ length: 10000 }, (_, i) => ({ ...rows[2], id: 'r' + i })))
  assert.equal(many.distinct, 10000)
  assert.ok(many.years[0].summary.length < 300)
})
import { geometry, gapLabel } from '../src/data/plot.ts'
test('320 px chart keeps the gap legible, and both charts map taps to the same FY', () => {
  for (const width of [245, 277, 317, 480, 525, 701]) {
    const { center, indexAt, step } = geometry(width, 9)
    assert.equal(gapLabel(step, false, true, false), 'No accounts')
    assert.equal(gapLabel(step, true, true, false), 'No accounts')
    assert.equal(gapLabel(step, true, true, true), 'Withheld')
    for (let i = 0; i < 9; i++)
      for (const offset of [-0.49, 0, 0.49]) assert.equal(indexAt(center(i) + offset * step), i)
    assert.equal(indexAt(0), 0)
    assert.equal(indexAt(width), 8)
  }
})
test('turning points and shareholder snapshots', () => {
  assert.match(report.years[1].detail, /first profit/)
  assert.match(report.years[3].detail, /Profit turned into a loss/)
  assert.match(report.years[6].headline, /5 shareholders/)
  assert.match(report.years[6].summary, /2016–17 return listed 2/)
})
test('the review note retains the original precision in lakhs', () => {
  const note = report.prepared.find((n) => n.title.includes('Revised'))!
  assert.match(note.body, /412.9 lakh.*29.8 lakh.*402.9 lakh.*31.5 lakh/)
})
test('allotments are summarised once per year after duplicate and conflict handling', () => {
  const issue = {
    id: 'D',
    form: 'Share allotment',
    filed: '2023-01-04',
    shares: 3,
    raised_inr: 300,
  }
  const report = run([
    issue,
    issue,
    { ...issue, id: 'E' },
    { ...issue, id: 'F' },
    { ...issue, id: 'F', shares: 5 },
  ])
  const [year] = report.years
  assert.equal(year.rows.length, 5)
  assert.equal(year.events.length, 2)
  assert.equal(year.summary, 'Across 2 allotment filings, 6 shares raised ₹600.')
  assert.equal(
    report.review.some((n) => n.title === 'Conflicting filing IDs'),
    true,
  )
})
test('large volumes keep the totals exact and financial turning points visible', () => {
  const issue = { form: 'Share allotment', filed: '2023-01-04', shares: 3, raised_inr: 300 }
  const batch = Array.from({ length: 10000 }, (_, i) => ({ ...issue, id: 'Q' + i }))
  const [year] = run([
    ...batch,
    {
      form: 'Accounts',
      financial_year: '2022-23',
      filed: '2023-10-20',
      unit: 'lakhs',
      id: 'AY',
      revenue: 100,
      profit: 5,
    },
  ]).years
  assert.match(year.summary, /10,000 allotment filings, 30,000 shares raised ₹30,00,000/)
  assert.equal(year.headline, 'First reported profit')
  assert.equal(year.rows.length, 10001)
})

test('an excluded future row cannot move or truncate the report window', () => {
  const bad = { id: 'TEST01', form: 'Unknown', filed: '2199-06-15', financial_year: null }
  const r = run([...rows, bad])
  assert.deepEqual(pairs(r), pairs(report))
  assert.equal(r.latest?.account?.revenue, 11246000000)
  assert.equal(r.review.find((n) => n.title === 'Excluded rows')!.rows[0].id, 'TEST01')
  assert.equal(run([bad]).years.length, 0)
  assert.equal(run([bad]).rows.length, 1)
  assert.deepEqual(
    pairs(
      run([
        ...rows,
        { ...rows[0], id: 'future', filed: bad.filed },
        { ...rows[0], id: 'future', filed: bad.filed, capital_inr: 99 },
      ]),
    ),
    pairs(report),
  )
})
test('same-day board changes and loan warnings preserve other corporate events', () => {
  const issue = {
    id: 'TEST02',
    form: 'Share allotment',
    filed: '2020-12-03',
    financial_year: null,
    shares: 100,
    raised_inr: 100000,
  }
  const r = run([...rows, issue])
  for (const text of [r.years[4].summary, r.years[4].detail]) {
    assert.match(text, /Farah Khan/)
    assert.match(text, /2 Dec 2020/)
    assert.match(text, /₹1.00 lakh/)
  }
  const loan = run([...rows, { ...issue, filed: '2019-07-18' }]).years[3]
  assert.match(loan.summary, /repayment/)
  assert.match(loan.summary, /₹1.00 lakh/)
  assert.match(run([...rows, { ...issue, filed: '2023-09-17' }]).years[7].summary, /₹1.00 lakh/)
})
test('profit margins use the filed pair and do not imply a safe comparison', () => {
  assert.equal(report.latest!.margin, '9.10%')
  assert.equal(report.years[7].margin, undefined)
  assert.equal(report.years[4].margin, undefined)
  assert.equal(run([{ ...sample, revenue: 0 }]).latest?.margin, undefined)
  assert.equal(run([{ ...sample, revenue: 100, profit: -1 }]).latest?.margin, '−1.00%')
  assert.equal(run([{ ...sample, revenue: 100, profit: 0 }]).latest?.margin, '0.00%')
  assert.match(report.years[2].comparison!, /Profit rose by 343.9%/)
  assert.equal(report.latest!.comparison, undefined)
})

import { starter } from '../src/data/starter.ts'
test('the downloadable example is a valid, single-company template', () => {
  const data = build(starter)
  assert.equal(data.accounts.length, 1)
  assert.equal(data.review.length, 0)
  assert.equal(data.latest!.margin, '9.60%')
})
