import { createRoot } from 'react-dom/client'
import { useState, useEffect, useRef } from 'react'
import {
  TriangleAlert,
  CalendarDays,
  FileJson,
  Download,
  ChevronDown,
  ClipboardCheck,
} from 'lucide-react'
import { build, type Report, type Year, type Note } from './data/model'
import { fy } from './data/format'
import { Financials, type Selection } from './components/Financials'
import { Disclosure, Evidence } from './components/Evidence'
import './style.css'

function Header({ custom }: { custom: boolean }) {
  const [current, set] = useState('financials')
  useEffect(() => {
    function scroll() {
      const reached = (id: string) =>
        (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 150
      set(
        reached('notes') ||
          window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1
          ? 'notes'
          : reached('timeline')
            ? 'timeline'
            : 'financials',
      )
    }
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  return (
    <header>
      <div className="wrap">
        <a className="brand" href="#top" aria-label="FileSure concept, company story">
          <span className="logo">
            <svg viewBox="0 0 22 22" aria-hidden="true">
              <path
                fill="currentColor"
                d="M1 1h3v3h3V1h3v9H1zM12 1h9v6h-4v3h-5zM1 12h9v7H7v2H4v-3H1zM12 12h6v4h-6z"
              />
            </svg>
            FILESURE
          </span>
          <span className="name">Company story</span>
        </a>
        <span className="tag">{custom ? 'Local file' : 'Fictional example'}</span>
        <nav>
          {[
            ['financials', 'Financials'],
            ['timeline', 'Timeline'],
            ['notes', 'Data notes'],
          ].map(([id, label]) => (
            <a key={id} aria-current={current === id ? 'location' : undefined} href={'#' + id}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
function Timeline({ years, selected, select }: Selection) {
  const [more, set] = useState(12)
  return (
    <section className="wrap" id="timeline">
      <div className="row">
        <h2>Timeline</h2>
        <a href="#financials">Back to financials</a>
      </div>
      <ol>
        {years.slice(0, more).map((y) => (
          <li key={y.year} className={selected === y ? 'current' : ''}>
            <button className="yr" aria-pressed={selected === y} onClick={() => select(y)}>
              {fy(y.year)}
            </button>
            <div className="story">
              <h3>
                <button aria-pressed={selected === y} onClick={() => select(y)}>
                  {y.headline}
                  {y.flagged && <TriangleAlert size={17} />}
                </button>
              </h3>
              <p>{y.summary}</p>
              <Disclosure
                rows={y.rows}
                select={() => select(y)}
                label={y.rows.length ? 'View filings (' + y.rows.length + ')' : 'Check evidence'}
              />
            </div>
          </li>
        ))}
      </ol>
      {more < years.length && (
        <button className="outline" onClick={() => set(more + 12)}>
          Show more years
        </button>
      )}
    </section>
  )
}
function Notes({ data }: { data: Report }) {
  const groups: [Note[], string][] = [
    [data.review, 'Needs review'],
    [data.prepared, 'How we prepared the figures'],
  ]

  return (
    <section className="wrap" id="notes">
      <h2>Data notes</h2>
      <p>
        {data.rows.length} source rows · {data.distinct} distinct filing IDs ·{' '}
        {data.accounts.length} selected annual accounts across {data.years.length} financial years
      </p>
      {groups.map(([notes, title], i) => (
        <div className="noteGroup" key={i}>
          <h3>
            {i ? <ClipboardCheck size={20} /> : <TriangleAlert size={20} />}
            {title}
          </h3>
          <div>
            {!notes.length && <p>No issues detected by these checks.</p>}
            {notes.map((n, k) => (
              <article key={k} id={'note-' + i + '-' + k}>
                <h4>{n.title}</h4>
                <p>{n.body}</p>
                {!!n.rows.length && (
                  <Disclosure rows={n.rows} label={'View source rows (' + n.rows.length + ')'} />
                )}
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
function ReportPage({ data }: { data: Report }) {
  const { years, latest, lead } = data
  const [chosen, choose] = useState<Year>()
  const selected = chosen ?? latest
  const special = years.findLast((y) => y.flagged)
  const [show, set] = useState(false)
  const caution = useRef<HTMLButtonElement>(null)
  const pin = (y: Year) => choose(y)
  return (
    <main>
      <section className="intro">
        <div className="wrap">
          {!!years.length && (
            <div className="period">
              <CalendarDays size={16} />
              {fy(years[0].year)}
              {years.length > 1 ? ' to ' + fy(years.at(-1)!.year) : ''}
            </div>
          )}
          <h1>{data.company}</h1>
          <p className="lead">
            {lead.outcome
              .split(/(−?₹[\d,.]+(?: lakh| crore)?)/g)
              .map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s))}{' '}
            {lead.history}
          </p>
          {special && (
            <>
              <div className="caution">
                <TriangleAlert size={18} />
                <div>
                  {fy(special.year)} revenue looks unusually low. Check the unit before comparing
                  years.{' '}
                  <button
                    ref={caution}
                    className="link"
                    aria-expanded={show}
                    onClick={() => {
                      set(!show)
                      if (!show) pin(special)
                    }}
                  >
                    {show ? 'Hide filing' : 'Review filing'}
                    <ChevronDown size={15} />
                  </button>
                </div>
              </div>
              {show && (
                <Evidence
                  rows={[special.account!]}
                  close={() => {
                    set(false)
                    caution.current?.focus()
                  }}
                />
              )}
            </>
          )}
          {!special && data.review.length > 0 && (
            <div className="caution">
              <TriangleAlert size={18} />
              <a href="#notes">Review limitations in the source data</a>
            </div>
          )}
        </div>
      </section>
      {selected ? (
        <>
          <Financials years={years} selected={selected} select={pin} />
          <Timeline years={years} selected={selected} select={pin} />
        </>
      ) : (
        <section className="wrap" id="financials">
          <h2>No reportable years</h2>
          <p id="timeline">
            Check the filings array and the original dates, or open a different file.
          </p>
        </section>
      )}
      <Notes data={data} />
    </main>
  )
}
type State = { report?: Report; text?: string; error?: string; custom: boolean }
const sampleUrl = import.meta.env.BASE_URL + 'filings.json'
function App() {
  const [state, set] = useState<State>()
  const [link, url] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const generation = useRef(0)
  async function load(file?: File) {
    const request = ++generation.current
    try {
      let text: string
      if (file) text = await file.text()
      else {
        const bundled = document.getElementById('sample')?.textContent
        if (bundled) text = JSON.parse(bundled)
        else {
          const response = await fetch(sampleUrl)
          if (!response.ok)
            throw Error('The sample file is unavailable. Check the site files, then retry.')
          text = await response.text()
        }
      }
      if (request !== generation.current) return
      const report = build(text)
      set({ report, text, custom: !!file })
      document.title = report.company.slice(0, 100) + ' · Company story'
    } catch (error) {
      if (request === generation.current)
        set({
          custom: !!file,
          error:
            error instanceof Error && !(error instanceof TypeError)
              ? error.message
              : 'Could not read the file. Try again or open a local copy.',
        })
    }
  }
  useEffect(() => {
    void load()
  }, [])
  useEffect(() => {
    if (!state?.text) return
    const href = URL.createObjectURL(new Blob([state.text], { type: 'application/json' }))
    url(href)
    return () => URL.revokeObjectURL(href)
  }, [state])
  if (!state)
    return (
      <p className="wrap" role="status">
        Reading the filings…
      </p>
    )
  return (
    <div id="top">
      <Header custom={state.custom} />
      {state.report ? (
        <ReportPage key={generation.current} data={state.report} />
      ) : (
        <main className="wrap error" role="alert">
          <h1>Couldn’t load this report</h1>
          <p>{state.error}</p>
        </main>
      )}
      <footer>
        <div className="wrap">
          <div>
            <b>Company story · FileSure concept</b>
            <p>
              {state.custom
                ? 'Local files stay in this browser.'
                : state.report?.note || 'Fictional example'}
            </p>
          </div>
          <div className="actions">
            {state.report && (
              <a download="filings.json" href={link}>
                <Download size={16} />
                Original JSON
              </a>
            )}
            <input
              type="file"
              hidden
              accept=".json,application/json"
              ref={input}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  void load(file)
                  window.scrollTo({ top: 0, behavior: 'instant' })
                }
                e.target.value = ''
              }}
            />
            <button className="link" onClick={() => input.current?.click()}>
              <FileJson size={16} />
              Open JSON
            </button>
            {(state.custom || state.error) && (
              <button
                className="outline"
                onClick={() => {
                  void load()
                  window.scrollTo({ top: 0, behavior: 'instant' })
                }}
              >
                Reset to sample
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
