import React, { useEffect, useState } from 'react';
import { CheckCircle2, Play, Scale, XCircle } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { smartHomeApi } from '../services/api';

export const CspLoadBalancer: React.FC = () => {
  const [maxKw, setMaxKw] = useState(3.8);
  const [avoidOverlap, setAvoidOverlap] = useState(true);
  const [data, setData] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const solve = async (kw = maxKw, overlap = avoidOverlap) => {
    setBusy(true);
    try {
      const res = await smartHomeApi.solveCspBalancer({
        max_circuit_kw: kw,
        avoid_ac_oven_overlap: overlap,
      });
      setData(res);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    solve();
  }, []);

  if (!data) {
    return <LoadingSkeleton label="Running Backtracking CSP Circuit Load Balancer..." cards={3} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Scale}
        title="CSP Backtracking — Circuit Load Balancer"
        subtitle="Constraint Satisfaction Problem solver assigning heavy appliances to evening time slots without exceeding the circuit breaker limit or violating mutual-exclusion rules."
        badge="Constraint Satisfaction (CSP)"
        actions={
          <button onClick={() => solve()} disabled={busy} className="btn-primary text-xs">
            <Play className="w-4 h-4" /> Solve CSP
          </button>
        }
      />

      {/* Controls + Solver Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-base font-display font-semibold text-slate-900">Hard Constraints</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Circuit Breaker Cap (kW)</span>
              <strong className="text-blue-600 tabular-nums">{maxKw.toFixed(1)} kW</strong>
            </div>
            <input
              type="range"
              min={2.0}
              max={6.0}
              step={0.2}
              value={maxKw}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setMaxKw(v);
                solve(v, avoidOverlap);
              }}
              className="w-full"
            />
          </div>

          <div
            onClick={() => {
              const next = !avoidOverlap;
              setAvoidOverlap(next);
              solve(maxKw, next);
            }}
            className="glass-subpanel p-3.5 flex items-center justify-between cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-slate-900">Mutual Exclusion</p>
              <p className="text-[11px] text-slate-500">Prevent AC + Electric Oven in same slot</p>
            </div>
            <button
              type="button"
              className={`relative w-11 h-6 rounded-full transition-colors ${avoidOverlap ? 'bg-blue-600' : 'bg-slate-300'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${avoidOverlap ? 'translate-x-5' : ''}`} />
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 glass-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            {data.solved ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-600" />
            )}
            <h2 className="text-base font-display font-semibold text-slate-900">
              {data.solved ? 'Feasible Conflict-Free Assignment Found' : 'Unsatisfiable Under Current Constraints'}
            </h2>
          </div>
          <p className="text-xs text-slate-600">{data.message}</p>

          <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Search Steps</p>
              <p className="text-xl font-bold text-blue-600 mt-1">{data.stats.nodes_explored}</p>
            </div>
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Backtracks</p>
              <p className="text-xl font-bold text-amber-600 mt-1">{data.stats.backtracks}</p>
            </div>
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Peak Slot Load</p>
              <p className="text-xl font-bold text-emerald-600 mt-1">{data.stats.peak_slot_kw} kW</p>
            </div>
          </div>
        </div>
      </div>

      {/* Slot Utilization Bars */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-base font-display font-semibold text-slate-900">Evening Slot Load Distribution</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.slot_summary.map((s: any) => (
            <div key={s.slot} className="glass-subpanel p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="font-bold text-slate-900">{s.slot}</span>
                <span className="font-semibold text-blue-600">
                  {s.load_kw} / {s.limit_kw} kW ({s.utilization_pct}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${s.utilization_pct > 85 ? 'bg-amber-500' : 'bg-blue-600'}`}
                  style={{ width: `${Math.min(100, s.utilization_pct)}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {s.appliances.length === 0 ? (
                  <span className="text-[11px] text-slate-400">Idle slot</span>
                ) : (
                  s.appliances.map((a: string) => (
                    <span key={a} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      {a}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
