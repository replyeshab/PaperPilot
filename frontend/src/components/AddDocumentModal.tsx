import { useEffect, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Check, FileUp, Globe, LoaderCircle, ShieldCheck, X } from 'lucide-react'

type Props = {
  busy: boolean
  onClose: () => void
  onAddUrl: (url: string) => Promise<void>
  onUpload: (file: File) => Promise<void>
}

const MAX_MB = 50

export function AddDocumentModal({ busy, onClose, onAddUrl, onUpload }: Props) {
  const [url, setUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  function chooseFile(next: File | null) {
    setDragging(false)
    if (next && !next.name.toLowerCase().endsWith('.pdf')) {
      setFile(null)
      setError('Only PDF files are supported.')
      return
    }
    setFile(next)
    setError('')
  }

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape' && !busy) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onClose])

  async function submitUrl(event: FormEvent) {
    event.preventDefault()
    setError('')
    const link = url.trim()
    try {
      if (!new URL(link).pathname.toLowerCase().endsWith('.pdf')) {
        setError('The link must point directly to a .pdf file.')
        return
      }
    } catch {
      setError('Enter a valid link that starts with http:// or https://.')
      return
    }
    try { await onAddUrl(link) } catch (err) { setError(messageOf(err)) }
  }

  async function submitFile(event: FormEvent) {
    event.preventDefault()
    if (!file) return
    setError('')
    if (file.size > MAX_MB * 1024 * 1024) { setError(`That file is larger than ${MAX_MB} MB.`); return }
    try { await onUpload(file) } catch (err) { setError(messageOf(err)) }
  }

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onMouseDown={event => { if (event.target === event.currentTarget && !busy) onClose() }}>
      <motion.section className="modal" role="dialog" initial={{ opacity: 0, y: 22, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ type: "spring", stiffness: 280, damping: 25 }} aria-modal="true" aria-labelledby="add-title">
        <header className="modal-head">
          <div className="modal-icon"><FileUp size={18} /></div>
          <button className="icon-button" onClick={onClose} aria-label="Close" disabled={busy}><X size={17} /></button>
        </header>
        <h2 id="add-title">Bring a document into focus</h2>
        <p className="modal-lede">Add a public PDF link or upload a file. An uploaded PDF opens right away while PaperPilot prepares it in the background.</p>

        {error && <div className="inline-error" role="alert">{error}</div>}

        <form onSubmit={submitUrl} className="modal-form">
          <label htmlFor="pdf-url">Public PDF link</label>
          <div className="modal-row">
            <input
              id="pdf-url"
              type="url"
              placeholder="https://example.com/research-paper.pdf"
              value={url}
              onChange={event => setUrl(event.target.value)}
              disabled={busy}
              autoFocus
            />
            <button className="btn btn-primary" type="submit" disabled={busy || !url.trim()}>
              {busy ? <LoaderCircle size={15} className="spin" /> : <Globe size={15} />} Add
            </button>
          </div>
        </form>

        <div className="divider"><span>or</span></div>

        <form onSubmit={submitFile} className="modal-form">
          <motion.label className={`file-drop ${file ? 'has-file' : ''} ${dragging ? 'is-dragging' : ''}`} htmlFor="pdf-file" whileHover={{ y: -3, scale: 1.008 }} whileTap={{ scale: 0.99 }} animate={{ borderColor: dragging ? "#f1eee8" : undefined, scale: dragging ? 1.012 : 1 }} transition={{ type: "spring", stiffness: 300, damping: 24 }}
            onDragEnter={() => setDragging(true)} onDragLeave={() => setDragging(false)} onDrop={() => setDragging(false)}>
            <FileUp size={20} />
            <b>{file ? file.name : dragging ? 'Drop your PDF here' : 'Choose or drop a PDF'}</b>
            <small>PDF only · up to {MAX_MB} MB</small>
            <input id="pdf-file" type="file" accept="application/pdf,.pdf" disabled={busy}
              onChange={event => chooseFile(event.target.files?.[0] ?? null)} />
          </motion.label>
          <div className="modal-foot">
            <span className="modal-tip"><ShieldCheck size={14} /> Only add documents you have permission to use.</span>
            <button className="btn btn-primary" type="submit" disabled={busy || !file}>
              {busy ? <LoaderCircle size={15} className="spin" /> : <Check size={15} />}
              {busy ? 'Uploading…' : 'Upload & open'}
            </button>
          </div>
        </form>
      </motion.section>
    </motion.div>
  )
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
