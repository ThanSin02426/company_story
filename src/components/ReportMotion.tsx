import { useEffect, useRef, type ReactNode, type RefObject } from 'react'

const motionAllowed = () => window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches

// Both layers share the same grid origin. Only the mask moves, so the
// crosses always line up. Pointer tracking never renders the React tree.
export function usePointerLight(
  region: RefObject<HTMLElement | null>,
  light: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const section = region.current!,
      layer = light.current!
    if (!window.matchMedia) return
    const media = window.matchMedia(
      '(any-hover: hover) and (prefers-reduced-motion: no-preference)',
    )
    let frame = 0,
      x = 0,
      y = 0
    function paint() {
      frame = 0
      const rect = section.getBoundingClientRect()
      layer.style.setProperty('--x', x - rect.left + 'px')
      layer.style.setProperty('--y', y - rect.top + 'px')
      layer.classList.add('tracking')
    }
    function hide() {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      layer.classList.remove('tracking')
    }
    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType === 'touch') return
      x = event.clientX
      y = event.clientY
      if (!frame) frame = window.requestAnimationFrame(paint)
    }
    section.addEventListener('pointermove', move)
    section.addEventListener('pointerleave', hide)
    section.addEventListener('pointercancel', hide)
    media.addEventListener('change', hide)
    window.addEventListener('blur', hide)
    window.addEventListener('scroll', hide, { passive: true })
    return () => {
      hide()
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', hide)
      section.removeEventListener('pointercancel', hide)
      media.removeEventListener('change', hide)
      window.removeEventListener('blur', hide)
      window.removeEventListener('scroll', hide)
    }
  }, [region, light])
}

export function Introduction({ children }: { children: ReactNode }) {
  const region = useRef<HTMLElement>(null)
  const light = useRef<HTMLDivElement>(null)
  usePointerLight(region, light)
  return (
    <section ref={region} className="intro">
      <div className="pattern" aria-hidden="true">
        <div ref={light} className="spot" />
      </div>
      <div className="wrap">{children}</div>
    </section>
  )
}

// Keep the current report readable until the replacement is validated.
// Cancelling a superseded transition must never commit its stale result.
export function useReportExit() {
  const current = useRef<Animation | null>(null)
  function cancel() {
    current.current?.cancel()
    current.current = null
  }
  useEffect(() => cancel, [])
  async function leave() {
    const report = document.querySelector('main')
    if (!report?.animate || !motionAllowed()) return
    const effect = report.animate([{ opacity: 1 }, { opacity: 0.26 }], {
      duration: 155,
      easing: 'ease-in',
      fill: 'forwards',
    })
    current.current = effect
    await effect.finished.catch(() => undefined)
    if (current.current === effect) current.current = null
  }
  return { cancel, leave }
}
