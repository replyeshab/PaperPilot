import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import type { ChatMessage } from '../services/api'
import { Markdown } from '../lib/markdown'

type Props = { messages: ChatMessage[]; pending: boolean }

export function MessageList({ messages, pending }: Props) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, pending])

  return (
    <motion.div className="thread" role="log" aria-live="polite" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <AnimatePresence initial={false}>{messages.map(message => (
        <motion.article key={message.id} className={`message message-${message.role} ${message.failed ? 'is-failed' : ''}`} initial={{ opacity: 0, y: 14, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ type: 'spring', stiffness: 260, damping: 25 }} layout>
          <motion.div className={`avatar ${message.role === 'assistant' ? 'avatar-ai' : 'avatar-user'}`} aria-hidden="true" whileHover={{ rotate: message.role === 'assistant' ? -7 : 0, scale: 1.08 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }}>
            {message.role === 'assistant' ? <Sparkles size={14} /> : 'You'}
          </motion.div>
          <div className="message-body">
            <div className="message-meta">
              <b>{message.role === 'assistant' ? 'PaperPilot' : 'You'}</b>
              <span>{message.time}</span>
            </div>
            {message.role === 'assistant' ? <Markdown text={message.content} /> : <p className="user-text">{message.content}</p>}
          </div>
        </motion.article>
      ))}</AnimatePresence>
      <AnimatePresence>{pending && (
        <motion.article className="message message-assistant" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
          <div className="avatar avatar-ai" aria-hidden="true"><Sparkles size={14} /></div>
          <div className="message-body">
            <div className="message-meta"><b>PaperPilot</b><span>thinking</span></div>
            <div className="thinking" aria-label="Searching the document">
              <span /><span /><span />
              <em>Searching the document and composing an answer…</em>
            </div>
          </div>
        </motion.article>
      )}</AnimatePresence>
      <div ref={endRef} />
    </motion.div>
  )
}
