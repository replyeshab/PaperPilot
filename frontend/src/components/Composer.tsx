import { useEffect, useRef, type KeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { FileUp, LoaderCircle, Send } from 'lucide-react'

type Props = {
  value: string
  documentName: string | null
  lockedReason: string | null
  busy: boolean
  onChange: (value: string) => void
  onSend: () => void
  onAddDocument: () => void
}

export function Composer({ value, documentName, lockedReason, busy, onChange, onSend, onAddDocument }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const canSend = value.trim().length > 0 && !busy && documentName !== null && !lockedReason

  // Grow with the text (up to the CSS max-height) and shrink back after sending.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  function handleKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      if (canSend) onSend()
    }
  }

  return (
    <div className="composer">
      <motion.div className="composer-box" layout transition={{ type: "spring", stiffness: 320, damping: 30 }}>
        <textarea
          ref={ref}
          value={value}
          rows={1}
          maxLength={4000}
          disabled={documentName === null || lockedReason !== null}
          onChange={event => onChange(event.target.value)}
          onKeyDown={handleKey}
          placeholder={lockedReason ?? (documentName ? `Ask about ${documentName}…` : 'Add a PDF to start asking questions')}
          aria-label="Your question"
        />
        <motion.button className="btn btn-send" whileHover={canSend ? { y: -2, scale: 1.06 } : undefined} whileTap={canSend ? { scale: 0.92 } : undefined} transition={{ type: "spring", stiffness: 420, damping: 18 }} onClick={onSend} disabled={!canSend} aria-label="Send question">
          {busy ? <LoaderCircle size={16} className="spin" /> : <Send size={15} />}
        </motion.button>
      </motion.div>
      <div className="composer-meta">
        <button className="link-button" onClick={onAddDocument}><FileUp size={14} /> Add a PDF</button>
        <span><kbd>Enter</kbd> to send · <kbd>Shift</kbd>+<kbd>Enter</kbd> for a new line</span>
      </div>
    </div>
  )
}
