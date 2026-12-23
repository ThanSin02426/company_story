import { readFileSync, writeFileSync } from 'node:fs'
const libs = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/geist',
  '@fontsource-variable/geist-mono',
]
const notice = libs
  .map((name) => name + '\n\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n\n')
writeFileSync('public/third-party-notices.txt', notice)
