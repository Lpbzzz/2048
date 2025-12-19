import { useCallback, useEffect, useState } from "react";
import type { GameResult, StepPoint } from "../types";
import { loadHistory, saveHistory, clearHistoryStorage } from "../storage";

type RecordInput = {
  score: number;
  steps: number;
  reached2048: boolean;
  stepsTimeline: StepPoint[];
};

type UseGameStatsResult = {
  history: GameResult[];
  recordResult: (input: RecordInput) => GameResult;
  clearHistory: () => void;
};

export function useGameStats(): UseGameStatsResult {
  const [history, setHistory] = useState<GameResult[]>([]);

  useEffect(() => {
    const data = loadHistory();
    setHistory(data);
  }, []);

  const recordResult = useCallback((input: RecordInput) => {
    let created: GameResult | null = null;
    setHistory((previous) => {
      const gameNumber = previous.length + 1;
      created = {
        id: `${Date.now()}-${gameNumber}`,
        gameNumber,
        timestamp: Date.now(),
        score: input.score,
        steps: input.steps,
        reached2048: input.reached2048,
        stepsTimeline: input.stepsTimeline,
      };
      const next = [...previous, created];
      saveHistory(next);
      return next;
    });
    if (!created) {
      throw new Error("Failed to create game result");
    }
    return created;
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    clearHistoryStorage();
  }, []);

  return {
    history,
    recordResult,
    clearHistory,
  };
}
