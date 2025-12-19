import type { GameResult } from "../stats/types";
import { evaluateGame } from "../stats/evaluate";
import { GameTrendChart } from "./GameTrendChart";
import { GameHistoryTrendChart } from "./GameHistoryTrendChart";

type GameStatsModalMode = "current" | "history";

type GameStatsModalProps = {
  open: boolean;
  mode: GameStatsModalMode;
  currentResult: GameResult | null;
  history: GameResult[];
  onClose: () => void;
  onClear: () => void;
};

export function GameStatsModal({
  open,
  mode,
  currentResult,
  history,
  onClose,
  onClear,
}: GameStatsModalProps) {
  if (!open) {
    return null;
  }

  const historyPoints = history.slice(-20).map((item) => ({
    id: `${item.id}-final`,
    x: item.steps,
    y: item.score,
  }));

  const currentPoints =
    mode === "current" && currentResult?.stepsTimeline
      ? currentResult.stepsTimeline.map((point) => ({
          id: `${currentResult.id}-step-${point.step}`,
          x: point.step,
          y: point.score,
        }))
      : [];

  const chartData = mode === "current" ? currentPoints : historyPoints;

  const highlightId =
    mode === "current" && currentPoints.length > 0
      ? currentPoints[currentPoints.length - 1].id
      : mode === "history" && currentResult
      ? `${currentResult.id}-final`
      : undefined;

  const rating = currentResult ? evaluateGame(currentResult) : null;

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700/50 px-6 py-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-50 flex items-center gap-2">
              {mode === "current" ? (
                <>
                  <svg
                    className="w-5 h-5 text-cyan-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                    />
                  </svg>
                  本局表现
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                  多局趋势
                </>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {mode === "current"
                ? "步数为横轴，分数为纵轴，展示本局每一步的得分变化"
                : "局数为横轴，步数为纵轴，展示达成2048的进步趋势（步数越少越好）"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 transition-colors p-2 hover:bg-slate-800 rounded-lg"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {mode === "current" && rating && currentResult && (
          <div className="mb-4 flex items-center justify-between gap-4 bg-gradient-to-r from-slate-800/50 to-slate-800/30 p-4 rounded-xl border border-slate-700/30">
            <div className="flex items-baseline gap-3">
              <span className="text-xs text-slate-400 font-medium">
                本局评分
              </span>
              <span className="text-4xl font-black bg-gradient-to-br from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                {rating.score}
              </span>
              <span className="text-sm text-slate-400">/ 100</span>
              <span className="ml-2 inline-flex items-center rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 px-3 py-1 text-sm font-bold text-emerald-300">
                {rating.grade} 等级
              </span>
            </div>
            <div className="text-xs text-slate-400 text-right space-y-1">
              <div className="flex items-center gap-2 justify-end">
                <span className="text-slate-500">步数</span>
                <span className="font-bold text-slate-300">
                  {currentResult.steps}
                </span>
              </div>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-slate-500">分数</span>
                <span className="font-bold text-slate-300">
                  {currentResult.score}
                </span>
              </div>
              <div className="flex items-center gap-2 justify-end">
                {currentResult.reached2048 ? (
                  <span className="text-emerald-400 font-bold">
                    ✓ 达成 2048
                  </span>
                ) : (
                  <span className="text-slate-500">未达成 2048</span>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mb-4">
          {mode === "current" ? (
            <GameTrendChart
              data={chartData}
              highlightId={highlightId}
              xName="步数"
              yName="分数"
            />
          ) : (
            <GameHistoryTrendChart history={history} />
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClear}
            className="group rounded-lg border border-slate-600/50 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800/50 hover:border-red-500/50 hover:text-red-400 transition-all"
          >
            <span className="flex items-center gap-2">
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              清空统计数据
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 px-5 py-2 text-sm font-medium text-slate-100 hover:from-slate-600 hover:to-slate-700 transition-all shadow-lg hover:shadow-xl"
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  );
}
