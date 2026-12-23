import { checkStructure } from './import.ts'
import { dateKey, fy, money } from './format.ts'

export type Raw = Record<string, unknown>
export const object = (v: unknown): v is Raw =>
  v !== null && typeof v === 'object' && !Array.isArray(v)
export const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const count = (v: unknown) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
export type Row = {
  raw: unknown
  data: Raw
  index: number
  id: string
  form: string
  date?: string
  year?: number
  revenue?: number
  profit?: number
  amount?: number
  reason?: string
  decision?: string
  duplicate?: boolean
  conflict?: boolean
  byDate: boolean
}
export function parseSource(text: string) {
  let root: unknown
  try {
    root = JSON.parse(text)
  } catch {
    throw Error('Cannot read this JSON. Check the file for syntax errors.')
  }
  if (!object(root) || !Array.isArray(root.filings))
    throw Error('Expected a company object with a filings array.')
  if (root.filings.length > 100000) throw Error('Choose a file with 100,000 or fewer filing rows.')
  checkStructure(root)
  return {
    company: str(root.company) || 'Unnamed company',
    note: str(root.note),
    rows: root.filings.map(validate),
  }
}
function validate(raw: unknown, i: number): Row {
  const d = object(raw) ? raw : {},
    id = str(d.id),
    form = str(d.form),
    date = dateKey(typeof d.filed === 'string' ? d.filed : '')
  const byDate = d.financial_year == null && !['Accounts', 'Annual return'].includes(form)
  const y =
    byDate && date
      ? Number(date.slice(0, 4)) - Number(date.slice(5, 7) < '04')
      : Number(str(d.financial_year).slice(0, 4))
  const year =
    y >= 1800 &&
    y <= 2199 &&
    (byDate ? date : fy(y).slice(3).replace('–', '-') === d.financial_year)
      ? y
      : undefined
  const row: Row = { raw, data: d, index: i + 1, id, form, date, year, byDate }
  if (!id || !form) row.reason = 'Missing ID or form'
  else if (!date) row.reason = 'Invalid filing date'
  else if (!year)
    row.reason = 'Missing or invalid financial year (supported start years are 1800–2199)'
  else
    switch (form) {
      case 'Accounts':
        row.revenue = money(d.revenue, d.unit)
        row.profit = money(d.profit, d.unit)
        if (row.revenue === undefined || row.profit === undefined)
          row.reason = 'Missing or unsupported amount or unit'
        break
      case 'Director left':
      case 'Director joined':
        if (!str(d.name)) row.reason = 'Missing director name'
        break
      case 'Annual return':
        if (!count(d.shareholders)) row.reason = 'Invalid shareholder count'
        break
      case 'Loan registered':
      case 'Loan repaid':
        row.amount = money(d.amount_inr, 'rupees')
        if (!str(d.lender) || row.amount === undefined) row.reason = 'Invalid lender or amount'
        break
      case 'Incorporation':
        row.amount = money(d.capital_inr, 'rupees')
        if (
          row.amount === undefined ||
          !Array.isArray(d.directors) ||
          !d.directors.length ||
          !d.directors.every((v) => str(v))
        )
          row.reason = 'Invalid directors or capital'
        break
      case 'Share allotment':
        row.amount = money(d.raised_inr, 'rupees')
        if (!count(d.shares) || row.amount === undefined)
          row.reason = 'Invalid shares or amount raised'
        break
      default:
        row.reason = 'Unrecognised form'
    }
  return row
}
export function signature(r: Row) {
  const d = { ...r.data, filed: r.date ?? r.data.filed } as Raw
  if (r.revenue !== undefined && r.profit !== undefined) {
    d.unit = 'paise'
    d.revenue = r.revenue
    d.profit = r.profit
  }
  return JSON.stringify(
    Object.keys(d)
      .sort()
      .map((k) => [k, d[k]]),
  )
}
