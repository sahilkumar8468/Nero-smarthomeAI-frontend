import React, { useEffect, useState } from 'react';
import { Navigation, Play, RotateCcw } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { smartHomeApi } from '../services/api';

const DEFAULT_OBS: number[][] = [
  [1, 3], [2, 3], [3, 3],
  [5, 3], [6, 3],
  [1, 7], [2, 7], [4, 7], [5, 7],
  [3, 5], [3, 6],
];

export const PathfindingLab: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<'astar' | 'bfs' | 'dfs' | 'ucs'>('astar');
  const [start, setStart] = useState<number[]>([0, 0]);
  const [goal, setGoal] = useState<number[]>([1, 10]);
  const [obstacles, setObstacles] = useState<number[][]>(DEFAULT_OBS);
  const [data, setData] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const runSearch = async (s = start, g = goal, obs = obstacles, alg = algorithm) => {
    setBusy(true);
    try {
      const res = await smartHomeApi.runPathfinding({ start: s, goal: g, obstacles: obs, algorithm: alg });
      setData(res);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    runSearch();
  }, []);

  const toggleWall = (r: number, c: number) => {
    if ((r === start[0] && c === start[1]) || (r === goal[0] && c === goal[1])) return;
    const exists = obstacles.some(([or, oc]) => or === r && oc === c);
    const nextObs = exists ? obstacles.filter(([or, oc]) => !(or === r && oc === c)) : [...obstacles, [r, c]];
    setObstacles(nextObs);
    runSearch(start, goal, nextObs, algorithm);
  };

  if (!data) {
    return <LoadingSkeleton label="Running NERO floorplan pathfinding search..." cards={4} />;
  }

  const pathSet = new Set((data.selected.path || []).map((p: number[]) => `${p[0]},${p[1]}`));
  const exploredSet = new Set((data.selected.explored || []).map((p: number[]) => `${p[0]},${p[1]}`));
  const obsSet = new Set(obstacles.map(([r, c]) => `${r},${c}`));
  const waypoints: Record<string, number[]> = data.waypoints || {};

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Navigation}
        title="NERO Floorplan Pathfinding Lab (BFS, DFS, UCS, A*)"
        subtitle="Click any grid cell to place/remove smart-home walls and compare Uninformed (BFS, DFS, UCS) vs. Informed (A* Manhattan) robot navigation."
        badge="Search Algorithms"
        actions={
          <>
            <select
              className="input-dark !w-auto text-xs"
              value={algorithm}
              onChange={(e) => {
                const a = e.target.value as 'astar' | 'bfs' | 'dfs' | 'ucs';
                setAlgorithm(a);
                runSearch(start, goal, obstacles, a);
              }}
            >
              <option value="astar">A* Search (Manhattan)</option>
              <option value="bfs">Breadth-First Search (BFS)</option>
              <option value="ucs">Uniform Cost Search (UCS)</option>
              <option value="dfs">Depth-First Search (DFS)</option>
            </select>
            <button
              onClick={() => {
                setObstacles(DEFAULT_OBS);
                setStart([0, 0]);
                setGoal([1, 10]);
                runSearch([0, 0], [1, 10], DEFAULT_OBS, algorithm);
              }}
              className="btn-secondary text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Map
            </button>
          </>
        }
      />

      {/* Waypoint Quick Selectors */}
      <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-slate-700">Destination Room:</span>
          {Object.entries(waypoints).map(([name, coords]) => {
            const active = coords[0] === goal[0] && coords[1] === goal[1];
            return (
              <button
                key={name}
                onClick={() => {
                  setGoal(coords);
                  runSearch(start, coords, obstacles, algorithm);
                }}
                className={`px-3 py-1.5 rounded-xl border font-medium transition-all ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
        <button onClick={() => runSearch()} disabled={busy} className="btn-primary text-xs">
          <Play className="w-3.5 h-3.5" /> Run {algorithm.toUpperCase()}
        </button>
      </div>

      {/* Interactive 12x8 Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 glass-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-display font-semibold text-slate-900">
              Interactive Smart Home Grid (Click Cells to Toggle Obstacles)
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500" /> Start (NERO)</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-rose-500" /> Goal</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-600" /> Optimal Path</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-sky-100 border border-sky-300" /> Explored</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-slate-800" /> Wall</span>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-1.5 select-none">
            {Array.from({ length: data.grid_rows }).map((_, r) =>
              Array.from({ length: data.grid_cols }).map((__, c) => {
                const key = `${r},${c}`;
                const isStart = r === start[0] && c === start[1];
                const isGoal = r === goal[0] && c === goal[1];
                const isWall = obsSet.has(key);
                const isPath = pathSet.has(key);
                const isExplored = exploredSet.has(key);

                let cls = 'bg-slate-50 border-slate-200 hover:border-blue-400 text-slate-400';
                let label = '';
                if (isStart) {
                  cls = 'bg-emerald-500 border-emerald-600 text-white font-bold shadow-sm';
                  label = 'N';
                } else if (isGoal) {
                  cls = 'bg-rose-500 border-rose-600 text-white font-bold shadow-sm';
                  label = 'G';
                } else if (isWall) {
                  cls = 'bg-slate-800 border-slate-900 text-slate-500';
                } else if (isPath) {
                  cls = 'bg-blue-600 border-blue-700 text-white font-semibold';
                  label = '•';
                } else if (isExplored) {
                  cls = 'bg-sky-100 border-sky-200 text-sky-600';
                }

                return (
                  <button
                    key={key}
                    onClick={() => toggleWall(r, c)}
                    className={`aspect-square rounded-lg border text-xs flex items-center justify-center transition-all ${cls}`}
                    title={`(${r}, ${c}) — click to toggle wall`}
                  >
                    {label}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-slate-900">
            Algorithm Comparison (Same Map)
          </h2>
          <div className="space-y-2.5">
            {data.comparison.map((row: any) => {
              const isSelected = row.algorithm.toLowerCase() === algorithm;
              return (
                <div
                  key={row.algorithm}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isSelected ? 'bg-blue-50 border-blue-300' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-slate-900">{row.algorithm}</span>
                    <span className="text-xs font-semibold text-blue-600 tabular-nums">
                      {row.nodes_expanded} nodes expanded
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600 mt-1.5 tabular-nums">
                    <span>Steps: <strong>{row.path_length}</strong></span>
                    <span>Cost: <strong>{row.path_cost}</strong></span>
                    <span>{row.execution_ms} ms</span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 leading-relaxed glass-subpanel p-3.5">
            Notice how <strong>A* Search</strong> finds the same optimal shortest path as BFS/UCS while expanding significantly fewer nodes thanks to the admissible Manhattan distance heuristic.
          </p>
        </div>
      </div>
    </div>
  );
};
