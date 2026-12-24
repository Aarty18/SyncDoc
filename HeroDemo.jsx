import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const ASHA = 'Big '
const RAVI = '!'
const CYCLE = 34 // ticks before the demo restarts

// A small scripted example of the problem SyncDoc solves: two people edit
// the same sentence at the same moment, and both edits survive.
export default function HeroDemo() {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % CYCLE), 260)
    return () => clearInterval(id)
  }, [])

  const asha = Math.min(Math.max(tick - 3, 0), ASHA.length)
  const ravi = tick >= 6 ? 1 : 0
  const merged = tick >= 12

  return (
    <figure className="demo" aria-label="Animated example: two people edit one sentence at the same time and both edits are kept">
      <div className="demo-doc" aria-hidden="true">
        <span>Hello </span>
        <span className="ins" style={{ '--c': 'var(--pink)' }}>{ASHA.slice(0, asha)}</span>
        {tick >= 2 && <span className="peer-caret" style={{ '--c': 'var(--pink)' }}><b>Asha</b></span>}
        <span>World</span>
        <span className="ins" style={{ '--c': 'var(--mint)' }}>{RAVI.slice(0, ravi)}</span>
        {tick >= 5 && <span className="peer-caret" style={{ '--c': 'var(--mint)' }}><b>Ravi</b></span>}
      </div>
      <figcaption className="demo-cap">
        <AnimatePresence mode="wait" initial={false}>
          {merged ? (
            <motion.span
              key="merged"
              className="chip chip-ok"
              initial={{ opacity: 0, scale: 0.8, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 460, damping: 26 }}
            >
              Both edits kept
            </motion.span>
          ) : (
            <motion.span key="typing" className="chip" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Two people typing at once
            </motion.span>
          )}
        </AnimatePresence>
      </figcaption>
    </figure>
  )
}
