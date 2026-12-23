import { Reveal } from './Motion'
import { useState, useEffect, useMemo } from 'react'
import { ChevronDown, Files, Search, X } from 'lucide-react'
import type { Row } from '../data/validate'
import { str } from '../data/validate'
import { exact, fy, num } from '../data/format'
type IndexedPage = { noteId?: string; onPage?: (id: string, rows: Row[]) => void }
export function Evidence({
  rows,
  close,
  noteId,
  onPage,
}: { rows: Row[]; close?: () => void } & IndexedPage) {
  const [page, set] = useState(0)
  const size = 5
  const [query, filter] = useState('')
  const term = query.trim().toLowerCase()
  const matches = useMemo(
    () =>
      term
        ? rows.filter(
            (row) =>
              row.id.toLowerCase().includes(term) ||
              row.form.toLowerCase().includes(term) ||
              String(row.index) === term,
          )
        : rows,
    [rows, term],
  )
  const visible = useMemo(() => matches.slice(page * size, page * size + size), [matches, page])
  useEffect(() => {
    if (!noteId || !onPage) return
    onPage(noteId, visible)
    return () => onPage(noteId, [])
  }, [noteId, onPage, visible])
  return (
    <div className="evidence">
      {close && (
        <div className="row">
          <h4>
            <Files size={16} />
            Filing evidence
          </h4>
          <button onClick={close} aria-label="Close filings">
            <X size={18} />
          </button>
        </div>
      )}
      {!rows.length && <p>No filings in this file for the selected year.</p>}
      {rows.length > size && (
        <div className="findFiling">
          <label>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Find by filing ID, form or row number"
              placeholder="Filing ID, form or row"
              value={query}
              onChange={(event) => {
                filter(event.currentTarget.value)
                set(0)
              }}
            />
          </label>
          <span role="status">
            {term
              ? matches.length
                ? num(matches.length) + ' of ' + num(rows.length) + ' rows'
                : 'No matching rows'
              : num(rows.length) + ' rows'}
          </span>
        </div>
      )}
      {visible.map((r) => (
        <Source r={r} key={r.index} noteId={noteId} />
      ))}
      {matches.length > size && (
        <div className="pages">
          <button disabled={!page} onClick={() => set(page - 1)}>
            Previous
          </button>
          <span aria-live="polite">
            {page + 1} of {Math.ceil(matches.length / size)}
          </span>
          <button disabled={(page + 1) * size >= matches.length} onClick={() => set(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  )
}
function Source({ r, noteId }: { r: Row; noteId?: string }) {
  const [raw, show] = useState(false)
  const d = r.data,
    unit = str(d.unit)
  const conversion = (v: unknown, p?: number, u = unit) =>
    typeof v === 'number' && Number.isFinite(v)
      ? num(v, 10) + ' ' + (u || '(no unit)') + (p === undefined ? '' : ' = ' + exact(p))
      : 'Invalid or missing'
  return (
    <article
      className="source"
      id={noteId ? noteId + '-row-' + r.index : undefined}
      tabIndex={noteId ? -1 : undefined}
    >
      <h4>
        <code>{r.id || 'No ID'}</code>
        {r.form || 'Unknown form'}
        <small>Row {r.index}</small>
      </h4>
      <p>
        Filed {str(d.filed) || 'without a date'} ·{' '}
        {r.year
          ? fy(r.year) + (r.byDate ? ' (grouped by filing date)' : ' (declared)')
          : 'Year unavailable'}
      </p>
      {r.form === 'Accounts' && (
        <>
          <p>Revenue {conversion(d.revenue, r.revenue)}</p>
          <p>
            {(r.profit ?? 0) < 0 ? 'Loss' : 'Profit'} {conversion(d.profit, r.profit)}
          </p>
        </>
      )}
      {r.form === 'Incorporation' && (
        <p>
          Capital {conversion(d.capital_inr, r.amount, 'rupees')} · Directors{' '}
          {Array.isArray(d.directors) ? d.directors.map(str).join(', ') : 'unavailable'}
        </p>
      )}
      {r.form === 'Share allotment' && (
        <p>
          {typeof d.shares === 'number' && Number.isFinite(d.shares) ? num(d.shares) : 'Unknown'}{' '}
          shares · Raised {conversion(d.raised_inr, r.amount, 'rupees')}
        </p>
      )}
      {r.form.startsWith('Loan ') && (
        <p>
          {str(d.lender)} · {conversion(d.amount_inr, r.amount, 'rupees')}
        </p>
      )}
      {r.form.startsWith('Director ') && <p>{str(d.name)}</p>}
      {r.form === 'Annual return' &&
        typeof d.shareholders === 'number' &&
        Number.isFinite(d.shareholders) && <p>{num(d.shareholders)} shareholders</p>}
      <p className="decision">
        {[r.reason && 'Excluded. ' + r.reason, r.decision].filter(Boolean).join('. ') ||
          'Included in the timeline'}
      </p>
      <details onToggle={(e) => show(e.currentTarget.open)}>
        <summary>
          Raw JSON <ChevronDown size={14} />
        </summary>
        {raw && <pre>{JSON.stringify(r.raw, null, 2)}</pre>}
      </details>
    </article>
  )
}
export function Disclosure({
  rows,
  label = 'View filings',
  select,
  noteId,
  onPage,
}: {
  rows: Row[]
  label?: string
  select?: () => void
} & IndexedPage) {
  const [open, toggle] = useState(false)
  return (
    <div className="disclose">
      <button
        className="link"
        aria-expanded={open}
        onClick={() => {
          if (!open) select?.()
          toggle(!open)
        }}
      >
        {open ? 'Hide filings' : label}
        <ChevronDown size={16} />
      </button>
      <Reveal open={open}>
        <Evidence rows={rows} noteId={noteId} onPage={open ? onPage : undefined} />
      </Reveal>
    </div>
  )
}
