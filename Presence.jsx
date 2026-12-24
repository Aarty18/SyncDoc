import { AnimatePresence, motion } from 'motion/react'
import { initials } from '../lib/colors'

// Stack of avatars for everyone in the document. New people pop in.
export default function Presence({ peers, max = 4 }) {
  const shown = peers.slice(0, max)
  const extra = peers.length - shown.length

  return (
    <div className="presence" aria-label={`${peers.length} ${peers.length === 1 ? 'person' : 'people'} in this document`}>
      <AnimatePresence initial={false}>
        {shown.map((p) => (
          <motion.span
            key={p.clientId}
            layout
            className="avatar"
            style={{ background: p.color }}
            title={p.me ? `${p.name} (you)` : p.name}
            initial={{ scale: 0, x: 12 }}
            animate={{ scale: 1, x: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 26 }}
          >
            {initials(p.name)}
          </motion.span>
        ))}
        {extra > 0 && (
          <motion.span key="extra" layout className="avatar avatar-more">
            +{extra}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}
