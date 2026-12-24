import { useSyncExternalStore } from 'react'
import { colorFor } from './colors'

const KEY = 'syncdoc.user.v1'
const listeners = new Set()

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null
  } catch {
    return null
  }
}
let user = read()

function emit() {
  listeners.forEach((l) => l())
}

export function signIn({ name, email }) {
  const clean = name.trim() || 'Guest'
  user = { name: clean, email: email.trim(), color: colorFor(clean) }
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
