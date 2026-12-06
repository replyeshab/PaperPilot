import { motion } from 'framer-motion'
import { ArrowUpRight, BookOpen, FilePlus2, MessageSquare, Search, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react'

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: 0.12 } } }
const item = { hidden: { opacity: 0, y: 18, scale: 0.98 }, visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring' as const, stiffness: 240, damping: 22 } } }

const suggestions: { icon: LucideIcon; title: string; detail: string }[] = [
  { icon: BookOpen, title: 'Summarize this document', detail: 'The key ideas in a few paragraphs' },
  { icon: Search, title: 'Find the most important points', detail: 'Surface details worth remembering' },
  { icon: Sparkles, title: 'Explain a complex idea simply', detail: 'Turn dense text into plain language' },
  { icon: MessageSquare, title: 'Create study questions', detail: 'Check your understanding' },
]

type Props = {
  documentName: string | null
  hasDocuments: boolean
  disabled: boolean
  onPick: (prompt: string) => void
  onAddDocument: () => void
}

export function Welcome({ documentName, hasDocuments, disabled, onPick, onAddDocument }: Props) {
  return (
    <motion.div className="welcome" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      <motion.p className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>Your personal research partner</motion.p>
      <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>Your PDF, <em>understood.</em></motion.h1>
      <motion.p className="lead" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
        {documentName
          ? <>Ask anything about <strong>{documentName}</strong>, or start with a suggestion.</>
          : hasDocuments
            ? 'Choose the PDF you want to ask about from “Answering from” above.'
            : 'Add a PDF from a link or upload one to begin.'}
      </motion.p>
      {!hasDocuments && (
        <motion.button type="button" className="welcome-add-document" onClick={onAddDocument} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, type: 'spring', stiffness: 220, damping: 22 }} whileHover={{ y: -4, scale: 1.012, transition: { type: "spring", stiffness: 360, damping: 20 } }} whileTap={{ scale: 0.975 }}>
          <span className="welcome-add-icon"><FilePlus2 size={17} /></span>
          <span className="welcome-add-copy"><b>Add your first PDF</b><small>Upload a file or import it from a link</small></span>
          <ArrowUpRight size={16} className="welcome-add-arrow" aria-hidden="true" />
        </motion.button>
      )}
      <motion.div className="suggestions" variants={container} initial="hidden" animate="visible">
        {suggestions.map(({ icon: Icon, title, detail }) => (
          <motion.button key={title} className="suggestion" disabled={disabled} onClick={() => onPick(title)} variants={item} whileHover={disabled ? undefined : { y: -6, scale: 1.018, transition: { type: 'spring', stiffness: 360, damping: 22 } }} whileTap={disabled ? undefined : { scale: 0.975 }}>
            <motion.span className="suggestion-icon" whileHover={{ rotate: -6, scale: 1.09 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}><Icon size={16} /></motion.span>
            <span className="suggestion-copy">
              <b>{title}</b>
              <small>{detail}</small>
            </span>
            <ArrowUpRight size={15} className="suggestion-arrow" aria-hidden="true" />
          </motion.button>
        ))}
      </motion.div>
      <motion.p className="privacy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}><ShieldCheck size={14} /> Your questions are answered only from the document you select.</motion.p>
    </motion.div>
  )
}
