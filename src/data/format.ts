// Money is stored as safe integer paise. Use decimal digits to avoid errors
// such as 1124.6 * 100000 landing just below an integer.
export const factors = { rupees: 1, lakhs: 100000, crores: 10000000 }
export function money(value: unknown, unit: unknown): number | undefined {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    typeof unit !== 'string' ||
    !Object.hasOwn(factors, unit)
  )
    return
  const [mantissa, exponent = '0'] = Math.abs(value).toString().split('e')
  const [whole, fraction = ''] = mantissa.split('.')
  const shift =
    2 + Math.log10(factors[unit as keyof typeof factors]) + Number(exponent) - fraction.length
  if (shift < 0 || shift > 16) return
  const paise = Number(whole + fraction + '0'.repeat(shift)) * Math.sign(value)
  return Number.isSafeInteger(paise) ? paise : undefined
}
export const num = (n: number, digits = 2) =>
  n.toLocaleString('en-IN', { maximumFractionDigits: digits })
export function exact(p: number | bigint) {
  const raw = BigInt(p)
  const a = raw < 0n ? -raw : raw,
    coins = a % 100n
  return (
    (p < 0 ? '−' : '') +
    '₹' +
    (a / 100n).toLocaleString('en-IN') +
    (coins ? '.' + String(coins).padStart(2, '0') : '')
  )
}
export function short(p: number) {
  const v = Math.abs(p) / 100
  if (v < 1e5) return exact(p)
  const crore = v >= 1e7
  return (
    (p < 0 ? '−' : '') +
    '₹' +
    (v / (crore ? 1e7 : 1e5)).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) +
    (crore ? ' crore' : ' lakh')
  )
}
export const fy = (y: number) => 'FY ' + y + '–' + String(y + 1).slice(-2)
export function dateKey(s: string) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  const local = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s)
  if (!iso && !local) return
  const key = iso ? s : local![3] + '-' + local![2] + '-' + local![1]
  const date = new Date(key + 'T00:00:00Z')
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== key) return
  return key
}
export const pretty = (key: string) =>
  new Date(key + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
