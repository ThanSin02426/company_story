import type { Year } from './model.ts'
import { pretty, short, fy, num, exact } from './format.ts'
import { str, type Row } from './validate.ts'
const join = (xs: string[]) => new Intl.ListFormat('en-IN').format(xs)
const eventText = (r: Row) => {
  const d = r.data
  switch (r.form) {
    case 'Incorporation':
      return (
        'The incorporation filing dated ' +
        pretty(r.date!) +
        ' lists ' +
        join(d.directors as string[]) +
        ' as directors and ' +
        short(r.amount!) +
        ' in capital.'
      )
    case 'Share allotment':
      return (
        'An allotment of ' + num(d.shares as number) + ' shares raised ' + short(r.amount!) + '.'
      )
    case 'Director joined':
    case 'Director left':
      return (
        str(d.name) +
        (r.form === 'Director left' ? ' left' : ' joined') +
        ' the board (filed ' +
        pretty(r.date!) +
        ').'
      )
    case 'Annual return':
      return 'The annual return lists ' + num(d.shareholders as number) + ' shareholders.'
    case 'Loan registered':
    case 'Loan repaid':
      return (
        'A ' +
        (r.form === 'Loan repaid' ? 'repayment' : 'registration') +
        ' of ' +
        short(r.amount!) +
        ' with ' +
        str(d.lender) +
        ' was filed on ' +
        pretty(r.date!) +
        '.'
      )
    default:
      return ''
  }
}
// These are already reconciled filings. Identical values under different IDs
// can represent distinct allotments. Group for reading, keep every source row.
function describeEvents(events: Row[]) {
  const allotments = events.filter((r) => r.form === 'Share allotment')
  if (allotments.length < 2) return events.slice(0, 3).map(eventText).join(' ')
  let shares = 0n,
    paise = 0n
  for (const r of allotments) {
    shares += BigInt(r.data.shares as number)
    paise += BigInt(r.amount!)
  }
  const total =
    'Across ' +
    num(allotments.length) +
    ' allotment filings, ' +
    shares.toLocaleString('en-IN') +
    (shares === 1n ? ' share raised ' : ' shares raised ') +
    exact(paise) +
    '.'
  const other = events
    .filter((r) => r.form !== 'Share allotment')
    .slice(0, 2)
    .map(eventText)
  return [...other, total].join(' ')
}
export function introduction(years: Year[]) {
  const latest = years.findLast((y) => y.account)
  if (!latest) return { outcome: 'No usable accounts are available in this file.', history: '' }
  const a = latest.account!
  const first = years.find((y) => y.account && y.account.profit > 0)
  const loss = years.find((y) => y.account && y.account.profit < 0 && first && y.year > first.year)
  const outcome =
    a.profit > 0
      ? 'a profit of ' + short(a.profit)
      : a.profit < 0
        ? 'a loss of ' + short(-a.profit)
        : 'a break-even result'
  const history =
    first && first !== latest
      ? 'It first reported a profit in ' +
        fy(first.year) +
        (loss && loss !== latest ? ' and recorded a loss in ' + fy(loss.year) : '') +
        '.'
      : ''
  return {
    outcome:
      'In ' +
      fy(latest.year) +
      ', the company reported ' +
      short(a.revenue) +
      ' in revenue and ' +
      outcome +
      '.',
    history,
  }
}
export function describe(y: Year, years: Year[]) {
  const i = years.indexOf(y),
    a = y.account,
    prev = years[i - 1]?.account
  const has = (form: string) => y.events.some((r) => r.form === form)
  const earliest = years
    .find((t) => t.events.some((r) => r.form === 'Annual return'))
    ?.events.find((r) => r.form === 'Annual return')
  const latestReturn = y.events.find((r) => r.form === 'Annual return')
  const change =
    latestReturn &&
    earliest &&
    latestReturn.data.shareholders !== earliest.data.shareholders &&
    earliest.year !== y.year
      ? 'The return lists ' + latestReturn.data.shareholders + ' shareholders'
      : ''
  const events = y.events.filter((r) => r.form !== 'Accounts')
  const directors = events.filter((r) => r.form.startsWith('Director '))
  const joined = directors.find((r) => r.form === 'Director joined'),
    left = directors.find((r) => r.form === 'Director left')
  const loans = events.filter((r) => r.form.startsWith('Loan '))
  let event = describeEvents(events)
  if (left && joined && left.date === joined.date)
    event =
      str(left.data.name) +
      ' left the board and ' +
      str(joined.data.name) +
      ' joined. Both changes were filed on ' +
      pretty(left.date!) +
      '. Their order is unknown.'
  else if (
    loans.length === 2 &&
    loans[0].form === 'Loan repaid' &&
    loans[1].form === 'Loan registered' &&
    loans[0].amount === loans[1].amount &&
    loans[0].data.lender === loans[1].data.lender &&
    loans[0].date! < loans[1].date!
  )
    event =
      'A ' +
      short(loans[0].amount!) +
      ' repayment to ' +
      str(loans[0].data.lender) +
      ' was filed before a registration for the same amount. The filings may concern different loans.'
  if (!a) {
    y.headline =
      y.problem ??
      (directors.length ? 'Board changes, no accounts in this file' : 'No accounts in this file')
    y.summary =
      event ||
      (y.problem
        ? 'Figures withheld pending review.'
        : 'No financial result can be inferred for this year.')
    y.detail =
      (y.problem ? 'Accounts withheld. ' : 'No accounts in this file. ') +
      (left && joined && left.date === joined.date
        ? str(left.data.name) +
          ' left and ' +
          str(joined.data.name) +
          ' joined. Filed ' +
          pretty(left.date!) +
          ', order unknown.'
        : y.summary)
    return
  }
  const result =
    a.profit < 0
      ? 'a loss of ' + short(-a.profit)
      : a.profit > 0
        ? 'a profit of ' + short(a.profit)
        : 'a break-even result'
  const highest =
    years.length > 1 &&
    years.some((t) => t !== y && t.account) &&
    years.every(
      (t) =>
        t === y || !t.account || (a.revenue > t.account.revenue && a.profit > t.account.profit),
    )
  const firstProfit =
    a.profit > 0 && !years.slice(0, i).some((t) => t.account && t.account.profit > 0)
  const toLoss = prev && prev.profit > 0 && a.profit < 0
  const toProfit = prev && prev.profit < 0 && a.profit > 0
  // Prioritise evidence caveats, then material events, then the result.
  if (y.flagged) y.headline = 'Unusually low reported revenue'
  else if (has('Incorporation')) y.headline = 'Company incorporated'
  else if (y.revised)
    y.headline =
      'Revised accounts show ' +
      (a.profit > 0 ? 'a profit' : a.profit < 0 ? 'a loss' : 'break-even')
  else if (firstProfit) y.headline = 'First reported profit'
  else if (toLoss) y.headline = 'Profit turned into a loss'
  else if (toProfit) y.headline = 'Back in profit'
  else if (highest) y.headline = 'Highest reported revenue and profit'
  else if (has('Share allotment')) y.headline = 'New shares issued'
  else if (change) y.headline = change
  else
    y.headline =
      a.profit > 0
        ? 'A profitable year'
        : a.profit < 0
          ? 'A loss for the year'
          : 'The company broke even'
  const resultText = 'The company reported ' + result + ' on revenue of ' + short(a.revenue) + '.'
  y.summary = y.flagged
    ? resultText + ' Check the unit before comparing either figure.'
    : (event + ' ' + resultText).trim()
  if (change && y.headline === change && events.length === 1)
    y.summary =
      'The ' +
      fy(earliest!.year!) +
      ' return listed ' +
      earliest!.data.shareholders +
      '. The timing of the change is unknown. ' +
      resultText
  if (y.revised) y.summary += ' The revised figures replace the original accounts.'
  if (y.caution && !y.flagged) y.summary += ' ' + y.caution
  const comparison = y.comparison ?? ''
  if (y.flagged) y.detail = 'Reported revenue is unusually low. ' + y.caution
  else if (y.revised)
    y.detail = 'Revised figures filed on ' + pretty(a.date!) + ' replace the original accounts.'
  else if (highest) y.detail = 'Highest revenue and profit in the available accounts.'
  else if (firstProfit) y.detail = 'The first profit in the available accounts. ' + comparison
  else if (toLoss || toProfit)
    y.detail =
      y.headline +
      '. ' +
      comparison +
      (loans.length ? ' See the loan filings in the timeline.' : '')
  else if (has('Incorporation'))
    y.detail =
      'The incorporation filing lists ' +
      short(events.find((r) => r.form === 'Incorporation')!.amount!) +
      ' in capital. ' +
      comparison
  else y.detail = (comparison + ' ' + (event || y.headline + '.')).trim()
}
