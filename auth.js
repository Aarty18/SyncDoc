import { useSyncExternalStore } from 'react'
import { colorFor } from './colors'
import { isValidUser, normalizeName } from './validate'

const KEY = 'syncdoc.user.v1'
const listeners = new Set()

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return isValidUser(saved) ? saved : null
  } catch {
    return null
  }
}
let user = read()

function emit() {
  listeners.forEach((l) => l())
}

export function signIn({ name, email }) {
  const clean = normalizeName(name) || 'Guest'
  user = { name: clean, email: String(email ?? '').trim(), color: colorFor(clean) }
  try { localStorage.setItem(KEY, JSON.stringify(user)) } catch {}
  emit()
}

export function signOut() {
  user = null
  try { localStorage.removeItem(KEY) } catch {}
  emit()
}

export function useUser() {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    () => user,
  )
}
