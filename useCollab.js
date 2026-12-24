import { useEffect, useState } from 'react'
import * as Y from 'yjs'
import { IndexeddbPersistence } from 'y-indexeddb'
import { HocuspocusProvider } from '@hocuspocus/provider'

// Sets up one Yjs document per SyncDoc document.
//  - Always saves to this browser (IndexedDB), so it works offline.
//  - If VITE_WS_URL is set, also syncs through the Hocuspocus server.
export function useCollab(docId) {
  const [session, setSession] = useState(null)
  const [status, setStatus] = useState('local') // local | connecting | online | offline

  useEffect(() => {
    let alive = true
    const ydoc = new Y.Doc()
    const idb = new IndexeddbPersistence(`syncdoc:${docId}`, ydoc)
    let provider = null

    const wsUrl = import.meta.env.VITE_WS_URL
    if (wsUrl) {
      setStatus('connecting')
      provider = new HocuspocusProvider({
        url: wsUrl,
        name: docId,
        document: ydoc,
        onStatus: ({ status: s }) => {
          if (!alive) return
          setStatus(s === 'connected' ? 'online' : s === 'connecting' ? 'connecting' : 'offline')
        },
      })
    } else {
      setStatus('local')
    }

    idb.whenSynced.then(() => {
      if (alive) setSession({ ydoc, provider })
    })

    return () => {
      alive = false
      setSession(null)
      provider?.destroy()
      idb.destroy()
      ydoc.destroy()
    }
  }, [docId])

  return { session, status }
}

// Everyone currently in the document, read from Yjs awareness.
export function usePeers(provider) {
  const [peers, setPeers] = useState([])

  useEffect(() => {
    if (!provider) {
      setPeers([])
      return
    }
    const awareness = provider.awareness
    const read = () => {
      const list = []
      awareness.getStates().forEach((state, clientId) => {
        if (state.user) list.push({ clientId, me: clientId === awareness.clientID, ...state.user })
      })
      setPeers(list)
    }
    read()
    awareness.on('change', read)
    return () => awareness.off('change', read)
  }, [provider])

  return peers
}
