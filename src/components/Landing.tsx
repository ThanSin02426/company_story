import { starter } from '../data/starter'
import { useState } from 'react'
import { ArrowRight, ChevronDown, FileJson2, LockKeyhole, Upload, FileSearch } from 'lucide-react'
import { Introduction } from './ReportMotion'

type Props = {
  open: () => void
  load: (file?: File) => void
  busy: boolean
  emptyFile?: string
}
export function Landing({ open, load, busy, emptyFile }: Props) {
  const [over, setOver] = useState(false)
  const [dropError, setDropError] = useState('')
  return (
    <main className="landing">
      <Introduction>
        {emptyFile ? (
          <>
            <FileSearch size={40} aria-hidden="true" />
            <h1>No filings found</h1>
            <p className="pitch">
              <bdi>{emptyFile}</bdi> has an empty filings list. Choose a different JSON file or open
              the sample report.
            </p>
          </>
        ) : (
          <>
            <h1>
              Your company’s filings, <span>explained.</span>
            </h1>
            <p className="pitch">
              See how revenue and profit changed, follow key events year by year and check the
              filings behind each figure.
            </p>
          </>
        )}
        <div
          id="import"
          className={'dropTarget' + (over ? ' fileOver' : '')}
          onDragOver={(e) => {
            e.preventDefault()
            e.dataTransfer.dropEffect = 'copy'
            setOver(true)
          }}
          onDragLeave={(e) => {
            if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))
              setOver(false)
          }}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            const files = e.dataTransfer.files
            if (files.length !== 1) {
              setDropError('Drop one JSON file at a time.')
              return
            }
            setDropError('')
            load(files[0])
          }}
        >
          <div className="dropRow">
            <div className="dropSymbol">
              <FileJson2 size={26} aria-hidden="true" />
            </div>
            <div className="dropLabel">
              <strong>
                {busy
                  ? 'Reading filings…'
                  : over
                    ? 'Release to open your file'
                    : 'Choose a filings file'}
              </strong>
              <span>
                <span className="desktopDrop">Drag and drop here · </span>JSON up to 20 MiB
              </span>
            </div>
            <button
              className="upload"
              aria-describedby="localOnly"
              onClick={() => {
                setDropError('')
                open()
              }}
            >
              <Upload size={18} aria-hidden="true" />
              Upload JSON
            </button>
          </div>
          {dropError && <p role="alert">{dropError}</p>}
          <p id="localOnly">
            <LockKeyhole size={15} aria-hidden="true" />
            Your file stays in this browser.
          </p>
        </div>
        <div className="sampleChoice">
          <span>No file handy?</span>
          <button className="link sampleAction" onClick={() => load()}>
            Explore a sample report <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
        {!emptyFile && (
          <details className="formatHelp">
            <summary>
              What should my JSON look like? <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div>
              <p>
                Use one company per file. Give each filing an ID, form and filing date. For
                accounts, add the financial year, unit, revenue and profit or loss.
              </p>
              <pre>{starter}</pre>
              <p>
                Use rupees, lakhs or crores. Enter a loss as a negative profit. The sample report
                includes a download of the complete example file.
              </p>
            </div>
          </details>
        )}
      </Introduction>
    </main>
  )
}
