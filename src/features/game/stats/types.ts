export type StepPoint = {
  step: number
  score: number
}

export type GameResult = {
  id: string
  timestamp: number
  score: number
  steps: number
  reached2048: boolean
  stepsTimeline?: StepPoint[]
}
