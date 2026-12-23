import { Landing } from './components/Landing'
import { NoteIndex } from './components/NoteIndex'
import { Header, Footer } from './components/Layout'
import { Introduction, useReportExit } from './components/ReportMotion'
import { useState, useEffect, useRef, useCallback } from 'react'
import {
  TriangleAlert,
  CalendarDays,
  CircleCheck,
  ArrowUp,
  ArrowDown,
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
  const [pages, setPages] = useState<Record<string, Note['rows']>>({})
  const onPage = useCallback((id: string, rows: Note['rows']) => {
    setPages((previous) => ({ ...previous, [id]: rows }))
  }, [])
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
          <div className="noteRail">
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
            {notes.length > 0 && <NoteIndex pages={pages} group={i} notes={notes} label={title} />}
          </div>
          <div className="noteBody">
            {!notes.length && (
              <p>
                {data.rows.length
                  ? 'The filings passed the checks described below.'
                  : 'There are no filings to check.'}
              </p>
            )}
            {notes.map((n, k) => (
              <article key={k} tabIndex={-1} id={'note-' + i + '-' + k}>
                <h4>
                  <ReportText text={n.title} />
                </h4>
                <p>
                  <ReportText text={n.body} />
                </p>
                {!!n.rows.length && (
                  <Disclosure
                    rows={n.rows}
                    noteId={'note-' + i + '-' + k}
                    onPage={onPage}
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
  filename,
  reset,
  close,
}: {
  data: Report
  filename?: string
  reset: () => void
  close: () => void
}) {
  const { years, latest, lead } = data
  const [chosen, choose] = useState<Year>()
  const selected = chosen ?? latest
  const special = years.findLast((y) => y.flagged)
  const [show, set] = useState(false)
  const caution = useRef<HTMLButtonElement>(null)
  const pin = (y: Year) => choose(y)
  return (
    <main className="reportEnter">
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
          <button className="link" onClick={close}>
            Close report
          </button>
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
        <a className="quality" href="#notes">
          <span>
            {count(data.rows.length, 'source row')} · {count(data.distinct, 'unique ID')}
          </span>
          <span className={data.review.length ? 'issueCount' : ''}>
            {data.review.length
              ? count(data.review.length, 'issue') + ' to review'
              : 'No issues flagged'}
          </span>
          <ArrowDown size={15} aria-hidden="true" />
        </a>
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
  const [state, set] = useState<State>({ revision: 0 })
  const ready = !!state.report?.rows.length
  const [download, setDownload] = useState<{ text: string; href: string }>()
  const input = useRef<HTMLInputElement>(null)
  const generation = useRef(0)
  const transition = useReportExit()
  const open = () => input.current?.click()
  const [busy, setBusy] = useState(false)
  function returnToReport() {
    if (window.location.hash)
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.querySelector<HTMLButtonElement>('header .upload')?.focus({ preventScroll: true })
  }
  function close() {
    generation.current++
    transition.cancel()
    setBusy(false)
    set({ revision: generation.current })
    document.title = 'Company story · FileSure concept'
    returnToReport()
  }
  async function load(file?: File) {
    const request = ++generation.current
    transition.cancel()
    setBusy(true)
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
      await transition.leave()
      if (request !== generation.current) return
      returnToReport()
      set({ report, text, filename: file?.name, revision: request })
      document.title = file
        ? 'Local report · Company story'
        : report.company.slice(0, 100) + ' · Company story'
    } catch (error) {
      if (request === generation.current) {
        returnToReport()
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
    return () => {
      generation.current++
    }
  }, [])
  useEffect(() => {
    if (!state.text) {
      setDownload(undefined)
      return
    }
    const href = URL.createObjectURL(new Blob([state.text], { type: 'application/json' }))
    setDownload({ text: state.text, href })
    return () => URL.revokeObjectURL(href)
  }, [state?.text])
  return (
    <div id="top">
      <Header busy={busy} open={open} hasReport={ready} />
      <div className="sr" role="status">
        {state.error && !busy
          ? ''
          : busy
            ? 'Reading filings…'
            : ready && state.report && !state.error
              ? 'Report ready for ' + state.report.company
              : state.report
                ? 'No filings found'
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
      {state.error && (
        <div className="wrap importError" role="alert">
          <span>
            <strong>{ready ? 'Couldn’t switch files.' : 'Couldn’t open this file.'}</strong>{' '}
            {state.error} {ready && 'The previous report is still shown.'}
          </span>
          <button className="link" onClick={open}>
            Choose another file
          </button>
          <button className="link" onClick={() => set({ ...state, error: undefined })}>
            Dismiss
          </button>
        </div>
      )}
      {ready && state.report ? (
        <ReportPage
          key={state.revision}
          data={state.report}
          filename={state.filename}
          close={close}
          reset={() => void load()}
        />
      ) : (
        <Landing
          key={state.revision}
          open={open}
          load={load}
          busy={busy}
          emptyFile={state.report ? state.filename || 'This file' : undefined}
        />
      )}
      <Footer
        open={open}
        ready={ready}
        filename={state.filename}
        href={state.report && download?.text === state.text ? download?.href : undefined}
        reset={() => void load()}
      />
    </div>
  )
}
