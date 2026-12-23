import { Reveal, Viewport } from './Motion'
import { useRef, useState } from 'react'
import {
  ChartNoAxesCombined,
  Table2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Files,
  TriangleAlert,
} from 'lucide-react'
import { Plot } from './Plot'
import { Evidence, Disclosure } from './Evidence'
import type { Year } from '../data/model'
import { exact, fy } from '../data/format'
export type Selection = { years: Year[]; selected: Year; select: (y: Year) => void }
export function Financials({ years, selected, select }: Selection) {
  const [table, view] = useState(false)
  const [hover, preview] = useState<Year>()
  const [evidence, show] = useState<Year>()
  const [interacted, explore] = useState(false)
  const active = hover ?? selected
  const current = years.indexOf(selected)
  const button = useRef<HTMLButtonElement>(null)
  function pin(y: Year) {
    if (!y) return
    select(y)
    preview(undefined)
    explore(true)
    show(undefined)
  }
  const props = {
    years,
    active,
    preview,
    pin,
  }
  return (
    <section id="financials" className="wrap">
      <div className="row heading">
        <h2>Financials</h2>
        <div className="toggle" role="group" aria-label="Financial view">
          <button aria-pressed={!table} onClick={() => view(false)}>
            <ChartNoAxesCombined size={16} />
            Chart
          </button>
          <button
            aria-pressed={table}
            onClick={() => {
              view(true)
              preview(undefined)
            }}
          >
            <Table2 size={16} />
            Table
          </button>
        </div>
      </div>
      <div className="panel">
        <Viewport table={table}>
          {table ? (
            <Amounts years={years} selected={selected} select={pin} />
          ) : (
            <div className="plots">
              <Plot metric="revenue" {...props} />
              <Plot metric="profit" {...props} />
            </div>
          )}
        </Viewport>
        <div className="selection">
          <div className="picker">
            <button
              aria-label="Previous financial year"
              disabled={!current}
              onClick={() => pin(years[current - 1])}
            >
              <ChevronLeft size={18} />
            </button>
            <div>
              <select
                aria-label="Financial year"
                onFocus={() => preview(undefined)}
                value={active.year}
                onChange={(e) => pin(years[e.target.selectedIndex])}
              >
                {years.map((y) => (
                  <option key={y.year} value={y.year}>
                    {fy(y.year)}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </div>
            <button
              aria-label="Next financial year"
              disabled={current === years.length - 1}
              onClick={() => pin(years[current + 1])}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="detail" aria-live="polite">
            <span className="sr">
              {fy(active.year)}.{' '}
              {active.account
                ? 'Revenue ' +
                  exact(active.account.revenue) +
                  ', profit or loss ' +
                  exact(active.account.profit) +
                  '. '
                : ''}
            </span>
            {/* Size the live region to the longest short summary at the actual
              wrap width. Very long custom text remains free to grow. */}
            {years.map(
              (y) =>
                y.detail.length < 240 && (
                  <span
                    key={y.year}
                    aria-hidden="true"
                    className="sizer"
                    data-copy={
                      (y.flagged ? '⚠  ' : '') +
                      y.detail +
                      (y.margin ? ' Profit margin ' + y.margin + '.' : '') +
                      (!y.flagged && y.caution ? ' ' + y.caution : '')
                    }
                  />
                ),
            )}
            <span key={'detail' + active.year} className="message">
              {active.flagged && <TriangleAlert size={16} />}
              {active.detail}
              {active.margin && <span className="marginText"> Profit margin {active.margin}.</span>}
              {active.caution &&
                !active.flagged &&
                (interacted || !!hover || active !== years.at(-1)) && (
                  <span className="warning"> {active.caution}</span>
                )}
            </span>
          </div>
          <button
            className="fileBtn"
            aria-label={evidence === selected ? 'Hide filings' : 'View filings'}
            ref={button}
            aria-expanded={evidence === selected}
            onClick={() => show(evidence === selected ? undefined : selected)}
          >
            <Files size={16} />
            <span>
              <span className="verb">{evidence === selected ? 'Hide ' : 'View '}</span>filings
            </span>
          </button>
        </div>
        <Reveal open={evidence === selected}>
          <Evidence
            key={(evidence ?? selected).year}
            rows={(evidence ?? selected).rows}
            close={() => {
              show(undefined)
              button.current?.focus({ preventScroll: true })
            }}
          />
        </Reveal>
      </div>
      <p className="hint">
        {table ? (
          'Amounts are in Indian rupees. Select a financial year to follow it in both charts.'
        ) : (
          <>
            <span>Financial years are labelled by ending year.</span>{' '}
            <span className="mouse">Hover to preview or click to select.</span>
            <span className="touch">Tap a year to select it.</span>
          </>
        )}
      </p>
    </section>
  )
}
function Amounts({ years, selected, select }: Selection) {
  return (
    <table>
      <caption className="sr">Financial results in exact Indian rupees</caption>
      <thead>
        <tr>
          <th>Financial year</th>
          <th>Revenue (₹)</th>
          <th>Profit or loss (₹)</th>
          <th>Data notes and sources</th>
        </tr>
      </thead>
      <tbody>
        {years.map((y) => (
          <tr key={y.year} className={selected === y ? 'selected' : ''}>
            <th scope="row">
              <button className="link" aria-pressed={selected === y} onClick={() => select(y)}>
                {fy(y.year)}
              </button>
            </th>
            <td data-label="Revenue">{y.account ? exact(y.account.revenue) : '—'}</td>
            <td data-label="Profit or loss">
              {y.account ? (y.account.profit < 0 ? 'Loss ' : '') + exact(y.account.profit) : '—'}
            </td>
            <td>
              {!y.account
                ? (y.problem ?? 'No accounts in this file')
                : y.revised
                  ? 'Revised accounts'
                  : y.rows.some((r) => r.duplicate)
                    ? 'Duplicate counted once'
                    : ''}
              {y.caution && (
                <span className="warning">
                  {y.flagged ? 'Unit needs review. ' : ''}
                  {y.caution}
                </span>
              )}
              <Disclosure rows={y.rows} select={() => select(y)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
