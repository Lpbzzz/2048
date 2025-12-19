import { useEffect, useRef, useMemo } from "react";
import * as echarts from "echarts/core";
import { LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsType } from "echarts/core";
import type { EChartsOption } from "echarts";
import type { GameResult } from "../stats/types";

echarts.use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

type GameHistoryTrendChartProps = {
  history: GameResult[];
};

export function GameHistoryTrendChart({ history }: GameHistoryTrendChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<EChartsType | null>(null);
  const resizeTimerRef = useRef<number | null>(null);

  // 使用 useMemo 缓存成功游戏数据
  const successGames = useMemo(
    () => history.filter((game) => game.reached2048),
    [history]
  );

  // 缓存图表数据
  const seriesData = useMemo(
    () => successGames.map((game) => [game.gameNumber, game.steps]),
    [successGames]
  );

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    let chart = chartRef.current;
    if (!chart) {
      chart = echarts.init(containerRef.current);
      chartRef.current = chart;
    }

    // 只选择达成2048的对局
    if (successGames.length === 0) {
      const option: EChartsOption = {
        title: {
          text: "暂无成功达成 2048 的对局",
          left: "center",
          top: "middle",
          textStyle: {
            color: "#64748b",
            fontSize: 14,
          },
        },
      };
      chart.setOption(option);
      return;
    }

    const option: EChartsOption = {
      grid: {
        left: 50,
        right: 16,
        top: 30,
        bottom: 40,
      },
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "cross",
          crossStyle: {
            color: "#64748b",
          },
        },
        backgroundColor: "rgba(15, 23, 42, 0.95)",
        borderColor: "#475569",
        borderWidth: 1,
        textStyle: {
          color: "#e2e8f0",
        },
        formatter: (params: any) => {
          if (!params || params.length === 0) {
            return "";
          }
          const param = params[0];
          const value = param.value;
          if (!value) {
            return "";
          }
          const [gameNum, steps] = value;
          return `<div style="padding: 4px;">
            <div style="color: #94a3b8; font-size: 12px; margin-bottom: 4px;">第 ${gameNum} 局</div>
            <div style="font-size: 14px; font-weight: bold; color: #22c55e;">步数: ${steps}</div>
            <div style="font-size: 12px; color: #94a3b8; margin-top: 2px;">达成 2048 ✓</div>
          </div>`;
        },
      },
      xAxis: {
        type: "value",
        name: "局数",
        nameLocation: "middle",
        nameGap: 25,
        min: Math.max(
          1,
          Math.min(...successGames.map((g) => g.gameNumber)) - 1
        ),
        minInterval: 1,
        axisLine: { lineStyle: { color: "#64748b" } },
        axisLabel: {
          color: "#94a3b8",
          formatter: (value: number) => Math.floor(value).toString(),
        },
        splitLine: { lineStyle: { color: "#1e293b" } },
      },
      yAxis: {
        type: "value",
        name: "步数",
        nameLocation: "middle",
        nameGap: 40,
        min: 0,
        minInterval: 1,
        splitNumber: Math.min(
          8,
          Math.ceil(Math.max(...seriesData.map((d) => d[1])) / 50) * 2
        ),
        axisLine: { lineStyle: { color: "#64748b" } },
        axisLabel: {
          color: "#94a3b8",
          formatter: (value: number) => Math.floor(value).toString(),
        },
        splitLine: {
          lineStyle: {
            color: "#1e293b",
            type: "dashed",
          },
        },
      },
      series: [
        {
          type: "line",
          smooth: true,
          data: seriesData,
          lineStyle: { color: "#22c55e", width: 2 },
          showSymbol: false,
          symbolSize: 8,
          itemStyle: {
            color: "transparent",
            borderWidth: 0,
          },
          emphasis: {
            focus: "series",
            scale: true,
            itemStyle: {
              color: "#22c55e",
              borderColor: "#22c55e",
              borderWidth: 3,
              shadowBlur: 10,
              shadowColor: "rgba(34, 197, 94, 0.5)",
            },
          },
        } as any,
      ],
    };

    if (!chart) {
      return;
    }

    chart.setOption(option);

    // 防抖处理的 resize
    const handleResize = () => {
      if (resizeTimerRef.current) {
        window.cancelAnimationFrame(resizeTimerRef.current);
      }
      resizeTimerRef.current = window.requestAnimationFrame(() => {
        chart?.resize();
      });
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeTimerRef.current) {
        window.cancelAnimationFrame(resizeTimerRef.current);
      }
    };
  }, [successGames, seriesData]);

  return <div ref={containerRef} className="w-full h-64" />;
}
