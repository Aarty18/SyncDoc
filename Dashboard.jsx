import { useEffect, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Logo from '../components/Logo'
import Icon from '../components/Icon'
import ThemeToggle from '../components/ThemeToggle'
import { createDoc, deleteDoc, timeAgo, useDocs } from '../lib/store'
import { signOut, useUser } from '../lib/auth'
import { initials } from '../lib/colors'
import { useToast } from '../components/Toast'
import { LIMITS } from '../lib/validate'

export default function Dashboard() {
  const docs = useDocs()
  const user = useUser()
  const navigate = useNavigate()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [confirming, setConfirming] = useState(null)

  useEffect(() => {
    if (!confirming) return
    const t = setTimeout(() => setConfirming(null), 2800)
    return () => clearTimeout(t)
  }, [confirming])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...docs]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .filter((d) => !q || d.title.toLowerCase().includes(q) || d.preview.toLowerCase().includes(q))
  }, [docs, query])

  const newDoc = () => navigate(`/doc/${createDoc()}`)

  const remove = (doc) => {
    if (confirming !== doc.id) return setConfirming(doc.id)
    deleteDoc(doc.id)
    setConfirming(null)
    toast('Document deleted')
  }

  return (
    <div className="dash">
      <header className="topbar">
        <Logo />
        <label className="search">
          <Icon name="search" size={16} />
          <input value={query} maxLength={LIMITS.searchMax} onChange={(e) => setQuery(e.target.value)} placeholder="Search documents" aria-label="Search documents" />
        </label>
        <div className="topbar-end">
          <ThemeToggle />
          <span className="avatar avatar-lg" style={{ background: user.color }} title={user.name}>
            {initials(user.name)}
          </span>
          <button className="icon-btn" onClick={signOut} aria-label="Sign out" title="Sign out">
            <Icon name="logout" />
          </button>
        </div>
      </header>

      <main className="dash-main">
        <div className="dash-head">
          <div>
            <h1>Documents</h1>
            <p className="muted">{docs.length} {docs.length === 1 ? 'document' : 'documents'}</p>
          </div>
          <motion.button className="btn btn-primary" onClick={newDoc} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
            <Icon name="plus" size={18} /> New document
          </motion.button>
        </div>

        <motion.ul className="grid" layout variants={{ show: { transition: { staggerChildren: 0.05 } } }} initial="hidden" animate="show">
          <AnimatePresence mode="popLayout" initial>
            {list.map((doc) => (
              <motion.li
                key={doc.id}
                layout
                className="card"
                variants={{
                  hidden: { opacity: 0, y: 18, scale: 0.94 },
                  show: { opacity: 1, y: 0, scale: 1 },
                }}
                exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              >
                <Link to={`/doc/${doc.id}`} className="card-link">
                  <div className="card-paper">
                    {doc.preview ? <p>{doc.preview}</p> : <p className="empty-note">Empty document</p>}
                  </div>
                  <div className="card-meta">
                    <h2>{doc.title || 'Untitled document'}</h2>
                    <span className="muted">Edited {timeAgo(doc.updatedAt)}</span>
                  </div>
                </Link>
                <button
                  className={'card-del' + (confirming === doc.id ? ' confirm' : '')}
                  onClick={() => remove(doc)}
                  aria-label={confirming === doc.id ? `Confirm delete ${doc.title}` : `Delete ${doc.title}`}
                >
                  <Icon name="trash" size={15} />
                  {confirming === doc.id && <span>Delete?</span>}
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {list.length === 0 && (
          <motion.div className="empty" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Icon name="file" size={34} />
            {docs.length === 0 ? (
              <>
                <h2>No documents yet</h2>
                <p className="muted">Create one and invite someone to type with you.</p>
                <button className="btn btn-primary" onClick={newDoc}><Icon name="plus" size={18} /> New document</button>
              </>
            ) : (
              <>
                <h2>No matches for "{query}"</h2>
                <p className="muted">Try a different word, or clear the search.</p>
                <button className="btn btn-ghost" onClick={() => setQuery('')}>Clear search</button>
              </>
            )}
          </motion.div>
        )}
      </main>
    </div>
  )
}
