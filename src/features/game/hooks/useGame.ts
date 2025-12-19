import { useEffect, useState, useCallback } from 'react'
import {
  createInitialState,
  move,
  addRandomTile,
  hasAvailableMoves,
  hasReached2048
} from '../logic'
import type { Direction, GameState } from '../types'
import { BEST_SCORE_STORAGE_KEY } from '../constants'
import { getStatusText } from '../status'
import { getNumberItem, setNumberItem } from '@/shared/lib/storage'

type UseGameResult = {
  state: GameState
  bestScore: number
  statusText: string | null
  steps: number
  move: (direction: Direction) => void
  restart: () => void
}

export function useGame(): UseGameResult {
  const [state, setState] = useState<GameState>(() => createInitialState())
  const [bestScore, setBestScore] = useState(0)

  useEffect(() => {
    const stored = getNumberItem(BEST_SCORE_STORAGE_KEY)
    if (stored !== null) {
      setBestScore(stored)
    }
  }, [])

  const moveInDirection = useCallback((direction: Direction) => {
    setState(previous => {
      if (previous.isGameOver) {
        return previous
      }

      const result = move(previous.board, direction)
      if (!result.moved) {
        return previous
      }

      let board = addRandomTile(result.board)
      const score = previous.score + result.scoreGained
      const hasWonValue = hasReached2048(board)
      const hasMoves = hasAvailableMoves(board)
      const isGameOver = !hasMoves

      setBestScore(currentBest => {
        const nextBest = score > currentBest ? score : currentBest
        if (nextBest !== currentBest) {
          setNumberItem(BEST_SCORE_STORAGE_KEY, nextBest)
        }
        return nextBest
      })

      return {
        board,
        score,
        isGameOver,
        hasWon: previous.hasWon || hasWonValue,
        steps: previous.steps + 1
      }
    })
  }, [])

  const restart = useCallback(() => {
    setState(createInitialState())
  }, [])

  const text = getStatusText(state)

  return {
    state,
    bestScore,
    statusText: text,
    steps: state.steps,
    move: moveInDirection,
    restart
  }
}
