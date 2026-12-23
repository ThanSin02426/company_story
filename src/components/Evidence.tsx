import { Reveal } from './Motion'
import { useState } from 'react'
import { ChevronDown, Files, X } from 'lucide-react'
import type { Row } from '../data/validate'
import { str } from '../data/validate'
import { exact, fy, num } from '../data/format'
export function Evidence({ rows, close }: { rows: Row[]; close?: () => void }) {
  const [page, set] = useState(0)
  const size = 5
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
      {rows.slice(page * size, page * size + size).map((r) => (
        <Source r={r} key={r.index} />
      ))}
      {rows.length > size && (
        <div className="pages">
          <button disabled={!page} onClick={() => set(page - 1)}>
            Previous
          </button>
          <span aria-live="polite">
            {page + 1} of {Math.ceil(rows.length / size)}
          </span>
          <button disabled={(page + 1) * size >= rows.length} onClick={() => set(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  )
}
function Source({ r }: { r: Row }) {
  const [raw, show] = useState(false)
  const d = r.data,
    unit = str(d.unit)
  const conversion = (v: unknown, p?: number, u = unit) =>
    typeof v === 'number' && Number.isFinite(v)
      ? num(v, 10) + ' ' + (u || '(no unit)') + (p === undefined ? '' : ' = ' + exact(p))
      : 'Invalid or missing'
  return (
    <article className="source">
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
}: {
  rows: Row[]
  label?: string
  select?: () => void
}) {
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
        <Evidence rows={rows} />
      </Reveal>
    </div>
  )
}
