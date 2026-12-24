// Collaborator colours. Each person keeps the same colour everywhere.
export const PALETTE = ['#FF5C8A', '#1FBF9A', '#F5A524', '#8B5CF6', '#06B6D4', '#EF6C3C']

export function colorFor(name = '') {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return PALETTE[h % PALETTE.length]
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}
