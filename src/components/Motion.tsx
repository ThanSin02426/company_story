import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

// Delay unmount until the closing transition ends, without leaving controls
// focusable while collapsed. The fallback also handles a cancelled transition.
export function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  const [kept, keep] = useState(open)
  useLayoutEffect(() => {
    if (open) {
      keep(true)
      return
    }
    if (!kept) return
    if (!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) {
      keep(false)
      return
    }
    const timer = window.setTimeout(() => keep(false), 300)
    return () => window.clearTimeout(timer)
  }, [open, kept])
  return (
    <div
      className={'reveal' + (open ? ' expanded' : '')}
      inert={!open}
      onTransitionEnd={(e) => {
        if (!open && e.target === e.currentTarget && e.propertyName === 'grid-template-rows')
          keep(false)
      }}
    >
      <div>{(open || kept) && children}</div>
    </div>
  )
}

// Animate the change of view height only. Measurements follow the actual
// content including stacked plots and mobile table rows.
export function Viewport({ table, children }: { table: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const last = useRef(0)
  const effect = useRef<Animation | null>(null)
  useLayoutEffect(() => {
    const node = box.current!,
      inner = node.firstElementChild!
    const start = effect.current ? node.getBoundingClientRect().height : last.current
    effect.current?.cancel()
    effect.current = null
    const end = inner.getBoundingClientRect().height
    last.current = end
    if (
      start &&
      end &&
      node.animate &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      const animation = node.animate([{ height: start + 'px' }, { height: end + 'px' }], {
        duration: 270,
        easing: 'cubic-bezier(.22,.78,.22,1)',
      })
      effect.current = animation
      animation.onfinish = () => {
        if (effect.current === animation) effect.current = null
      }
    }
    const observer = new ResizeObserver(() => {
      last.current = inner.getBoundingClientRect().height
    })
    observer.observe(inner)
    return () => observer.disconnect()
  }, [table])
  return (
    <div className="viewport" ref={box}>
      <div className="view" key={String(table)}>
        {children}
      </div>
    </div>
  )
}
