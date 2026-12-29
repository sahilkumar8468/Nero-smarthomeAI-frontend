import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, GitBranch, RotateCcw, Scissors, ShieldAlert } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { smartHomeApi } from '../services/api';

const TreeNodeView: React.FC<{ node: any; level?: number }> = ({ node, level = 0 }) => {
  if (!node || level > 2) return null;
  return (
    <div className="flex flex-col items-center">
      <div
        className={`px-3 py-2 rounded-xl border text-center min-w-[122px] text-[11px] transition-all shadow-xs ${
          node.pruned
            ? 'bg-rose-50 border-rose-300 border-dashed text-rose-700'
            : node.player === 'MAX'
            ? 'bg-blue-50 border-blue-300 text-blue-900'
            : 'bg-sky-50 border-sky-300 text-sky-900'
        }`}
      >
        <p className="font-semibold truncate max-w-[132px]">{node.label}</p>
        <p className="text-[10px] opacity-85 tabular-nums mt-0.5">
          {node.pruned ? '✂ PRUNED' : `${node.player} • Val: ${node.value}`}
        </p>
      </div>

      {node.children && node.children.length > 0 && level < 2 && (
        <div className="flex items-start justify-center gap-3 mt-4 pt-3 border-t border-slate-200">
          {node.children.map((ch: any) => (
            <TreeNodeView key={ch.id} node={ch} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export const StrategyGame: React.FC = () => {
  const [gameState, setGameState] = useState<any>(null);
  const [humanActions, setHumanActions] = useState<any[]>([]);
  const [depth, setDepth] = useState(3);
  const [algorithm, setAlgorithm] = useState<'alpha_beta' | 'minimax'>('alpha_beta');
  const [lastTurn, setLastTurn] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const resetGame = async () => {
    const init = await smartHomeApi.initStrategyGame();
    setGameState(init.state);
    setHumanActions(init.human_actions);
    setLastTurn(null);
  };

  useEffect(() => {
    resetGame();
  }, []);

  const handleMove = async (actionIndex: number) => {
    if (!gameState || gameState.is_terminal || busy) return;
    setBusy(true);
    try {
      const res = await smartHomeApi.playStrategyMove({
        state: gameState,
        action_index: actionIndex,
        depth,
        algorithm,
      });
      setGameState(res.state);
      setLastTurn(res);
    } finally {
      setBusy(false);
    }
  };

  if (!gameState) {
    return <LoadingSkeleton label="Initializing Smart Energy Strategy Challenge..." cards={4} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Gamepad2}
        title="Smart Energy Strategy Challenge"
        subtitle="Educational adversarial search module: You (MAX) optimize home energy efficiency while the AI Grid Stress Agent (MIN) minimizes your score."
        actions={
          <>
            <select
              className="input-dark !w-auto text-xs"
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value as 'alpha_beta' | 'minimax')}
            >
              <option value="alpha_beta">Alpha-Beta Pruning</option>
              <option value="minimax">Standard Minimax</option>
            </select>
            <select
              className="input-dark !w-auto text-xs"
              value={depth}
              onChange={(e) => setDepth(parseInt(e.target.value, 10))}
            >
              {[2, 3, 4, 5].map((d) => (
                <option key={d} value={d}>
                  Search Depth: {d}
                </option>
              ))}
            </select>
            <button onClick={resetGame} className="btn-secondary text-xs">
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </>
        }
      />

      {/* Live Game State */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card-hover p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Energy Efficiency</p>
          <p className="text-2xl font-display font-bold text-emerald-600 mt-1 tabular-nums">{gameState.efficiency_score}/100</p>
        </div>
        <div className="glass-card-hover p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Comfort Index</p>
          <p className="text-2xl font-display font-bold text-blue-600 mt-1 tabular-nums">{gameState.comfort_index}/100</p>
        </div>
        <div className="glass-card-hover p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Grid Stress</p>
          <p className="text-2xl font-display font-bold text-rose-600 mt-1 tabular-nums">{gameState.grid_stress}/100</p>
        </div>
        <div className="glass-card-hover p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Turn & Utility Score</p>
          <p className="text-2xl font-display font-bold text-slate-900 mt-1 tabular-nums">
            {gameState.turn}/{gameState.max_turns} • <span className="text-amber-600">{gameState.heuristic_value}</span>
          </p>
        </div>
      </div>

      {/* Human Player Controls + Comparison Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-3">
          <h2 className="text-base font-display font-semibold text-slate-900">
            {gameState.is_terminal ? 'Challenge Complete!' : 'Choose Your Energy Strategy (MAX Player)'}
          </h2>
          {gameState.is_terminal ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
              Final Utility Score: <strong className="tabular-nums">{gameState.heuristic_value}</strong>. Click Reset to play again or test deeper search depths.
            </div>
          ) : (
            <div className="space-y-2.5">
              {humanActions.map((act) => (
                <motion.button
                  key={act.id}
                  whileTap={{ scale: 0.98 }}
                  disabled={busy}
                  onClick={() => handleMove(act.id)}
                  className="w-full text-left p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-400 transition-all"
                >
                  <p className="text-sm font-semibold text-slate-900">{act.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{act.description}</p>
                </motion.button>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-slate-900 flex items-center gap-2">
            <Scissors className="w-4 h-4 text-blue-600" /> Minimax vs. Alpha-Beta Node Evaluation
          </h2>

          {lastTurn ? (
            <>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="glass-subpanel p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Minimax Nodes</p>
                  <p className="text-xl font-bold text-amber-600 mt-1 tabular-nums">
                    {lastTurn.comparison.minimax_nodes_evaluated}
                  </p>
                </div>
                <div className="glass-subpanel p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Alpha-Beta Nodes</p>
                  <p className="text-xl font-bold text-emerald-600 mt-1 tabular-nums">
                    {lastTurn.comparison.alpha_beta_nodes_evaluated}
                  </p>
                </div>
                <div className="glass-subpanel p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Nodes Saved</p>
                  <p className="text-xl font-bold text-blue-600 mt-1 tabular-nums">
                    {lastTurn.comparison.node_reduction_percent}%
                  </p>
                </div>
              </div>

              {lastTurn.ai_action && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-rose-900">AI Counter-Move: {lastTurn.ai_action.name}</p>
                    <p className="text-rose-800/85 mt-1 leading-relaxed">{lastTurn.explanation}</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="glass-subpanel p-8 text-center text-sm text-slate-500">
              Select a strategy move on the left to watch the AI evaluate the adversarial search tree and prune suboptimal branches.
            </div>
          )}
        </div>
      </div>

      {lastTurn?.game_tree && (
        <div className="glass-card p-6 overflow-x-auto">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-blue-600" /> Search Tree Visualization (Top 3 Plies • Pruned Branches Highlighted)
          </h2>
          <div className="min-w-[700px] py-2 flex justify-center">
            <TreeNodeView node={lastTurn.game_tree} />
          </div>
        </div>
      )}
    </div>
  );
};
