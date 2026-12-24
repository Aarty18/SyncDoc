import { AnimatePresence, motion } from 'motion/react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useUser } from './lib/auth'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import DocumentPage from './pages/DocumentPage'

function Page({ children }) {
  return (
    <motion.div
      className="page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function Private({ children }) {
  const user = useUser()
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  const location = useLocation()
  const user = useUser()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Page><Login /></Page>} />
        <Route path="/" element={<Private><Page><Dashboard /></Page></Private>} />
        <Route path="/doc/:id" element={<Private><Page><DocumentPage /></Page></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}
