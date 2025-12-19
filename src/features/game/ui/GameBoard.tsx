import type { Board } from "../types";
import { getTileClass } from "../lib/tile";

type GameBoardProps = {
  board: Board;
};

export function GameBoard({ board }: GameBoardProps) {
  return (
    <div className="relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-2xl p-5 shadow-2xl border border-slate-700/30 backdrop-blur-sm will-change-transform">
      <div className="grid grid-cols-4 gap-3 bg-slate-950/40 p-4 rounded-xl">
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={`aspect-square rounded-xl flex items-center justify-center text-3xl font-black transition-all duration-200 will-change-transform ${
                cell ? "shadow-lg" : ""
              } ${getTileClass(cell)}`}
              style={{ transform: "translateZ(0)" }}
            >
              {cell}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
