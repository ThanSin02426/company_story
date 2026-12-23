// The byte limit applies before reading a local file. Both input paths then
// share the schema checks in parseSource. No file is uploaded to a server.
export const fileLimit = 20 * 1024 * 1024
export async function readLocal(file: File) {
  if (file.size > fileLimit) throw Error('This file exceeds the 20 MiB local import limit.')
  return (await file.text()).replace(/^\uFEFF/, '')
}
// File names are labels only. Do not use untrusted paths or extensions for downloads.
export function downloadName(name?: string) {
  const stem = name
    ?.replace(/\.json$/i, '')
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .slice(0, 90)
  return (stem || 'filings') + '.json'
}
export function checkStructure(root: unknown) {
  // Iterative traversal avoids recursion on deeply nested imported data.
  const stack = [{ value: root, depth: 0 }]
  while (stack.length) {
    const { value, depth } = stack.pop()!
    if (!value || typeof value !== 'object') continue
    if (depth >= 40) throw Error('This JSON has too many levels of nesting. Use the sample format.')
    for (const child of Object.values(value)) {
      if (child && typeof child === 'object') stack.push({ value: child, depth: depth + 1 })
    }
  }
}
