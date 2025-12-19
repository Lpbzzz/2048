export function getNumberItem(key: string): number | null {
  if (typeof window === 'undefined') {
    return null
  }
  const value = window.localStorage.getItem(key)
  if (!value) {
    return null
  }
  const parsed = Number.parseInt(value, 10)
  if (Number.isNaN(parsed)) {
    return null
  }
  return parsed
}

export function setNumberItem(key: string, value: number): void {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.setItem(key, String(value))
}

export function getJsonItem<T>(key: string): T | null {
  if (typeof window === 'undefined') {
    return null
  }
  const value = window.localStorage.getItem(key)
  if (!value) {
    return null
  }
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

export function setJsonItem(key: string, value: unknown): void {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function removeItem(key: string): void {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.removeItem(key)
}
