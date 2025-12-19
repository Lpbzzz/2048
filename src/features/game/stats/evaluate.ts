import type { GameResult } from './types'

export type GameRating = {
  score: number
  grade: string
  comment: string
}

export function evaluateGame(result: GameResult): GameRating {
  const efficiency = result.score / Math.max(result.steps, 1)
  let value = efficiency
  if (result.reached2048) {
    value += 20
  }
  if (value > 120) {
    value = 120
  }
  const ratingScore = Math.round((value / 120) * 100)

  let grade = 'C'
  let comment = '有提升空间，多多练习手感'

  if (ratingScore >= 90) {
    grade = 'S'
    comment = '表现极佳，堪称教科书级别'
  } else if (ratingScore >= 75) {
    grade = 'A'
    comment = '发挥稳定，可以向更高分挑战'
  } else if (ratingScore >= 60) {
    grade = 'B'
    comment = '不错的表现，再优化一下步数'
  } else if (ratingScore >= 40) {
    grade = 'C'
    comment = '基础不错，可以多尝试不同思路'
  } else {
    grade = 'D'
    comment = '别气馁，多玩几局手就热起来了'
  }

  return {
    score: ratingScore,
    grade,
    comment
  }
}

