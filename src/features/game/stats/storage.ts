import { getJsonItem, setJsonItem, removeItem } from '@/shared/lib/storage'
import type { GameResult } from './types'

const HISTORY_KEY = 'gameHistory2048'

export function loadHistory(): GameResult[] {
  const data = getJsonItem<GameResult[]>(HISTORY_KEY)
  if (!data) {
    return []
  }
  return Array.isArray(data) ? data : []
}

export function saveHistory(history: GameResult[]): void {
  setJsonItem(HISTORY_KEY, history)
}

export function clearHistoryStorage(): void {
  removeItem(HISTORY_KEY)
}

