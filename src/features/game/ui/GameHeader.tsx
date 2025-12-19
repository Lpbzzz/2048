import { formatScore } from "@/shared/lib/format";

type GameHeaderProps = {
  score: number;
  bestScore: number;
};

export function GameHeader({ score, bestScore }: GameHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-5xl font-black tracking-tight bg-gradient-to-br from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          2048
        </h1>
        <p className="text-xs text-slate-400 mt-2 font-medium">
          方向键 / WASD 控制移动
        </p>
      </div>
      <div className="flex gap-3">
        <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 px-4 py-3 rounded-xl border border-slate-700/50 shadow-lg min-w-[90px]">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
            Score
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            {formatScore(score)}
          </div>
        </div>
        <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 px-4 py-3 rounded-xl border border-slate-700/50 shadow-lg min-w-[90px]">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
            Best
          </div>
          <div className="text-2xl font-bold text-cyan-400">
            {formatScore(bestScore)}
          </div>
        </div>
      </div>
    </div>
  );
}
