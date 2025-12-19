export type Cell = number | null

export type Board = Cell[][]

export type Direction = 'up' | 'down' | 'left' | 'right'

export type GameState = {
  board: Board
  score: number
  isGameOver: boolean
  hasWon: boolean
  steps: number
}
