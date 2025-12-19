import type { Direction } from "../types";

type GameControlsProps = {
  onMove: (direction: Direction) => void;
  onRestart: () => void;
  onShowCurrentTrend: () => void;
  onShowHistoryTrend: () => void;
  showStatsButton: boolean;
};

export function GameControls({
  onMove,
  onRestart,
  onShowCurrentTrend,
  onShowHistoryTrend,
  showStatsButton,
}: GameControlsProps) {
  return (
    <div className="mt-6 space-y-4">
      {/* 主操作按钮组 */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onRestart}
          className="group relative px-6 py-3 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-900 font-bold transition-all shadow-lg hover:shadow-emerald-500/50 hover:scale-105 active:scale-95"
        >
          <span className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            重新开始
          </span>
        </button>

        {/* 方向控制按钮 */}
        <div className="grid grid-cols-3 gap-2">
          <div></div>
          <button
            type="button"
            onClick={() => onMove("up")}
            className="w-11 h-11 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-lg font-bold transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95"
          >
            ↑
          </button>
          <div></div>
          <button
            type="button"
            onClick={() => onMove("left")}
            className="w-11 h-11 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-lg font-bold transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => onMove("down")}
            className="w-11 h-11 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-lg font-bold transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => onMove("right")}
            className="w-11 h-11 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-lg font-bold transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95"
          >
            →
          </button>
        </div>
      </div>

      {/* 趋势查看按钮 */}
      {showStatsButton && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onShowCurrentTrend}
            className="flex-1 group relative px-4 py-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/50 text-sm font-medium text-slate-200 transition-all hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20"
          >
            <span className="flex items-center justify-center gap-2">
              <svg
                className="w-4 h-4"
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
              本局趋势
            </span>
          </button>
          <button
            type="button"
            onClick={onShowHistoryTrend}
            className="flex-1 group relative px-4 py-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/50 text-sm font-medium text-slate-200 transition-all hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/20"
          >
            <span className="flex items-center justify-center gap-2">
              <svg
                className="w-4 h-4"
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
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
