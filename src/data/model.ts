import { parseSource, signature, str, type Row } from './validate.ts'
import { fy, pretty, short, num } from './format.ts'
import { describe, introduction } from './story.ts'

export type Account = Row & { revenue: number; profit: number }
export type Year = {
  year: number
  rows: Row[]
  events: Row[]
  account?: Account
  problem?: string
  flagged?: string
  caution?: string
  revised?: boolean
  headline: string
  summary: string
  detail: string
  comparison?: string
  margin?: string
}
export type Note = { title: string; body: string; rows: Row[] }
export type Report = ReturnType<typeof build>
function groups<T>(items: T[], key: (item: T) => string) {
  const result = new Map<string, T[]>()
  for (const r of items) {
    const k = key(r)
    if (!result.has(k)) result.set(k, [])
    result.get(k)!.push(r)
  }
  return [...result.values()]
}
function byDate(a: Row, b: Row) {
  return (
    (a.date ?? 'z').localeCompare(b.date ?? 'z') || a.id.localeCompare(b.id) || a.index - b.index
  )
}
function original(a: Account, field: 'revenue' | 'profit') {
  const unit = str(a.data.unit)
  return unit === 'rupees'
    ? short(a[field])
    : '₹' + num(a.data[field] as number, 9) + ' ' + unit.slice(0, -1)
}
function reconcile(y: Year, review: Note[], prepared: Note[]) {
  const all = y.rows.filter((r) => r.form === 'Accounts')
  const accounts = all.filter((r) => !r.duplicate && !r.conflict && !r.reason) as Account[]
  const latest = accounts.at(-1)
  if (!all.length) return
  if (all.some((r) => r.conflict || r.reason) || !latest) {
    y.problem = 'Accounts could not be verified'
  } else if (accounts.length === 1) y.account = latest
  else if (
    str(latest.data.note).toLowerCase() === 'revised' &&
    accounts.at(-2)!.date! < latest.date!
  ) {
    y.account = latest
    for (const r of accounts.slice(0, -1))
      r.decision = 'Superseded by ' + latest.id + ' and excluded from totals'
    const earlier = accounts.at(-2)!
    prepared.push({
      title: fy(y.year) + ' · Revised accounts',
      body:
        latest.id +
        ' was marked revised and filed on ' +
        pretty(latest.date!) +
        '. We used its revenue of ' +
        original(latest, 'revenue') +
        ' and profit of ' +
        original(latest, 'profit') +
        ' in place of ' +
        earlier.id +
        ' (' +
        original(earlier, 'revenue') +
        ' and ' +
        original(earlier, 'profit') +
        '). We never add the versions.',
      rows: all,
    })
  } else y.problem = 'Competing accounts'
  if (y.problem) {
    for (const a of accounts) a.decision = 'Withheld pending clarification'
    review.push({
      title: fy(y.year) + ' · ' + y.problem,
      body: 'There is no single reliable set of figures. We withheld both amounts and comparisons for this year.',
      rows: all,
    })
  }
  if (y.account) {
    y.revised = str(y.account.data.note).toLowerCase() === 'revised'
    y.account.decision = y.revised
      ? 'Used as the revised accounts'
      : 'Used for the financial figures'
  }
}
function loans(rows: Row[], review: Note[]) {
  const loanRows = rows.filter((r) => r.form.startsWith('Loan '))
  for (const group of groups(loanRows, (r) => str(r.data.lender).toLowerCase() + '|' + r.amount)) {
    const paid = group.find((r) => r.form === 'Loan repaid'),
      registered = group.findLast((r) => r.form === 'Loan registered')
    if (!paid || !registered || paid.date! >= registered.date!) continue
    const body =
      str(paid.data.lender) +
      ' appears on two types of filing for ' +
      short(paid.amount!) +
      '. Repayment was filed on ' +
      pretty(paid.date!) +
      ', before registration on ' +
      pretty(registered.date!) +
      '. We kept both dates. Without a shared loan ID, we cannot link the loans or infer a balance.'
    review.push({ title: 'Repayment appears before registration', body, rows: group })
  }
}
function compare(years: Year[], review: Note[]) {
  for (const [i, y] of years.entries()) {
    const prev = years[i - 1]?.account,
      next = years[i + 1]?.account,
      a = y.account
    if (
      !a ||
      !prev ||
      !next ||
      a.revenue <= 0 ||
      10n * BigInt(a.revenue) >= BigInt(prev.revenue) ||
      10n * BigInt(a.revenue) >= BigInt(next.revenue)
    )
      continue
    y.flagged =
      'Revenue was recorded as ' +
      short(a.revenue) +
      ' between years reporting ' +
      short(prev.revenue) +
      ' and ' +
      short(next.revenue) +
      '.'
    y.caution = 'Check the reported unit before comparing years.'
    for (const other of [years[i - 1], years[i + 1]])
      other.caution = 'Check the revenue unit for ' + fy(y.year) + '.'
    review.push({
      title: fy(y.year) + ' · Check the revenue unit',
      body:
        y.flagged +
        ' It is below one tenth of both neighbouring revenues. A unit error is possible but unconfirmed. We kept both amounts as filed and omitted growth rates on both sides.',
      rows: [a, prev, next],
    })
  }
  for (const [i, y] of years.entries()) {
    const prev = years[i - 1]
    if (y.account && y.account.revenue > 0 && !y.flagged) {
      const revenue = BigInt(y.account.revenue)
      const profit = BigInt(Math.abs(y.account.profit))
      const points = (profit * 10000n + revenue / 2n) / revenue
      const sign = y.account.profit < 0 ? '−' : ''
      y.margin =
        profit && !points
          ? sign
            ? 'between −0.01% and 0%'
            : 'below 0.01%'
          : sign +
            (points / 100n).toLocaleString('en-IN') +
            '.' +
            String(points % 100n).padStart(2, '0') +
            '%'
    }
    if (
      y.account &&
      prev?.account &&
      prev.year === y.year - 1 &&
      !y.flagged &&
      !prev.flagged &&
      prev.account.revenue > 0 &&
      y.account.revenue >= 0
    ) {
      const change = ((y.account.revenue - prev.account.revenue) / prev.account.revenue) * 100
      y.comparison =
        change === 0
          ? 'Revenue was unchanged.'
          : 'Revenue ' +
            (change > 0 ? 'rose ' : 'fell ') +
            (Math.abs(change) < 0.05
              ? 'by less than 0.1'
              : Math.abs(change).toLocaleString('en-IN', { maximumFractionDigits: 1 })) +
            '% from the previous year.'
      if (prev.account.profit > 0 && y.account.profit > 0) {
        const delta = ((y.account.profit - prev.account.profit) / prev.account.profit) * 100
        const pct = Math.abs(delta) < 0.05 ? 'less than 0.1' : num(Math.abs(delta), 1)
        y.comparison +=
          delta === 0
            ? ' Profit was unchanged.'
            : ' Profit ' + (delta > 0 ? 'rose' : 'fell') + ' by ' + pct + '%.'
      }
    }
  }
}
export function build(text: string) {
  const { company, note, rows } = parseSource(text)
  const review: Note[] = [],
    prepared: Note[] = []
  const ordered = rows.slice().sort(byDate)
  const ids = groups(
    ordered.filter((r) => r.id),
    (r) => r.id,
  )
  const duplicates: Row[] = [],
    conflicts: Row[] = []
  for (const batch of ids) {
    if (batch.length < 2) continue
    if (new Set(batch.map(signature)).size > 1) {
      for (const r of batch) {
        r.conflict = true
        r.decision = 'Excluded because this ID has conflicting records'
      }
      conflicts.push(...batch)
    } else {
      for (const r of batch.slice(1)) {
        r.duplicate = true
        r.decision = 'Equivalent duplicate, counted once across these rows'
      }
      duplicates.push(...batch)
    }
  }
  if (duplicates.length)
    prepared.push({
      title: 'Repeated filing IDs',
      body: 'After normalising dates and amounts, these rows match within each ID. We counted each filing once and kept the original rows for inspection.',
      rows: duplicates,
    })
  if (conflicts.length)
    review.push({
      title: 'Conflicting filing IDs',
      body: 'Records with the same ID disagree. We excluded all conflicting versions pending clarification.',
      rows: conflicts,
    })
  const invalid = ordered.filter((r) => r.reason)
  if (invalid.length)
    review.push({
      title: 'Excluded rows',
      body: 'Some records could not be validated. They do not contribute figures or events. Each source row lists its reason.',
      rows: invalid,
    })
  const indexed = new Map<number, Row[]>()
  for (const r of ordered)
    if (r.year) {
      if (!indexed.has(r.year)) indexed.set(r.year, [])
      indexed.get(r.year)!.push(r)
    }
  // Rejected evidence remains inspectable, but cannot anchor the time window.
  const range = [...indexed.keys()]
    .filter((year) =>
      indexed.get(year)!.some((row) => !row.reason && !row.conflict && !row.duplicate),
    )
    .sort((a, b) => a - b)
  const bounded = range.at(-1)! - range[0] >= 100
  if (bounded)
    for (const r of ordered)
      if (!r.reason && !r.conflict && r.year && r.year < range.at(-1)! - 99)
        r.decision = 'Outside the reporting window'
  if (bounded)
    review.push({
      title: 'Unusually long reporting period',
      body: 'This file spans over 100 years. Only the latest 100 years appear in the report. All source rows remain available.',
      rows: ordered.filter((r) => r.decision === 'Outside the reporting window'),
    })
  const years: Year[] = []
  for (let n = bounded ? range.at(-1)! - 99 : range[0]; n <= range.at(-1)!; n++) {
    const entries = indexed.get(n) ?? []
    const events = entries.filter((r) => !r.duplicate && !r.conflict && !r.reason)
    const y: Year = { year: n, rows: entries, events, headline: '', summary: '', detail: '' }
    reconcile(y, review, prepared)
    years.push(y)
  }
  compare(years, review)
  const gaps = years.filter((y) => !y.account && !y.problem)
  if (gaps.length) {
    const evidence = ordered.filter((r) =>
      gaps.some(
        (g) =>
          g.year === r.year ||
          (r.form === 'Accounts' &&
            r.date &&
            g.year === +r.date.slice(0, 4) - Number(r.date.slice(5, 7) < '04')),
      ),
    )
    const later = evidence.find((r) => r.form === 'Accounts' && r.date && r.year)
    review.push({
      title:
        gaps.length === 1
          ? fy(gaps[0].year) + ' · No accounts in this file'
          : 'Years without accounts',
      body:
        (gaps.length > 1 ? gaps.map((g) => fy(g.year)).join(', ') + '. ' : '') +
        'We left a gap and skipped growth calculations across it.' +
        (later
          ? ' The accounts filed on ' + pretty(later.date!) + ' cover ' + fy(later.year!) + '.'
          : '') +
        ' This file alone cannot establish a missed obligation.',
      rows: evidence,
    })
  }
  loans(years.flatMap((y) => y.events).sort(byDate), review)
  const accounts = years.flatMap((y) => (y.account ? [y.account] : []))
  const returns = years.flatMap((y) => y.events.filter((r) => r.form === 'Annual return'))
  if (returns.length > 1)
    prepared.push({
      title: 'Shareholders in the available returns',
      body:
        fy(returns[0].year!) +
        ' reported ' +
        returns[0].data.shareholders +
        ' shareholders and ' +
        fy(returns.at(-1)!.year!) +
        ' reported ' +
        returns.at(-1)!.data.shareholders +
        '. The returns do not establish when any change occurred.',
      rows: returns,
    })
  prepared.push({
    title: 'Amounts and financial years',
    body: 'One lakh is ₹1,00,000 and one crore is ₹1,00,00,000. Fields ending in _inr are already rupees. The table shows exact amounts. Profit margin is profit divided by revenue, multiplied by 100. We show it only for positive revenue with no unit flag. Changes compare consecutive usable years with a positive base. We describe changes between profit and loss in words. We used declared financial years. Other forms without a year are grouped by filing date from April to March. Filing dates do not establish effective dates.',
    rows: ordered,
  })
  for (const y of years) describe(y, years)
  return {
    company,
    note,
    years,
    review,
    prepared,
    rows: ordered,
    distinct: ids.length,
    accounts,
    lead: introduction(years),
    latest: years.findLast((y) => y.account) ?? years.at(-1),
  }
}
