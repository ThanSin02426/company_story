import { useEffect, useRef } from 'react'
import { usePointerLight } from './ReportMotion'

// A decorative torn edge, independent of the report. Both palettes use
// the same seed, so moving the light never changes the shape of the paper.
function paint(canvas: HTMLCanvasElement, lit: boolean) {
  const ctx = canvas.getContext('2d')
  const width = canvas.clientWidth,
    height = canvas.clientHeight
  if (!ctx || !width || !height) return
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  ctx.scale(scale, scale)
  const styles = getComputedStyle(canvas)
  const paper = styles.getPropertyValue('--paper').trim()
  const ink = styles.getPropertyValue('--night').trim()
  const accent = lit ? '#eeadff' : '#b284cc'
  const size = width < 620 ? 9 : 12
  const glyphs = '₹+%=/{}#'
  let seed = 97
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, width, height)
  ctx.font = '600 ' + size + 'px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let x = 0; x < width; x += size) {
    const t = x / width
    const ridge =
      0.51 + 0.14 * Math.sin(11 * t - 0.6) + 0.085 * Math.cos(t * 24) + 0.045 * Math.sin(43 * t)
    const edge = Math.round((height * ridge) / size + random() * 1.6 - 0.8) * size
    ctx.fillStyle = ink
    ctx.fillRect(x, 0, size + 0.5, edge)
    for (let i = -5; i <= 4; i++) {
      const y = edge + i * size
      if (random() > 0.86 - Math.abs(i + 0.5) * 0.18 || y < size || y + size > height - size)
        continue
      const light = i < 0
      const colored = random() < (lit ? 0.88 : 0.25)
      ctx.fillStyle = colored ? (light ? accent : lit ? '#9449b9' : '#9573ac') : light ? paper : ink
      const shape = random()
      if (shape < 0.42) {
        const symbol = glyphs[Math.floor(random() * glyphs.length)]
        ctx.fillText(symbol, x + size / 2, y + size / 2 + 1)
      } else {
        const inset = shape < 0.72 ? 0 : Math.round(size / 4)
        ctx.fillRect(x + inset, y + inset, size - 2 * inset, size - 2 * inset)
      }
    }
  }
}

export function PaperEdge() {
  const region = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLCanvasElement>(null)
  const light = useRef<HTMLCanvasElement>(null)
  usePointerLight(region, light)
  useEffect(() => {
    if (!window.CanvasRenderingContext2D || !window.ResizeObserver) return
    const observer = new ResizeObserver(() => {
      paint(base.current!, false)
      paint(light.current!, true)
    })
    observer.observe(region.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="paperEdge" ref={region} aria-hidden="true">
      <canvas ref={base} />
      <canvas className="edgeLight" ref={light} />
    </div>
  )
}
