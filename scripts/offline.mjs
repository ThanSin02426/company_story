// A separate, double-clickable copy for review. Keep dist unchanged.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync('dist/' + path, 'utf8')
let html = read('index.html')
const js = read(html.match(/src="(.+?\.js)"/)[1])
const css = read(html.match(/href="(.+?\.css)"/)[1]).replace(/url\(([^)]+\.woff2)\)/g, (_, url) => {
  const font = readFileSync('dist/assets/' + url)
  return 'url(data:font/woff2;base64,' + font.toString('base64') + ')'
})
const json = JSON.stringify(read('filings.json')).replaceAll('<', '\\u003c')
html = html
  .replace(/<script type="module"[^>]+><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
html = html.replace(
  '</body>',
  () =>
    '<script type="application/json" id="sample">' +
    json +
    '</script><script type="module">' +
    js.replace(/<\/script/gi, '<\\/script') +
    '</script></body>',
)
if (html.includes('src="./assets/') || !html.includes('data:font/woff2'))
  throw Error('Check bundle layout')
const notices = read('third-party-notices.txt').replaceAll('<', '\\u003c')
writeFileSync(
  'Company-story.html',
  html.replace(
    '</head>',
    () => '<script type="text/plain" id="licenses">' + notices + '</script></head>',
  ),
)
