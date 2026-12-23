import { starter } from '../data/starter'
import { PaperEdge } from './PaperEdge'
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
          window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
          ? 'notes'
          : reached('timeline')
            ? 'timeline'
            : 'financials',
      )
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [hasReport])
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
      {ready ? (
        <div className="closing">
          <div className="wrap">
            <div>
              <h2>
                Read another <span>company story.</span>
              </h2>
              <p id="filePrivacy">
                <ShieldCheck size={18} aria-hidden="true" /> Your JSON file stays in this browser.
              </p>
            </div>
            <button className="openFile" onClick={open} aria-describedby="filePrivacy">
              <Upload size={20} aria-hidden="true" /> Upload JSON
            </button>
          </div>
        </div>
      ) : (
        <div className="closing">
          <div className="wrap">
            <div>
              <h2>
                Need a <span>JSON template?</span>
              </h2>
              <p>Start with one year of example accounts, then add your own filings.</p>
            </div>
            <a
              className="openFile"
              download="filings-template.json"
              href={'data:application/json;charset=utf-8,' + encodeURIComponent(starter)}
            >
              <Download size={20} aria-hidden="true" />
              Download template
            </a>
          </div>
        </div>
      )}
      <PaperEdge />
      <div className="wrap">
        <div className="directory">
          <div className="signature">
            <a href="#top" aria-label="Company story, return to top">
              <Wordmark />
            </a>
            <p>An independent concept for FileSure.</p>
          </div>
          {ready ? (
            <div className="footerGroup">
              <h2>Report</h2>
              {sections.map(([id, title]) => (
                <a key={id} href={'#' + id}>
                  {title}
                </a>
              ))}
            </div>
          ) : (
            <div className="footerGroup">
              <h2>Company story</h2>
              <button onClick={open}>Upload JSON</button>
              <button onClick={reset}>Sample report</button>
            </div>
          )}
          <div className="footerGroup tools">
            <h2>FileSure tools</h2>
            <a
              href="https://www.filesure.in/tools/compliance-check"
              rel="noopener noreferrer"
              target="_blank"
            >
              Compliance Check <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href="https://www.filesure.in/xbrl-viewer" rel="noopener noreferrer" target="_blank">
              XBRL Viewer <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
          <a className="toTop" href="#top">
            Back to top <ArrowUp size={18} aria-hidden="true" />
          </a>
        </div>
        {ready && (
          <div className="colophon">
            <p>
              {filename ? (
                <>
                  Local file <bdi>{filename}</bdi>
                </>
              ) : (
                'The sample company and its figures are fictional.'
              )}
            </p>
            <div>
              {href && (
                <a download={downloadName(filename)} href={href}>
                  <Download size={16} aria-hidden="true" />{' '}
                  {filename ? 'Original JSON' : 'Download sample JSON'}
                </a>
              )}
              {filename && (
                <button className="resetSample" onClick={reset}>
                  <RotateCcw size={15} aria-hidden="true" /> Reset to sample
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </footer>
  )
}
