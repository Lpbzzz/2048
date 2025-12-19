import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useGame } from "@/features/game";
import type { Direction } from "@/features/game";
import { useGameStats } from "@/features/game/stats/hooks/useGameStats";
import type { GameResult } from "@/features/game/stats/types";
import {
  GameHeader,
  GameBoard,
  GameControls,
  GameStatusBanner,
} from "@/features/game/ui";

const loadStatsModal = () => import("@/features/game/ui/GameStatsModal");

const GameStatsModalLazy = lazy(async () => {
  const mod = await loadStatsModal();
  return { default: mod.GameStatsModal };
});

export default function App() {
  const { state, bestScore, statusText, move, restart } = useGame();
  const { history, recordResult, clearHistory } = useGameStats();
  const [statsOpen, setStatsOpen] = useState(false);
  const [statsMode, setStatsMode] = useState<"current" | "history">("current");
  const [lastResult, setLastResult] = useState<GameResult | null>(null);
  const [statsReady, setStatsReady] = useState(false);
  const [stepSeries, setStepSeries] = useState<
    { step: number; score: number }[]
  >([]);
  const hasRecordedRef = useRef(false);

  const isLiveGame = !state.isGameOver && !state.hasWon && state.steps > 0;

  const liveResult: GameResult | null = isLiveGame
    ? {
        id: "live",
        timestamp: Date.now(),
        score: state.score,
        steps: state.steps,
        reached2048: state.hasWon,
        stepsTimeline: stepSeries,
      }
    : null;

  const historyForModal =
    statsMode === "history" && liveResult ? [...history, liveResult] : history;

  const currentResultForModal =
    statsMode === "current" && liveResult ? liveResult : lastResult;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      let direction: Direction | null = null;
      if (event.key === "ArrowUp" || event.key === "w" || event.key === "W") {
        direction = "up";
      } else if (
        event.key === "ArrowDown" ||
        event.key === "s" ||
        event.key === "S"
      ) {
        direction = "down";
      } else if (
        event.key === "ArrowLeft" ||
        event.key === "a" ||
        event.key === "A"
      ) {
        direction = "left";
      } else if (
        event.key === "ArrowRight" ||
        event.key === "d" ||
        event.key === "D"
      ) {
        direction = "right";
      }

      if (direction) {
        event.preventDefault();
        move(direction);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [move]);

  useEffect(() => {
    let cancelled = false;
    loadStatsModal().then(() => {
      if (!cancelled) {
        setStatsReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (state.steps === 0) {
      setStepSeries([]);
      return;
    }
    setStepSeries((previous) => {
      const last = previous[previous.length - 1];
      if (last && last.step === state.steps && last.score === state.score) {
        return previous;
      }
      return [...previous, { step: state.steps, score: state.score }];
    });
  }, [state.steps, state.score]);

  useEffect(() => {
    if (!(state.isGameOver || state.hasWon)) {
      return;
    }
    if (state.steps === 0) {
      return;
    }
    if (hasRecordedRef.current) {
      return;
    }
    const result = recordResult({
      score: state.score,
      steps: state.steps,
      reached2048: state.hasWon,
      stepsTimeline: stepSeries,
    });
    hasRecordedRef.current = true;
    setLastResult(result);
    setStatsMode("current");
    setStatsOpen(true);
  }, [
    state.isGameOver,
    state.hasWon,
    state.score,
    state.steps,
    recordResult,
    stepSeries,
  ]);

  const handleRestart = () => {
    hasRecordedRef.current = false;
    setStatsOpen(false);
    setLastResult(null);
    restart();
  };

  const handleShowCurrentTrend = () => {
    setStatsMode("current");
    setStatsOpen(true);
  };

  const handleShowHistoryTrend = () => {
    setStatsMode("history");
    setStatsOpen(true);
  };

  const handleCloseStats = () => {
    setStatsOpen(false);
  };

  const handleClearStats = () => {
    clearHistory();
  };

  return (
    <div className="min-h-screen flex items-center justify-center text-slate-100 p-4">
      <div className="w-full max-w-lg">
        <GameHeader score={state.score} bestScore={bestScore} />
        <GameBoard board={state.board} />
        <GameControls
          onMove={move}
          onRestart={handleRestart}
          onShowCurrentTrend={handleShowCurrentTrend}
          onShowHistoryTrend={handleShowHistoryTrend}
          showStatsButton={statsReady}
        />
        <GameStatusBanner text={statusText} />
      </div>
      {statsReady && (
        <Suspense fallback={null}>
          <GameStatsModalLazy
            open={statsOpen}
            mode={statsMode}
            currentResult={currentResultForModal}
            history={historyForModal}
            onClose={handleCloseStats}
            onClear={handleClearStats}
          />
        </Suspense>
      )}
    </div>
  );
}
