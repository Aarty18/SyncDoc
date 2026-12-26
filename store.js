import { useSyncExternalStore } from 'react'
import { isValidDocMeta, LIMITS, normalizeTitle } from './validate'

// Document list (titles, previews, timestamps). The text itself lives in Yjs.
// Swap these functions for API calls once the server has a database.
const KEY = 'syncdoc.docs.v1'
const listeners = new Set()

const uid = () => Math.random().toString(36).slice(2, 10)

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (Array.isArray(raw)) {
      const clean = raw.filter(isValidDocMeta).map((d) => ({ ...d, title: normalizeTitle(d.title), preview: typeof d.preview === 'string' ? d.preview.slice(0, 200) : '' }))
      if (clean.length) return clean
    }
  } catch {}
  const now = Date.now()
  return [
    { id: uid(), title: 'Welcome to SyncDoc', preview: 'Open this doc in two tabs and start typing.', updatedAt: now, seed: 'welcome' },
  ]
}

let docs = load()
persist()

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(docs)) } catch {}
}
function emit() {
  persist()
  listeners.forEach((l) => l())
}

export function useDocs() {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    () => docs,
  )
}

export function getDoc(id) {
  return docs.find((d) => d.id === id)
}

export function createDoc(title = 'Untitled document') {
  const doc = { id: uid(), title: normalizeTitle(title) || 'Untitled document', preview: '', updatedAt: Date.now() }
  docs = [doc, ...docs]
  emit()
  return doc.id
}

// Opening a shared link in a browser that has never seen the document.
export function ensureDoc(id) {
  if (docs.some((d) => d.id === id)) return
  docs = [{ id, title: 'Untitled document', preview: '', updatedAt: Date.now() }, ...docs]
  emit()
}

export function updateDoc(id, patch) {
  if (typeof patch.title === 'string') patch = { ...patch, title: patch.title.slice(0, LIMITS.titleMax) }
  docs = docs.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: Date.now() } : d))
  emit()
}

export function deleteDoc(id) {
  docs = docs.filter((d) => d.id !== id)
  emit()
}

export function timeAgo(ts) {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000))
  if (s < 60) return 'just now'
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} hr ago`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d} day${d > 1 ? 's' : ''} ago`
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}
