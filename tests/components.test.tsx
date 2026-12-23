import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { act, useState } from 'react'
import { build } from '../src/data/model'
import { exact } from '../src/data/format'
import { Financials } from '../src/components/Financials'
import { Evidence } from '../src/components/Evidence'

const { window } = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true })
const { document } = window
// jsdom has no layout. Set the content width explicitly, independent of Chrome QA.
class Observer {
  constructor(private update: (entries: unknown[]) => void) {}
  observe() {
    this.update([{ contentRect: { width: 245 } }])
  }
  disconnect() {}
}
Object.assign(globalThis, {
  window,
  document,
  ResizeObserver: Observer,
  IS_REACT_ACT_ENVIRONMENT: true,
})
const { createRoot } = await import('react-dom/client')
const root = createRoot(document.getElementById('root')!)
const sample = readFileSync('public/filings.json', 'utf8')
const data = build(sample)
function Harness() {
  const [selected, select] = useState(data.latest!)
  return <Financials selected={selected} select={select} years={data.years} />
}
const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s))
const get = (s: string) => all(s)[0]
function click(s: string) {
  act(() => get(s).click())
}
function point(plot: HTMLElement, type: string, x: number, pointerType = 'mouse') {
  plot.getBoundingClientRect = () => new window.DOMRect(0, 0, 245, 164)
  const event = Object.assign(new window.MouseEvent(type, { clientX: x, bubbles: true }), {
    pointerType,
  })
  act(() => {
    plot.dispatchEvent(event)
  })
}
const current = () => all('.hot').map((el) => el.textContent)
test('shared hover, restore, touch click, evidence and focus return', () => {
  act(() => root.render(<Harness />))
  assert.deepEqual(current(), ['FY25', 'FY25'])
  assert.deepEqual(
    all('.readout').map((t) => t.textContent),
    ['₹11.25 crore', '₹1.02 crore'],
  )
  assert.match(get('.marginText').textContent!, /9.10%/)
  const [r, p] = all('.plot')
  assert.equal(all('text').filter((t) => t.textContent === 'No accounts').length, 2)
  for (const chart of [r, p]) {
    assert.equal(
      chart.querySelectorAll('path[stroke-linejoin="round"][fill="none"][stroke-width="2.4"]')
        .length,
      2,
    )
  }
  point(r, 'pointermove', 207)
  assert.deepEqual(current(), ['FY24', 'FY24'])
  assert.deepEqual(
    all('.readout').map((t) => t.textContent),
    ['₹8.91 lakh', '₹77,000'],
  )
  point(r, 'pointerout', 0)
  assert.deepEqual(current(), ['FY25', 'FY25'])
  point(p, 'pointermove', 207, 'touch')
  assert.deepEqual(current(), ['FY25', 'FY25'])
  point(p, 'click', 207, 'touch')
  point(r, 'pointermove', 138)
  assert.deepEqual(current(), ['FY21', 'FY21'])
  assert.match(get('.detail').textContent!, /Farah Khan/)
  point(r, 'pointerout', 0)
  assert.deepEqual(current(), ['FY24', 'FY24'])
  click('.fileBtn')
  assert.match(get('.source').textContent!, /S1239.*8.91 lakhs.*₹8,91,000/)
  click('[aria-label="Close filings"]')
  assert.equal(document.activeElement, get('.fileBtn'))
})
test('table and both accessible SVG descriptions use the same exact amounts', () => {
  act(() => root.render(<Harness key="parity" />))
  const desc = all('svg[role="img"]').map((el) => el.getAttribute('aria-label')!)
  click('.toggle button:last-child')
  const rows = all('tbody tr')
  assert.equal(rows.length, data.years.length)
  for (const [i, y] of data.years.entries()) {
    const cells = rows[i].querySelectorAll('td')
    for (const [j, k] of (['revenue', 'profit'] as const).entries()) {
      const value = y.account ? exact(y.account[k]) : '—'
      assert.ok(cells[j].textContent!.includes(value))
      assert.ok(desc[j].includes(y.account ? value : 'no accounts'))
    }
  }
})
test('10,000 source records render just five at once', () => {
  const row = JSON.parse(sample).filings[0]
  const data = build(
    JSON.stringify({
      filings: Array.from({ length: 10000 }, (_, i) => ({ ...row, id: String(i) })),
    }),
  )
  act(() => root.render(<Evidence rows={data.rows} />))
  assert.equal(all('.source').length, 5)
  click('.pages button:last-child')
  assert.match(get('.pages').textContent!, /2 of 2000/)
  const input = get('.findFiling input')
  const search = (term: string) =>
    act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(
        input,
        term,
      )
      input.dispatchEvent(new window.Event('input', { bubbles: true }))
    })
  search('9999')
  assert.match(get('.source').textContent!, /9999/)
  search('10000')
  assert.match(get('.source').textContent!, /Row 10000/)
  search('not-in-source')
  assert.equal(all('.source').length, 0)
  assert.match(get('.findFiling').textContent!, /No matching rows/)
  search('  incORporation ')
  assert.equal(all('.source').length, 5)
  assert.match(get('.pages').textContent!, /1 of 2000/)
  search('')
  assert.match(get('.findFiling').textContent!, /10,000 rows/)
  act(() => root.unmount())
})
