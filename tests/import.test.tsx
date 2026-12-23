import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { act } from 'react'
import { JSDOM } from 'jsdom'
import { App } from '../src/App'
import { build } from '../src/data/model'
import { downloadName, fileLimit, readLocal } from '../src/data/import'

const sample = readFileSync('public/filings.json', 'utf8')
const original = JSON.parse(sample)
const { window } = new JSDOM('<div id="root"></div>', {
  url: 'https://report.example/',
  pretendToBeVisual: true,
})
const { document } = window
window.scrollTo = () => {}
class Observer {
  observe() {}
  disconnect() {}
}
const requests: string[] = []
Object.assign(globalThis, {
  window,
  document,
  ResizeObserver: Observer,
  IS_REACT_ACT_ENVIRONMENT: true,
  fetch: async (url: string) => {
    requests.push(url)
    return new Response(sample)
  },
})
const { createRoot } = await import('react-dom/client')
const node = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!
const input = () => node<HTMLInputElement>('input[type=file]')
async function choose(file?: File) {
  await act(async () => {
    Object.defineProperty(input(), 'files', { configurable: true, value: file ? [file] : [] })
    input().dispatchEvent(new window.Event('change', { bubbles: true }))
  })
}
const local = (text: string, name = 'sample.json') =>
  new File([text], name, { type: 'application/json' })
test('local import, cancellation, repeat, failed switch, empty data, 10k rows and reset keep local data off the network', async () => {
  const root = createRoot(node('#root'))
  await act(async () => root.render(<App sampleUrl="./filings.json" />))
  assert.equal(node('#financials'), null)
  assert.equal(node('#notes'), null)
  assert.equal(node('main').textContent!.includes(original.company), false)
  assert.deepEqual(requests, [])
  let picker = 0
  input().addEventListener('click', () => picker++)
  act(() => node('header .upload').click())
  assert.equal(picker, 1)
  const company = '<em>Lakeview Components</em>'
  const name = 'annual-'.repeat(25) + 'report.json'
  const content = JSON.stringify({ company, filings: [original.filings[1]] })
  const file = local(content, name)
  await choose(file)
  assert.equal(node('h1').textContent, company)
  assert.match(
    node('#notes > p').textContent!,
    /1 source row · 1 distinct filing ID · 1 selected annual account across 1 financial year$/,
  )
  assert.equal(node('h1 em'), null)
  assert.equal(node('.localFile bdi').textContent, name)
  assert.equal(document.title.includes('Lakeview'), false)
  const link = node<HTMLAnchorElement>('a[download]')
  assert.equal(await (await import('node:buffer')).resolveObjectURL(link.href)?.text(), content)
  await choose()
  assert.equal(node('h1').textContent, company)
  await choose(local('{'))
  assert.match(node('[role=alert]').textContent!, /syntax errors/)
  assert.equal(node('h1').textContent, company)
  act(() => node('[role=alert] button').click())
  assert.equal(picker, 2)
  await choose(file)
  assert.equal(node('[role=alert]'), null)
  await choose(local('{"filings":[]}'))
  assert.equal(node('h1').textContent, 'No filings found')
  assert.equal(node('#notes'), null)
  assert.equal(node('#timeline'), null)
  const filings = Array.from({ length: 10000 }, (_, i) => ({
    ...original.filings[2],
    id: String(i),
  }))
  await choose(local(JSON.stringify({ company: 'Volume', filings })))
  assert.match(node('#notes > p').textContent!, /10,000 source rows/)
  assert.deepEqual(requests, [])
  await act(async () => node('.metadata button').click())
  assert.equal(node('h1').textContent, original.company)
  assert.equal(node('.localFile'), null)
  assert.deepEqual(requests, ['./filings.json'])
  act(() => root.unmount())
})
test('size, row count and nesting limits, BOM and download filenames', async () => {
  let read = false
  await assert.rejects(
    readLocal({
      size: fileLimit + 1,
      text: async () => {
        read = true
        return ''
      },
    } as File),
    /20 MiB/,
  )
  assert.equal(read, false)
  assert.throws(() => build(JSON.stringify({ filings: Array(100001).fill(null) })), /100,000/)
  assert.throws(() => build('{"filings":' + '['.repeat(45) + ']'.repeat(45) + '}'), /nesting/)
  assert.equal(await readLocal(local('\uFEFF{}')), '{}')
  assert.match(downloadName('../../unsafe.html'), /^[A-Za-z0-9_-]+\.json$/)
})
test('production policy restricts scripts, network destinations, frames and content sniffing', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'))
  const headers = new Map<string, string>(
    config.headers[0].headers.map(({ key, value }: { key: string; value: string }) => [key, value]),
  )
  const csp = headers.get('Content-Security-Policy')!.split('; ')
  for (const rule of [
    "default-src 'none'",
    "connect-src 'self'",
    "script-src 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ])
    assert.ok(csp.includes(rule))
  assert.equal(headers.get('X-Content-Type-Options'), 'nosniff')
  assert.doesNotMatch(readFileSync('index.html', 'utf8'), / style=|<style>/)
})
test('only a validated new report animates, reduced motion skips the fade, and the footer resets', async () => {
  let animate = true
  const effects: string[] = []
  const media = { matches: false, addEventListener() {}, removeEventListener() {} }
  Object.assign(window, {
    matchMedia: (query: string) => ({ ...media, matches: animate && !query.includes('any-hover') }),
  })
  Object.assign(window.HTMLElement.prototype, {
    animate(this: HTMLElement) {
      if (this.tagName === 'MAIN') effects.push(this.querySelector('h1')!.textContent!)
      return { finished: Promise.resolve(), cancel() {} }
    },
  })
  const root = createRoot(node('#root'))
  await act(async () => root.render(<App sampleUrl="./filings.json" />))
  await choose(local('{'))
  assert.equal(effects.length, 0)
  const landing = node('h1').textContent
  await choose(local(JSON.stringify({ ...original, company: 'New Name' })))
  assert.deepEqual(effects, [landing])
  assert.equal(node('.reportEnter h1').textContent, 'New Name')
  animate = false
  await act(async () => node('footer .resetSample').click())
  assert.equal(node('h1').textContent, original.company)
  assert.equal(effects.length, 1)
  for (const link of document.querySelectorAll<HTMLAnchorElement>('footer a[href^="#"]')) {
    assert.ok(document.getElementById(link.hash.slice(1)))
  }
  act(() => root.unmount())
})
test('an older file still being read cannot replace a later selection', async () => {
  const root = createRoot(node('#root'))
  await act(async () => root.render(<App sampleUrl="./filings.json" />))
  let finish!: (text: string) => void
  const slow = local('', 'older.json')
  const pending = new Promise<string>((resolve) => {
    finish = resolve
  })
  Object.defineProperty(slow, 'text', { value: () => pending })
  await choose(slow)
  await choose(local(JSON.stringify({ ...original, company: 'Latest' }), 'latest.json'))
  await act(async () => finish('{"company":"Outdated","filings":[]}'))
  assert.equal(node('h1').textContent, 'Latest')
  assert.equal(node('header').getAttribute('aria-busy'), 'false')
  act(() => root.unmount())
})

test('note links reference real evidence, footer actions share one local file input', async () => {
  const root = createRoot(node('#root'))
  await act(async () => root.render(<App sampleUrl="./filings.json" />))
  await act(async () => node('.sampleAction').click())
  assert.equal(node('h1').textContent, original.company)
  assert.match(node('.quality').textContent!, /19 source rows.*18 unique IDs.*3 issues/)
  const model = build(sample)
  const links = document.querySelectorAll<HTMLAnchorElement>('.noteIndex a')
  const notes = [...model.review, ...model.prepared]
  assert.equal(links.length, notes.length)
  links.forEach((a, i) => {
    assert.ok(a.textContent!.includes(notes[i].title))
    assert.ok(node(a.hash + ' h4').textContent!.includes(notes[i].title))
    assert.equal(a.lastElementChild!.firstChild!.textContent, String(notes[i].rows.length))
  })
  assert.equal(node('footer .paperEdge').getAttribute('aria-hidden'), 'true')
  let calls = 0
  input().addEventListener('click', () => calls++)
  act(() => node('footer .openFile').click())
  assert.equal(calls, 1)
  assert.ok(node('footer a[download]').textContent!.includes('sample'))
  await choose(local('{"filings":[]}'))
  assert.equal(node('.noteIndex'), null)
  assert.ok(node('.pitch bdi').textContent!.includes('sample.json'))
  act(() => root.unmount())
})

test('drop, inspect an indexed row, then close the report without fetching the sample', async () => {
  const root = createRoot(node('#root'))
  const before = requests.length
  await act(async () => root.render(<App sampleUrl="./filings.json" />))
  const drop = async (files: File[]) =>
    act(async () => {
      node('.dropTarget').dispatchEvent(
        Object.assign(new window.Event('drop', { bubbles: true, cancelable: true }), {
          dataTransfer: { files },
        }),
      )
    })
  await drop([local(sample), local(sample)])
  assert.match(node('[role=alert]').textContent!, /one JSON/)
  await drop([local(sample)])
  assert.equal(node('h1').textContent, original.company)
  act(() => node('.prepared .disclose > button').click())
  const links = document.querySelectorAll<HTMLAnchorElement>('.prepared .pageLinks a')
  assert.equal(links.length, 2)
  for (const a of links) assert.equal(node(a.hash + ' code').textContent, 'S1081')
  assert.notEqual(links[0].hash, links[1].hash)
  act(() => node('.metadata button:last-of-type').click())
  assert.ok(node('.dropTarget'))
  assert.equal(document.querySelectorAll('a[href^="blob:"]').length, 0)
  const template = node<HTMLAnchorElement>('a[download]')
  assert.equal(template.download, 'filings-template.json')
  assert.equal(build(decodeURIComponent(template.href.split(',')[1])).accounts.length, 1)
  assert.equal(requests.length, before)
  act(() => root.unmount())
})
