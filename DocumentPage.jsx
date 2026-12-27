import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import Placeholder from '@tiptap/extension-placeholder'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCaret from '@tiptap/extension-collaboration-caret'
import Icon from '../components/Icon'
import Toolbar from '../components/Toolbar'
import Presence from '../components/Presence'
import ThemeToggle from '../components/ThemeToggle'
import { useToast } from '../components/Toast'
import { useUser } from '../lib/auth'
import { ensureDoc, getDoc, updateDoc } from '../lib/store'
import { useCollab, usePeers } from '../lib/useCollab'
import { isValidDocId, LIMITS, normalizeTitle } from '../lib/validate'

const WELCOME = `
<h1>Welcome to SyncDoc</h1>
<p>Open this document in a second tab and start typing. Your changes show up in both places.</p>
<h2>Try these</h2>
<ul>
  <li><p>Select a word and press <strong>Bold</strong> in the toolbar.</p></li>
  <li><p>Turn a line into a heading or a list.</p></li>
  <li><p>Press the share button to copy a link to this document.</p></li>
</ul>
<blockquote><p>Everything is saved on this device as you type, even offline.</p></blockquote>
`

const STATUS = {
  local: { label: 'Saved on this device', tone: 'idle' },
  connecting: { label: 'Connecting…', tone: 'wait' },
  online: { label: 'Live', tone: 'ok' },
  offline: { label: 'Offline, saved on this device', tone: 'warn' },
}

export default function DocumentPage() {
  const { id } = useParams()
  // A mangled link goes back to the document list instead of creating a junk document.
  if (!isValidDocId(id)) return <Navigate to="/" replace />
  return <DocumentView id={id} />
}

function DocumentView({ id }) {
  const navigate = useNavigate()
  const toast = useToast()
  const user = useUser()
  const { session, status } = useCollab(id)
  const [title, setTitle] = useState(() => getDoc(id)?.title ?? 'Untitled document')

  useEffect(() => {
    ensureDoc(id)
  }, [id])

  // The title lives in the shared document so collaborators see renames.
  useEffect(() => {
    if (!session) return
    const meta = session.ydoc.getMap('meta')
    if (meta.has('title')) setTitle(meta.get('title'))
    else meta.set('title', getDoc(id)?.title ?? 'Untitled document')
    const onChange = () => {
      const t = meta.get('title') ?? ''
      setTitle(t)
      updateDoc(id, { title: t })
    }
    meta.observe(onChange)
    return () => meta.unobserve(onChange)
  }, [session, id])

  const saveTitle = (t) => {
    setTitle(t)
    updateDoc(id, { title: t })
    session?.ydoc.getMap('meta').set('title', t)
  }
  // While typing: drop line breaks and cap the length. On leaving the box: trim,
  // and never leave a document without a name.
  const onTitle = (e) => saveTitle(e.target.value.replace(/[\r\n\t]+/g, ' ').slice(0, LIMITS.titleMax))
  const onTitleBlur = () => saveTitle(normalizeTitle(title) || 'Untitled document')

  const peers = usePeers(session?.provider)
  const everyone = session?.provider ? peers : [{ clientId: 0, me: true, ...user }]

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast('Link copied')
    } catch {
      toast('Copy the address bar to share this document')
    }
  }

  const s = STATUS[status]

  return (
    <div className="docpage">
      <header className="doc-top">
        <button className="icon-btn" onClick={() => navigate('/')} aria-label="Back to documents" title="Back to documents">
          <Icon name="back" />
        </button>
        <input className="title-input" value={title} maxLength={LIMITS.titleMax} onChange={onTitle} onBlur={onTitleBlur} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} placeholder="Untitled document" aria-label="Document title" />
        <div className="doc-top-end">
          <span className={'status status-' + s.tone} role="status">
            <i className="dot" />
            <span className="status-text">{s.label}</span>
          </span>
          <Presence peers={everyone} />
          <motion.button className="btn btn-primary btn-sm" onClick={share} whileTap={{ scale: 0.95 }}>
            <Icon name="link" size={16} /> <span className="share-text">Share</span>
          </motion.button>
          <ThemeToggle />
        </div>
      </header>

      {session ? (
        <DocEditor key={id} docId={id} session={session} user={user} />
      ) : (
        <div className="sheet-wrap">
          <div className="sheet sheet-loading" aria-busy="true">
            <span className="skeleton" style={{ width: '46%', height: 34 }} />
            <span className="skeleton" style={{ width: '92%' }} />
            <span className="skeleton" style={{ width: '84%' }} />
            <span className="skeleton" style={{ width: '60%' }} />
          </div>
        </div>
      )}
    </div>
  )
}

function DocEditor({ docId, session, user }) {
  const { ydoc, provider } = session
  const [stats, setStats] = useState({ words: 0 })
  const timer = useRef(null)

  const extensions = [
    StarterKit.configure({ undoRedo: false }), // Yjs keeps its own undo history
    Highlight,
    Placeholder.configure({ placeholder: 'Start typing. Everything is saved as you go.' }),
    Collaboration.configure({ document: ydoc }),
  ]
  if (provider) {
    extensions.push(
      CollaborationCaret.configure({
        provider,
        user: { name: user.name, color: user.color },
        render: (u) => {
          const caret = document.createElement('span')
          caret.className = 'peer-caret'
          caret.style.setProperty('--c', u.color)
          const flag = document.createElement('b')
          flag.textContent = u.name
          caret.append(flag)
          return caret
        },
      }),
    )
  }

  const editor = useEditor(
    {
      extensions,
      editorProps: { attributes: { class: 'prose', 'aria-label': 'Document text' } },
      onCreate: ({ editor }) => {
        const doc = getDoc(docId)
        if (doc?.seed === 'welcome' && editor.isEmpty) editor.commands.setContent(WELCOME)
        if (doc?.seed) updateDoc(docId, { seed: undefined })
        setStats({ words: countWords(editor.getText()) })
      },
      onUpdate: ({ editor }) => {
        const text = editor.getText()
        setStats({ words: countWords(text) })
        clearTimeout(timer.current)
        timer.current = setTimeout(() => updateDoc(docId, { preview: text.replace(/\s+/g, ' ').trim().slice(0, 160) }), 500)
      },
    },
    [docId],
  )

  useEffect(() => () => clearTimeout(timer.current), [])

  if (!editor) return null

  return (
    <>
      <div className="toolbar-wrap">
        <Toolbar editor={editor} />
      </div>
      <div className="sheet-wrap" onClick={() => editor.chain().focus().run()}>
        <motion.div
          className="sheet"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          <EditorContent editor={editor} />
        </motion.div>
        <p className="doc-foot">{stats.words} {stats.words === 1 ? 'word' : 'words'}</p>
      </div>
    </>
  )
}

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}
