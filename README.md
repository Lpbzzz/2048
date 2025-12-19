# 2048 游戏项目说明

基于 Vite + React + TypeScript + TailwindCSS 的工程化 2048 小游戏，内置 React Compiler 优化和本地对局统计可视化。

## 技术栈与工程配置

- 构建工具：Vite 7（当前使用 7.3.x，ESM 配置，按需分包）
- 包管理：pnpm
- 前端框架：React 18 + TypeScript
- 样式：TailwindCSS 3
- 性能优化：
  - React Compiler（通过 `babel-plugin-react-compiler` 集成）
  - 路径别名 `@` 指向 `src`
  - ECharts 按需引入 + 独立分包 + 懒加载

## 目录结构概览

```text
src/
  main.tsx           应用入口
  App.tsx            页面壳与交互整合
  game.ts            re-export 游戏 feature

  features/
    game/
      types.ts       游戏领域类型定义
      constants.ts   棋盘大小等常量
      logic.ts       2048 核心逻辑（纯函数）
      status.ts      状态文案生成
      index.ts       game feature 聚合导出

      hooks/
        useGame.ts   游戏状态管理与操作

      stats/
        types.ts     对局统计类型
        storage.ts   本地历史存取封装
        evaluate.ts  对局评分模型
        hooks/
          useGameStats.ts  对局统计 Hook

      lib/
        tile.ts      数字块样式映射

      ui/
        GameHeader.tsx        头部标题与分数展示
        GameBoard.tsx         棋盘渲染
        GameControls.tsx      控制区（重开、方向键、查看趋势按钮）
        GameStatusBanner.tsx  胜利或失败提示
        GameStatsModal.tsx    对局统计弹窗（懒加载）
        GameTrendChart.tsx    使用 ECharts 渲染折线图
        index.ts              UI 组件聚合导出

  shared/
    lib/
      format.ts       分数格式化工具
      storage.ts      本地存储工具（number/json 封装）
```

## 核心功能说明

### 2048 游戏逻辑

- 棋盘：
  - 4×4 棋盘，使用 `Board = Cell[][]` 描述
  - `Cell` 为 `number | null`
- 核心操作：
  - `createEmptyBoard` 创建空棋盘
  - `addRandomTile` 在随机空格生成 2 或 4
  - `move` 支持上下左右四个方向，内部包含压缩与合并逻辑
  - `hasAvailableMoves` 判断是否还有可用移动
  - `hasReached2048` 判断是否存在大于等于 2048 的格子
- 状态结构 `GameState`：
  - `board` 当前棋盘
  - `score` 当前分数
  - `isGameOver` 是否无可用移动
  - `hasWon` 是否已经达成 2048
  - `steps` 本局有效移动次数（用于统计与评分）

### 状态管理与交互

- `useGame` Hook 负责游戏状态：

  - 使用 `useState<GameState>` 管理棋盘、分数、游戏结束状态
  - 使用 `steps` 记录本局移动次数
  - 从 `localStorage` 中读取并维护最高分 `bestScore`
  - 对外暴露：
    - `state` 当前游戏状态
    - `bestScore` 本地最高分
    - `statusText` 当前提示文案
    - `move(direction)` 执行一次移动
    - `restart()` 重新开始一局

- `App` 组件：
  - 监听键盘事件，支持方向键和 WASD 操作
  - 渲染头部、棋盘、控制区和状态提示
  - 负责集成对局统计弹窗和懒加载逻辑

### 本地对局统计与评分

统计功能位于 `src/features/game/stats`。

- 对局结果结构 `GameResult`：

  - `id` 唯一标识
  - `timestamp` 结束时间
  - `score` 分数
  - `steps` 步数
  - `reached2048` 是否达成 2048

- 本地存储：

  - 存储键：`gameHistory2048`
  - 使用 JSON 序列化存储对局数组
  - 封装在 `stats/storage.ts` 中

- 评分模型：

  - 基于效率 `score / steps` 计算基础评分
  - 达成 2048 会额外加权
  - 将综合得分映射到 0–100
  - 等级划分：
    - S：≥ 90
    - A：≥ 75
    - B：≥ 60
    - C：≥ 40
    - D：其他
  - 每个等级对应一条中文评价文案

- 统计 Hook `useGameStats`：

  - 初始化时从本地加载历史对局
  - 提供：
    - `history` 对局数组
    - `recordResult({ score, steps, reached2048 })` 记录一局并返回结果
    - `clearHistory()` 清空历史与本地存储

- 触发逻辑：
  - 每局结束条件：
    - `isGameOver === true` 或 `hasWon === true`
  - 满足结束条件且 `steps > 0` 且未重复记录时：
    - 调用 `recordResult` 写入本地历史
    - 自动弹出统计弹窗展示本局表现

### 图表展示与懒加载

- 使用 ECharts 显示「分数-步数」折线趋势：

  - 横轴：步数（越靠左表示步数越少）
  - 纵轴：分数（越靠上表示分数越高）
  - 意义：左上角的点代表「高分少步」的优质对局

- 图表组件 `GameTrendChart`：

  - 基于 `echarts/core` 按需引入：
    - `LineChart`
    - `GridComponent`
    - `TooltipComponent`
    - `CanvasRenderer`
  - 仅注册实际使用的组件，减小打包体积
  - 支持高亮当前对局点（使用不同颜色与点大小）

- 统计弹窗 `GameStatsModal`：

  - 模式：
    - `current`：当前对局表现，展示评分、等级、评价文案及本局数据
    - `history`：多局趋势，仅展示最近若干局的折线图
  - 展示内容：
    - 本局评分与等级
    - 本局步数与分数
    - 是否达成 2048
    - 最近多局的趋势折线图
  - 操作：
    - 关闭弹窗
    - 清空统计数据（仅清除对局历史，不影响最高分）

- 懒加载与分包：
  - 使用 `React.lazy + Suspense` 懒加载 `GameStatsModal`：
    - 首屏只加载主游戏逻辑
    - 后台预加载统计模块和 ECharts 依赖
  - 使用 Vite `manualChunks` 分包：
    - `echarts` 相关代码单独为 `echarts` chunk
    - 统计 UI 与逻辑为 `stats` chunk

## 控制区与操作逻辑

`GameControls` 组件提供：

- 重开按钮：
  - 点击调用 `onRestart`，重置游戏状态和统计弹窗状态
- 查看趋势按钮：
  - 仅在统计模块加载完成后显示
  - 点击后显示多局趋势模式的统计弹窗
- 四个方向按钮：
  - 左、上、下、右分别调用 `onMove('left' | 'up' | 'down' | 'right')`

## 构建与运行

在项目根目录下：

- 安装依赖：

```bash
pnpm install
```

- 开发环境：

```bash
pnpm dev
```

浏览器访问 `http://localhost:5173/`。

- 生产构建：

```bash
pnpm build
```

输出位于 `dist/` 目录。
