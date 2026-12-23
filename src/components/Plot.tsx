import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { geometry, gapLabel } from '../data/plot'
import { TriangleAlert } from 'lucide-react'
import type { Year } from '../data/model'
import { fy, short, exact, num } from '../data/format'
type Metric = 'revenue' | 'profit'
interface Props {
  years: Year[]
  metric: Metric
  active: Year
  preview: (year?: Year) => void
  pin: (year: Year) => void
  showValue: boolean
}
function scale(values: number[]) {
  const high = Math.max(...values, 0),
    low = Math.min(...values, 0)
  const step = (high - low || 400) / 4
  const magnitude = 10 ** Math.floor(Math.log10(step))
  const interval =
    ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * magnitude >= step) ?? 10) * magnitude
  const top = Math.ceil(high / interval) || (!low ? 4 : 0),
    bottom = Math.floor(low / interval)
  const factor = Math.max(high, -low) >= 2e9 ? 1e9 : Math.max(high, -low) >= 1e7 ? 1e7 : 100
  return {
    ticks: Array.from({ length: top - bottom + 1 }, (_, i) => (top - i) * interval),
    factor,
    unit: factor === 1e9 ? '₹ crore' : factor === 1e7 ? '₹ lakh' : '₹',
  }
}
export function Plot({ years, metric, active, preview, pin, showValue }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, width] = useState(480)
  useLayoutEffect(() => {
    const element = ref.current!
    const observer = new ResizeObserver(([entry]) => width(Math.round(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const title = metric === 'profit' ? 'Profit or loss' : 'Revenue'
  const value = active.account?.[metric]
  const { ticks, unit, factor } = scale(
    years.flatMap((y) => (y.account ? [y.account[metric]] : [])),
  )
  const label = (v: number) => {
    const n = v / factor
    return Math.abs(n) >= 1e5 ? n.toExponential(1) : num(n, 6).replace('-', '−')
  }
  const left = 36
  const height = w < 380 ? 164 : 186,
    top = 14,
    base = height - 30
  const { center: x, step, stride, indexAt } = geometry(w, years.length, left)
  const y = (p: number) => top + ((base - top) * (ticks[0] - p)) / (ticks[0] - ticks.at(-1)!)
  const hot = years.indexOf(active)
  const segments: number[][] = []
  years.forEach((entry, i) => {
    if (!entry.account) return
    if (!years[i - 1]?.account) segments.push([])
    segments.at(-1)!.push(i)
  })
  const selected = x(hot)
  const pick = (el: Element, position: number) => {
    const box = el.getBoundingClientRect()
    return years[indexAt(((position - box.left) * w) / box.width)]
  }
  const desc = useMemo(
    () =>
      years
        .map(
          (t) =>
            fy(t.year) +
            ' ' +
            (t.account
              ? exact(t.account[metric]) + (t.flagged ? ' (unit under review)' : '')
              : t.problem || 'no accounts'),
        )
        .join(', '),
    [years, metric],
  )
  const gap = years.findIndex((t) => !t.account)

  return (
    <figure className={metric}>
      <figcaption>
        <h3>
          <svg aria-hidden="true" width="24" height="14">
            <path d="M1 7H23" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="12" cy="7" r="4" fill="currentColor" />
          </svg>
          {title}
        </h3>
        <span className="units">{unit}</span>
        <b
          className={
            'readout' + (value !== undefined && value < 0 && metric === 'profit' ? ' loss' : '')
          }
          aria-hidden={!showValue}
        >
          <span key={active.year}>
            {value === undefined ? (active.problem ? 'Withheld' : 'No accounts') : short(value)}
            {value !== undefined && value < 0 && metric === 'profit' ? ' loss' : ''}
          </span>
        </b>
      </figcaption>
      <div
        className="plot"
        ref={ref}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') preview(pick(e.currentTarget, e.clientX))
        }}
        onPointerLeave={() => preview()}
        onClick={(e) => pin(pick(e.currentTarget, e.clientX))}
      >
        <svg
          width="100%"
          height={height}
          role="img"
          aria-label={title + ' in ' + unit + '. ' + desc}
        >
          <g key={'cursor' + w} className="cursor" transform={'translate(' + selected + ' 0)'}>
            <rect
              x={-step * 0.46}
              width={step * 0.92}
              y={top - 7}
              height={base - top + 14}
              rx={5}
              fill="#FCEFFF"
            />
            <line y1={top - 5} y2={base + 5} stroke="#c497cc" strokeDasharray="3 3" />
          </g>
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={left}
                x2={w - 4}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? '#99a1ad' : '#e5e7eb'}
                strokeWidth={t === 0 ? 1.4 : 1}
              />
              <text
                x={left - 9}
                y={y(t) + 4}
                textAnchor="end"
                textLength={label(t).length > 4 ? 30 : undefined}
                lengthAdjust="spacingAndGlyphs"
              >
                {label(t)}
              </text>
            </g>
          ))}
          {segments.map((s) => {
            const path = s
              .map((i, j) => (j ? 'L' : 'M') + x(i) + ' ' + y(years[i].account![metric]))
              .join(' ')
            return (
              <g key={s[0]}>
                <path
                  d={path + ' L' + x(s.at(-1)!) + ' ' + y(0) + ' H' + x(s[0]) + 'Z'}
                  fill="var(--area)"
                />
                <path
                  d={path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </g>
            )
          })}
          {years.map((t, i) => {
            const p = t.account?.[metric],
              xx = x(i),
              yy = y(p ?? 0),
              on = hot === i
            const gapText = gapLabel(step, on, i === gap, !!t.problem)
            const labelHere =
              on || ((years.length - 1 - i) % stride === 0 && Math.abs(i - hot) * step > 40)
            return (
              <g key={t.year}>
                {p === undefined ? (
                  <g>
                    <line
                      x1={xx}
                      x2={xx}
                      y1={top + 6}
                      y2={base - 6}
                      stroke="#9ca3af"
                      strokeDasharray="3 4"
                    />
                    {gapText && (
                      <g transform={'translate(' + xx + ' ' + (base + top) / 2 + ') rotate(-90)'}>
                        <rect
                          x="-42"
                          y="-9"
                          width="84"
                          height="18"
                          fill={on ? '#fcefff' : 'white'}
                        />
                        <text y={4} textAnchor="middle">
                          {gapText}
                        </text>
                      </g>
                    )}
                  </g>
                ) : (
                  <>
                    <circle
                      className="halo"
                      cx={xx}
                      cy={yy}
                      r="10"
                      fill="currentColor"
                      opacity={on ? 0.17 : 0}
                    />
                    <circle
                      className="dot"
                      cx={xx}
                      cy={yy}
                      r={on ? 5.5 : 3.8}
                      stroke={on ? 'currentColor' : 'white'}
                      strokeWidth={on ? 2.5 : 1.3}
                      fill={on ? 'white' : 'currentColor'}
                    />
                    {t.flagged && (
                      <TriangleAlert
                        x={xx - 8}
                        y={yy < top + 26 ? yy + 15 : yy - 32}
                        width={16}
                        height={16}
                        stroke="#955200"
                        fill="#fff4d9"
                        strokeWidth={2.3}
                      />
                    )}
                  </>
                )}
                <text
                  opacity={labelHere ? 1 : 0}
                  x={Math.min(w - 19, xx)}
                  y={height - 6}
                  textAnchor="middle"
                  className={on ? 'hot' : ''}
                >
                  {'FY' + String(t.year + 1).slice(-2)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </figure>
  )
}
