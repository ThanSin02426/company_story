import { useState, useEffect } from 'react'
import { ArrowUp, ArrowUpRight, Download, Upload, ShieldCheck, RotateCcw } from 'lucide-react'
import { downloadName } from '../data/import'

const sections = [
  ['financials', 'Financials'],
  ['timeline', 'Timeline'],
  ['notes', 'Data notes'],
] as const

function Wordmark() {
  return (
    <span className="logo">
      <svg viewBox="0 0 22 22" aria-hidden="true">
        <path
          fill="currentColor"
          d="M1 1h3v3h3V1h3v9H1zM12 1h9v6h-4v3h-5zM1 12h9v7H7v2H4v-3H1zM12 12h6v4h-6z"
        />
      </svg>
      FILESURE
    </span>
  )
}
export function Header({
  open,
  hasReport,
  busy,
}: {
  open: () => void
  hasReport: boolean
  busy: boolean
}) {
  const [current, set] = useState('financials')
  useEffect(() => {
    function scroll() {
      const reached = (id: string) =>
        (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 150
      set(
        reached('notes') ||
          window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1
          ? 'notes'
          : reached('timeline')
            ? 'timeline'
            : 'financials',
      )
    }
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  return (
    <header aria-busy={busy}>
      <div className="wrap">
        <a className="brand" href="#top" aria-label="FileSure concept, company story">
          <Wordmark />
          <span className="name">Company story</span>
        </a>
        {hasReport && (
          <nav>
            {sections.map(([id, label]) => (
              <a key={id} aria-current={current === id ? 'location' : undefined} href={'#' + id}>
                {label}
              </a>
            ))}
          </nav>
        )}
        <button className="upload" onClick={open} aria-describedby="privacy">
          <Upload aria-hidden="true" size={16} /> Upload JSON
        </button>
        <span className="sr" id="privacy">
          Choose a filings file. It stays in this browser.
        </span>
      </div>
    </header>
  )
}
type Props = {
  ready: boolean
  filename?: string
  href?: string
  open: () => void
  reset: () => void
}
export function Footer({ ready, filename, href, open, reset }: Props) {
  return (
    <footer>
      <div className="wrap">
        <div className="footerMain">
          <div className="signature">
            <a href="#top" aria-label="Company story, return to top">
              <Wordmark />
            </a>
            <p>Company story</p>
            <span>An independent concept for FileSure.</span>
          </div>
          {ready && (
            <div className="footerGroup">
              <h2>Report</h2>
              {sections.map(([id, title]) => (
                <a key={id} href={'#' + id}>
                  {title}
                </a>
              ))}
            </div>
          )}
          <div className="footerGroup">
            <h2>Files</h2>
            <button onClick={open}>
              <Upload size={15} />
              Upload JSON
            </button>
            {href && (
              <a download={downloadName(filename)} href={href}>
                <Download size={15} />
                Original JSON
              </a>
            )}
            {filename && (
              <button onClick={reset}>
                <RotateCcw size={15} />
                Reset to sample
              </button>
            )}
          </div>
          <div className="footerGroup tools">
            <h2>FileSure tools</h2>
            <a
              href="https://www.filesure.in/tools/compliance-check"
              rel="noopener noreferrer"
              target="_blank"
            >
              Compliance Check <ArrowUpRight size={15} />
            </a>
            <a href="https://www.filesure.in/xbrl-viewer" rel="noopener noreferrer" target="_blank">
              XBRL Viewer <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <div className="footerEnd">
          <p>
            <ShieldCheck size={18} />
            <span>
              Files you open stay in this browser.{' '}
              {filename
                ? 'Reload to return to the sample.'
                : 'The sample company and its figures are fictional.'}
            </span>
          </p>
          <a href="#top">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  )
}
