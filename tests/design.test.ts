import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const luminance = (hex: string) =>
  hex.match(/../g)!.reduce((sum, s, i) => {
    const c = parseInt(s, 16) / 255
    return (
      sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    )
  }, 0)
function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
test('text and plot contrast on report surfaces', () => {
  for (const text of ['192839', '485363', '626672', '80458e', '874900', '864d94']) {
    for (const bg of ['ffffff', 'fafafa', 'f6eff8', 'fcefff', 'faf8fb', 'f5f5f6']) {
      assert.ok(contrast(text, bg) >= 4.5, text + ' on ' + bg)
    }
  }
  for (const [stroke, fill] of [
    ['a860b9', 'fbebff'],
    ['1f8a5b', 'e6f2ed'],
  ]) {
    for (const bg of [fill, 'ffffff', 'fcefff']) assert.ok(contrast(stroke, bg) >= 3)
  }
})
test('reduced motion rule disables smooth anchors and transitions', () => {
  const css = readFileSync('src/style.css', 'utf8').replaceAll(/\s/g, '')
  assert.match(
    css,
    /@media\(prefers-reduced-motion:reduce\).*scroll-behavior:auto.*animation:none!important.*transition:none!important/,
  )
})
test('footer, timeline and review text contrast', () => {
  for (const color of ['ffffff', 'ddd9e6', 'e2b6f4', 'efdbfa'])
    assert.ok(contrast(color, '1d1c29') >= 4.5)
  for (const color of ['192839', '485363', '80458e', '60576a'])
    assert.ok(contrast(color, 'f7f5ef') >= 4.5)
  for (const color of ['192839', '485363', '80458e', '713b7d'])
    assert.ok(contrast(color, 'faf7fc') >= 4.5)
  assert.ok(contrast('874900', 'fff6eb') >= 4.5)
})
