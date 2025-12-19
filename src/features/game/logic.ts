import type { Board, Cell, Direction, GameState } from './types'
import { BOARD_SIZE } from './constants'

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null)
  )
}

export function cloneBoard(board: Board): Board {
  return board.map(row => [...row])
}

export function addRandomTile(board: Board): Board {
  const empty: { x: number; y: number }[] = []
  for (let y = 0; y < BOARD_SIZE; y += 1) {
    for (let x = 0; x < BOARD_SIZE; x += 1) {
      if (board[y][x] === null) {
        empty.push({ x, y })
      }
    }
  }
  if (empty.length === 0) {
    return board
  }
  const index = Math.floor(Math.random() * empty.length)
  const { x, y } = empty[index]
  const value = Math.random() < 0.9 ? 2 : 4
  const next = cloneBoard(board)
  next[y][x] = value
  return next
}

type MoveResult = {
  board: Board
  scoreGained: number
  moved: boolean
}

export function move(board: Board, direction: Direction): MoveResult {
  if (direction === 'left') {
    return moveLeft(board)
  }
  if (direction === 'right') {
    return moveRight(board)
  }
  if (direction === 'up') {
    return moveUp(board)
  }
  return moveDown(board)
}

function moveLeft(board: Board): MoveResult {
  const next = createEmptyBoard()
  let moved = false
  let scoreGained = 0

  for (let y = 0; y < BOARD_SIZE; y += 1) {
    const row = board[y]
    const { line, scoreDelta, didMove } = compressAndMerge(row)
    scoreGained += scoreDelta
    if (didMove) {
      moved = true
    }
    for (let x = 0; x < BOARD_SIZE; x += 1) {
      next[y][x] = line[x]
      if (row[x] !== next[y][x]) {
        moved = true
      }
    }
  }

  return { board: next, scoreGained, moved }
}

function moveRight(board: Board): MoveResult {
  const reversed = board.map(row => [...row].reverse())
  const result = moveLeft(reversed)
  return {
    board: result.board.map(row => [...row].reverse()),
    scoreGained: result.scoreGained,
    moved: result.moved
  }
}

function moveUp(board: Board): MoveResult {
  const transposed = transpose(board)
  const result = moveLeft(transposed)
  return {
    board: transpose(result.board),
    scoreGained: result.scoreGained,
    moved: result.moved
  }
}

function moveDown(board: Board): MoveResult {
  const transposed = transpose(board)
  const result = moveRight(transposed)
  return {
    board: transpose(result.board),
    scoreGained: result.scoreGained,
    moved: result.moved
  }
}

function transpose(board: Board): Board {
  const next = createEmptyBoard()
  for (let y = 0; y < BOARD_SIZE; y += 1) {
    for (let x = 0; x < BOARD_SIZE; x += 1) {
      next[x][y] = board[y][x]
    }
  }
  return next
}

function compressAndMerge(row: Cell[]): {
  line: Cell[]
  scoreDelta: number
  didMove: boolean
} {
  const tiles = row.filter(cell => cell !== null) as number[]
  const result: number[] = []
  let scoreDelta = 0
  let didMove = false

  let i = 0
  while (i < tiles.length) {
    const current = tiles[i]
    const next = tiles[i + 1]
    if (next !== undefined && current === next) {
      const merged = current * 2
      result.push(merged)
      scoreDelta += merged
      i += 2
      didMove = true
    } else {
      result.push(current)
      i += 1
    }
  }

  while (result.length < BOARD_SIZE) {
    result.push(0)
  }

  const line: Cell[] = result.map(value => (value === 0 ? null : value))
  if (!didMove) {
    for (let index = 0; index < BOARD_SIZE; index += 1) {
      if (row[index] !== line[index]) {
        didMove = true
        break
      }
    }
  }

  return { line, scoreDelta, didMove }
}

export function hasAvailableMoves(board: Board): boolean {
  for (let y = 0; y < BOARD_SIZE; y += 1) {
    for (let x = 0; x < BOARD_SIZE; x += 1) {
      const value = board[y][x]
      if (value === null) {
        return true
      }
      const right = x + 1 < BOARD_SIZE ? board[y][x + 1] : null
      const down = y + 1 < BOARD_SIZE ? board[y + 1][x] : null
      if (right === value || down === value) {
        return true
      }
    }
  }
  return false
}

export function hasReached2048(board: Board): boolean {
  for (let y = 0; y < BOARD_SIZE; y += 1) {
    for (let x = 0; x < BOARD_SIZE; x += 1) {
      const value = board[y][x]
      if (value !== null && value >= 2048) {
        return true
      }
    }
  }
  return false
}

export function createInitialState(): GameState {
  let board = createEmptyBoard()
  board = addRandomTile(board)
  board = addRandomTile(board)
  return {
    board,
    score: 0,
    isGameOver: false,
    hasWon: false,
    steps: 0
  }
}
