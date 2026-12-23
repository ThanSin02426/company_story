import { Header, Footer } from './components/Layout'
import { Introduction, useReportExit } from './components/ReportMotion'
import { useState, useEffect, useRef } from 'react'
import {
  TriangleAlert,
  CalendarDays,
  CircleCheck,
  ArrowUp,
  ChevronDown,
  ClipboardCheck,
} from 'lucide-react'
import { build, type Report, type Year, type Note } from './data/model'
import { fy, short, num } from './data/format'
import { Financials, type Selection } from './components/Financials'
import { Disclosure, Evidence } from './components/Evidence'
import { readLocal } from './data/import'
import { Reveal } from './components/Motion'

// Keep short amounts and fiscal year ranges together when text wraps.
// Long untrusted strings remain free to wrap on narrow screens.
function ReportText({ text, emphasise = false }: { text: string; emphasise?: boolean }) {
  return text.split(/(−?₹[\d,]+(?:\.\d+)?(?: lakh| crore)?|FY \d{4}–\d{2})/g).map((part, i) => {
    if (i % 2 === 0 || part.length > 24) return part
    if (emphasise && part.includes('₹')) return <strong key={i}>{part}</strong>
    return (
      <span key={i} className="unitText">
        {part}
      </span>
    )
  })
}
function Timeline({ years, selected, select }: Selection) {
  const [more, set] = useState(12)
  return (
    <section className="timelineBand" id="timeline">
      <div className="wrap">
        <div className="row">
          <h2>Timeline</h2>
          <a href="#financials">
            Back to financials <ArrowUp size={15} />
          </a>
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
                <p>
                  <ReportText text={y.summary} />
                </p>
                <Disclosure
                  rows={y.rows}
                  select={() => select(y)}
                  label={
                    y.rows.length ? 'View filings (' + num(y.rows.length) + ')' : 'Check evidence'
                  }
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
      </div>
    </section>
  )
}
function count(n: number, label: string) {
  return num(n) + ' ' + label + (n === 1 ? '' : 's')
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
        {count(data.rows.length, 'source row')} · {count(data.distinct, 'distinct filing ID')} ·{' '}
        {count(data.accounts.length, 'selected annual account')} across{' '}
        {count(data.years.length, 'financial year')}
      </p>
      {groups.map(([notes, title], i) => (
        <div
          className={
            'noteGroup ' +
            (i ? 'prepared' : notes.length ? 'review' : data.rows.length ? 'clear' : 'neutral')
          }
          key={i}
        >
          <h3>
            <span className="noteIcon">
              {i ? (
                <ClipboardCheck size={19} />
              ) : notes.length ? (
                <TriangleAlert size={19} />
              ) : data.rows.length ? (
                <CircleCheck size={19} />
              ) : (
                <ClipboardCheck size={19} />
              )}
            </span>
            {i || notes.length
              ? title
              : data.rows.length
                ? 'No issues flagged'
                : 'No data to review'}
          </h3>
          <div>
            {!notes.length && (
              <p>
                {data.rows.length
                  ? 'The filings passed the checks described below.'
                  : 'There are no filings to check.'}
              </p>
            )}
            {notes.map((n, k) => (
              <article key={k} id={'note-' + i + '-' + k}>
                <h4>
                  <ReportText text={n.title} />
                </h4>
                <p>
                  <ReportText text={n.body} />
                </p>
                {!!n.rows.length && (
                  <Disclosure
                    rows={n.rows}
                    label={'View source rows (' + num(n.rows.length) + ')'}
                  />
                )}
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
function ReportPage({
  data,
  entering,
  filename,
  reset,
}: {
  data: Report
  entering: boolean
  filename?: string
  reset: () => void
}) {
  const { years, latest, lead } = data
  const [chosen, choose] = useState<Year>()
  const selected = chosen ?? latest
  const special = years.findLast((y) => y.flagged)
  const [show, set] = useState(false)
  const caution = useRef<HTMLButtonElement>(null)
  const pin = (y: Year) => choose(y)
  return (
    <main className={entering ? 'reportEnter' : undefined}>
      <Introduction>
        <div className="metadata">
          {filename ? (
            <>
              <span className="localFile">
                <CircleCheck size={16} aria-hidden="true" />
                Local file · <bdi title={filename}>{filename}</bdi>
              </span>
              <button className="link" onClick={reset}>
                Reset to sample
              </button>
            </>
          ) : (
            <span className="tag">Fictional example</span>
          )}
          {!!years.length && (
            <div className="period">
              <CalendarDays size={16} />
              {fy(years[0].year)}
              {years.length > 1 ? ' to ' + fy(years.at(-1)!.year) : ''}
            </div>
          )}
        </div>
        <h1>{data.company}</h1>
        <p className="lead">
          <ReportText text={lead.outcome + ' ' + lead.history} emphasise />
        </p>
        {special && (
          <>
            <div className="caution">
              <TriangleAlert size={18} />
              <div>
                {fy(special.year)} revenue was filed as{' '}
                <strong>{short(special.account!.revenue)}</strong>. Check the unit before comparing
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
            <Reveal open={show}>
              <Evidence
                rows={[special.account!]}
                close={() => {
                  set(false)
                  caution.current?.focus()
                }}
              />
            </Reveal>
          </>
        )}
        {!special && data.review.length > 0 && (
          <div className="caution">
            <TriangleAlert size={18} />
            <a href="#notes">Review limitations in the source data</a>
          </div>
        )}
      </Introduction>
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
type State = { report?: Report; text?: string; error?: string; filename?: string; revision: number }

export function App({ sampleUrl }: { sampleUrl: string }) {
  const [state, set] = useState<State>()
  const [download, setDownload] = useState<{ text: string; href: string }>()
  const input = useRef<HTMLInputElement>(null)
  const generation = useRef(0)
  const transition = useReportExit()
  const open = () => input.current?.click()
  const [busy, setBusy] = useState(false)
  function returnToReport() {
    if (window.location.hash) history.replaceState(null, '', location.pathname + location.search)
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.querySelector<HTMLButtonElement>('header .upload')?.focus({ preventScroll: true })
  }
  async function load(file?: File) {
    const request = ++generation.current
    transition.cancel()
    if (state) setBusy(true)
    try {
      let text: string
      if (file) text = await readLocal(file)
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
      if (state) {
        await transition.leave()
        if (request !== generation.current) return
        returnToReport()
      }
      set({ report, text, filename: file?.name, revision: request })
      document.title = file
        ? 'Local report · Company story'
        : report.company.slice(0, 100) + ' · Company story'
    } catch (error) {
      if (request === generation.current) {
        if (state) returnToReport()
        set((previous) => ({
          ...previous,
          revision: previous?.revision ?? request,
          error:
            error instanceof Error && !(error instanceof TypeError)
              ? error.message
              : 'Could not read the file. Try again or open a local copy.',
        }))
      }
    } finally {
      if (request === generation.current) setBusy(false)
    }
  }
  useEffect(() => {
    void load()
    return () => {
      generation.current++
    }
  }, [])
  useEffect(() => {
    if (!state?.text) return
    const href = URL.createObjectURL(new Blob([state.text], { type: 'application/json' }))
    setDownload({ text: state.text, href })
    return () => URL.revokeObjectURL(href)
  }, [state?.text])
  if (!state)
    return (
      <p className="wrap" role="status">
        Reading the filings…
      </p>
    )
  return (
    <div id="top">
      <Header busy={busy} open={open} hasReport={!!state.report} />
      <div className="sr" role="status">
        {busy
          ? 'Reading filings…'
          : state.report && !state.error
            ? 'Report ready for ' + state.report.company
            : ''}
      </div>
      <input
        hidden
        type="file"
        accept=".json,application/json"
        ref={input}
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) void load(file)
        }}
      />
      {state.error && state.report && (
        <div className="wrap importError" role="alert">
          <span>
            <strong>Couldn’t switch files.</strong> {state.error} The previous report is still
            shown.
          </span>
          <button className="link" onClick={open}>
            Choose another file
          </button>
          <button className="link" onClick={() => set({ ...state, error: undefined })}>
            Dismiss
          </button>
        </div>
      )}
      {state.report ? (
        <ReportPage
          key={state.revision}
          data={state.report}
          filename={state.filename}
          entering={state.revision > 1}
          reset={() => void load()}
        />
      ) : (
        <main className="wrap error" role="alert">
          <h1>Couldn’t load this report</h1>
          <p>{state.error}</p>
          <button className="outline" onClick={() => void load()}>
            Retry sample
          </button>
        </main>
      )}
      <Footer
        open={open}
        ready={!!state.report}
        filename={state.filename}
        href={state.report && download?.text === state.text ? download?.href : undefined}
        reset={() => void load()}
      />
    </div>
  )
}
