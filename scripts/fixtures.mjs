import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const data = JSON.parse(readFileSync('public/filings.json', 'utf8'))
const a = data.filings.find((r) => r.form === 'Accounts')
const samples = {
  empty: [],
  'one-year': [a],
  'no-accounts': data.filings.filter((r) => r.form !== 'Accounts'),
  reversed: [...data.filings].reverse(),
  conflict: [...data.filings, { ...a, profit: 100 }],
  zero: [{ ...a, revenue: 0, profit: 0 }],
  mixed: [
    null,
    {},
    a,
    { ...a, id: 'unit', unit: 'euros' },
    { ...a, id: 'unknown', form: 'Unknown' },
    { ...a, id: 'date', filed: '31/11/2023' },
  ],
  volume: Array.from({ length: 10000 }, (_, i) => ({ ...data.filings[2], id: 'R' + i })),
  'long-name': [a],
}
mkdirSync('fixtures', { recursive: true })
for (const [key, filings] of Object.entries(samples)) {
  writeFileSync(
    'fixtures/' + key + '.json',
    JSON.stringify({
      company: key === 'long-name' ? 'Manufacturing'.repeat(100) : 'Test ' + key,
      filings,
    }),
  )
}
writeFileSync('fixtures/malformed.json', '{')
writeFileSync('fixtures/wrong-root.json', '[]')
const alternate = {
  company: 'Lakeview Components Private Limited',
  filings: [{ ...a, revenue: 37.5, profit: 1.6, unit: 'lakhs' }],
}
writeFileSync(
  'fixtures/lakeview-' + 'annual-report-'.repeat(8) + '.json',
  JSON.stringify(alternate),
)
