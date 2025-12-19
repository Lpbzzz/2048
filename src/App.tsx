import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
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

  // 使用 useMemo 优化计算
  const isLiveGame = useMemo(
    () => !state.isGameOver && !state.hasWon && state.steps > 0,
    [state.isGameOver, state.hasWon, state.steps]
  );

  const liveResult: GameResult | null = useMemo(
    () =>
      isLiveGame
        ? {
            id: "live",
            gameNumber: history.length + 1,
            timestamp: Date.now(),
            score: state.score,
            steps: state.steps,
            reached2048: state.hasWon,
            stepsTimeline: stepSeries,
          }
        : null,
    [
      isLiveGame,
      history.length,
      state.score,
      state.steps,
      state.hasWon,
      stepSeries,
    ]
  );

  const historyForModal = useMemo(
    () =>
      statsMode === "history" && liveResult
        ? [...history, liveResult]
        : history,
    [statsMode, liveResult, history]
  );

  const currentResultForModal = useMemo(
    () => (statsMode === "current" && liveResult ? liveResult : lastResult),
    [statsMode, liveResult, lastResult]
  );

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

  // 移动端触摸滑动支持（优化版）
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    const minSwipeDistance = 50; // 最小滑动距离（像素）

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      // 防止页面滚动
      const deltaX = Math.abs(e.touches[0].clientX - touchStartX);
      const deltaY = Math.abs(e.touches[0].clientY - touchStartY);

      // 如果是明显的游戏滑动手势，阻止默认行为
      if (deltaX > 10 || deltaY > 10) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;

      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;
      const absDeltaX = Math.abs(deltaX);
      const absDeltaY = Math.abs(deltaY);

      // 判断是否达到最小滑动距离
      if (absDeltaX < minSwipeDistance && absDeltaY < minSwipeDistance) {
        return;
      }

      let direction: Direction | null = null;

      // 判断滑动方向（水平还是垂直）
      if (absDeltaX > absDeltaY) {
        // 水平滑动
        direction = deltaX > 0 ? "right" : "left";
      } else {
        // 垂直滑动
        direction = deltaY > 0 ? "down" : "up";
      }

      if (direction) {
        move(direction);
      }
    };

    const gameContainer = document.getElementById("game-container");
    if (gameContainer) {
      gameContainer.addEventListener("touchstart", handleTouchStart, {
        passive: true,
      });
      gameContainer.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });
      gameContainer.addEventListener("touchend", handleTouchEnd, {
        passive: true,
      });

      return () => {
        gameContainer.removeEventListener("touchstart", handleTouchStart);
        gameContainer.removeEventListener("touchmove", handleTouchMove);
        gameContainer.removeEventListener("touchend", handleTouchEnd);
      };
    }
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

  const handleRestart = useCallback(() => {
    hasRecordedRef.current = false;
    setStatsOpen(false);
    setLastResult(null);
    restart();
  }, [restart]);

  const handleShowCurrentTrend = useCallback(() => {
    setStatsMode("current");
    setStatsOpen(true);
  }, []);

  const handleShowHistoryTrend = useCallback(() => {
    setStatsMode("history");
    setStatsOpen(true);
  }, []);

  const handleCloseStats = useCallback(() => {
    setStatsOpen(false);
  }, []);

  const handleClearStats = useCallback(() => {
    clearHistory();
  }, [clearHistory]);

  return (
    <div className="min-h-screen flex items-center justify-center text-slate-100 p-4">
      <div
        id="game-container"
        className="w-full max-w-lg touch-none select-none"
      >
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
