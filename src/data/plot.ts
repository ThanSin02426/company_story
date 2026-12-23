// One horizontal scale for both plots. Every column, including a gap,
// gets the full available height as its pointer target.
export function geometry(width: number, count: number, left = 36) {
  const step = Math.max(1, (width - left - 4) / count)
  const center = (i: number) => left + step * (i + 0.5)
  const indexAt = (position: number) =>
    Math.max(0, Math.min(count - 1, Math.floor((position - left) / step)))
  return { step, center, indexAt, stride: Math.max(1, Math.ceil(42 / step)) }
}
export function gapLabel(step: number, selected: boolean, first: boolean, withheld: boolean) {
  if (!selected && (!first || step < 19)) return ''
  return withheld ? 'Withheld' : 'No accounts'
}
