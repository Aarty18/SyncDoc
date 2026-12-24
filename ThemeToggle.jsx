import { AnimatePresence, motion } from 'motion/react'
import Icon from './Icon'
import { useTheme } from '../lib/theme'

export default function ThemeToggle() {
  const [theme, toggle] = useTheme()
  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  return (
    <button className="icon-btn" onClick={toggle} aria-label={label} title={label}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          className="icon-swap"
          initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
