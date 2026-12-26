// All input rules live here, so the forms and the tests use the same ones.

export const LIMITS = { nameMin: 2, nameMax: 40, emailMax: 254, titleMax: 100, searchMax: 60 }

// Remove control characters (newlines, tabs, zero-width tricks) from pasted text.
const stripControl = (s) => String(s ?? '').replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, ' ')

export function normalizeName(value) {
  return stripControl(value).replace(/\s+/g, ' ').trim()
}

export function normalizeTitle(value) {
  return stripControl(value).replace(/\s+/g, ' ').trim().slice(0, LIMITS.titleMax)
}

export function validateName(value) {
  const name = normalizeName(value)
  if (!name) return 'Enter your name.'
  if (name.length < LIMITS.nameMin) return `Use at least ${LIMITS.nameMin} characters.`
  if (name.length > LIMITS.nameMax) return `Use ${LIMITS.nameMax} characters or fewer.`
  // Letters in any language, plus spaces, dots, apostrophes and hyphens.
  if (!/^\p{L}[\p{L}\p{M} .'’-]*$/u.test(name)) return 'Use letters, spaces, dots, apostrophes or hyphens only.'
  return ''
}

export function validateEmail(value) {
  const email = String(value ?? '').trim()
  if (!email) return 'Enter your email.'
  if (email.length > LIMITS.emailMax) return 'That email is too long.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'Enter an email like asha@example.com.'
  return ''
}

export function validateLogin({ name, email }) {
  const errors = {}
  const n = validateName(name)
  const e = validateEmail(email)
  if (n) errors.name = n
  if (e) errors.email = e
  return errors
}

// Shape checks for data read back from localStorage, which anyone can edit.
export const isValidUser = (u) =>
  !!u && typeof u === 'object' && typeof u.name === 'string' && u.name.length > 0 && typeof u.color === 'string' && /^#[0-9a-f]{6}$/i.test(u.color)

export const isValidDocMeta = (d) =>
  !!d && typeof d === 'object' && typeof d.id === 'string' && /^[\w-]{1,64}$/.test(d.id) && typeof d.title === 'string' && Number.isFinite(d.updatedAt)

// A document id from the address bar must look like one we generate.
export const isValidDocId = (id) => typeof id === 'string' && /^[\w-]{1,64}$/.test(id)
