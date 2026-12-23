import { useEffect, useRef, useState } from 'react'
import type { Note } from '../data/model'
import { num, fy } from '../data/format'

// Track the note that crosses the reading line, including its expanded
// evidence. The index belongs to this group and stops at its lower edge.
export function NoteIndex({
  pages,
  notes,
  group,
  label,
}: {
  pages: Record<string, Note['rows']>
  notes: Note[]
  group: number
  label: string
}) {
  const root = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const id = (index: number) => 'note-' + group + '-' + index
  const visible = pages[id(current)] ?? []
  useEffect(() => {
    const rail = root.current!
    const articles = Array.from(
      rail.closest('.noteGroup')!.querySelectorAll<HTMLElement>(':scope > .noteBody > article'),
    )
    const groupBox = rail.closest('.noteGroup')!
    const update = () => {
      if (!rail.offsetWidth) return
      const focused = document.activeElement
      if (focused && groupBox.contains(focused)) {
        const index = articles.findIndex((article) => article.contains(focused))
        const box = focused.getBoundingClientRect()
        if (index >= 0 && box.top >= 66 && box.top < window.innerHeight) {
          setCurrent(index)
          return
        }
      }
      const line = Math.min(window.innerHeight * 0.36, 200)
      const active = articles.findLastIndex(
        (article) => article.getBoundingClientRect().top <= line,
      )
      setCurrent(Math.max(active, 0))
    }
    const observer = new ResizeObserver(update)
    observer.observe(groupBox)
    groupBox.addEventListener('focusin', update)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      groupBox.removeEventListener('focusin', update)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [notes])
  return (
    <div className="noteIndex" role="navigation" aria-label={label} ref={root}>
      {notes.length < 2 ? null : notes.length > 6 ? (
        <select
          aria-label={'Jump to a note in ' + label}
          value={current}
          onChange={(event) => {
            const target = document.getElementById(id(Number(event.currentTarget.value)))
            target?.focus({ preventScroll: true })
            target?.scrollIntoView({ block: 'start' })
          }}
        >
          {notes.map((note, index) => (
            <option key={index} value={index}>
              {note.title}
            </option>
          ))}
        </select>
      ) : (
        <>
          <div className="indexHead" aria-hidden="true">
            <span>Jump to note</span>
            <span>Rows</span>
          </div>
          {notes.map((note, index) => (
            <a
              key={index}
              href={'#' + id(index)}
              aria-current={current === index ? 'location' : undefined}
            >
              <span>{note.title}</span>
              <span>
                {num(note.rows.length)}
                <span className="sr"> source {note.rows.length === 1 ? 'row' : 'rows'}</span>
              </span>
            </a>
          ))}
        </>
      )}
      {visible.length > 0 && (
        <div className="pageLinks">
          <div className="indexHead" aria-hidden="true">
            <span>Jump to filing</span>
            <span>Row</span>
          </div>
          {visible.map((row) => (
            <a key={row.index} href={'#' + id(current) + '-row-' + row.index}>
              <code>{row.id || 'No ID'}</code>
              <span>{row.year ? fy(row.year) : 'No year'}</span>
              <span>
                <span className="sr">Row </span>
                {num(row.index)}
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
