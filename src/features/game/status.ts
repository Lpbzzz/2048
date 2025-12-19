import type { GameState } from './types'

export function getStatusText(state: GameState): string | null {
  if (state.hasWon) {
    return '恭喜，你达成了 2048'
  }
  if (state.isGameOver) {
    return '没有可用移动，游戏结束'
  }
  return null
}

