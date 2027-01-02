import React, { useEffect, useState } from 'react';
import { Dna, Play } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { CHART_TOOLTIP_STYLE } from '../components/PageTransition';
import { smartHomeApi } from '../services/api';

export const GeneticOptimizer: React.FC = () => {
  const [pop, setPop] = useState(40);
  const [gens, setGens] = useState(50);
  const [mut, setMut] = useState(0.15);
  const [maxKw, setMaxKw] = useState(5.0);
  const [data, setData] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const runGa = async () => {
    setBusy(true);
    try {
      const res = await smartHomeApi.runGeneticOptimize({
        population_size: pop,
        generations: gens,
        mutation_rate: mut,
        max_load_kw: maxKw,
      });
      setData(res);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    runGa();
  }, []);

  if (!data) {
    return <LoadingSkeleton label="Evolving optimal appliance schedule via Genetic Algorithm..." cards={4} />;
  }

  const s = data.summary;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Dna}
        title="Genetic Algorithm — Smart Tariff Schedule Optimizer"
        subtitle="Evolves a 24-hour appliance schedule using tournament selection, crossover, mutation, and elitism to minimize Time-of-Use electricity bills."
        badge="Evolutionary AI"
        actions={
          <button onClick={runGa} disabled={busy} className="btn-primary text-xs">
            <Play className="w-4 h-4" /> {busy ? 'Evolving...' : 'Evolve Schedule'}
          </button>
        }
      />

      {/* Controls + KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-slate-900">GA Hyperparameters</h2>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs"><span className="text-slate-600">Population Size</span><strong className="text-blue-600 tabular-nums">{pop}</strong></div>
            <input type="range" min={16} max={100} step={4} value={pop} onChange={(e) => setPop(Number(e.target.value))} className="w-full" />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs"><span className="text-slate-600">Generations</span><strong className="text-blue-600 tabular-nums">{gens}</strong></div>
            <input type="range" min={15} max={120} step={5} value={gens} onChange={(e) => setGens(Number(e.target.value))} className="w-full" />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs"><span className="text-slate-600">Mutation Rate</span><strong className="text-blue-600 tabular-nums">{mut.toFixed(2)}</strong></div>
            <input type="range" min={0.05} max={0.5} step={0.05} value={mut} onChange={(e) => setMut(Number(e.target.value))} className="w-full" />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs"><span className="text-slate-600">Max Peak Load Cap</span><strong className="text-emerald-600 tabular-nums">{maxKw.toFixed(1)} kW</strong></div>
            <input type="range" min={3.0} max={8.0} step={0.5} value={maxKw} onChange={(e) => setMaxKw(Number(e.target.value))} className="w-full" />
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="glass-card-hover p-5">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Baseline Cost</p>
            <p className="text-2xl font-display font-bold text-slate-900 mt-1 tabular-nums">${s.baseline_daily_cost_usd}</p>
            <p className="text-xs text-slate-500 mt-1">Peak: {s.peak_load_before_kw} kW</p>
          </div>
          <div className="glass-card-hover p-5">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Optimized Cost</p>
            <p className="text-2xl font-display font-bold text-blue-600 mt-1 tabular-nums">${s.optimized_daily_cost_usd}</p>
            <p className="text-xs text-slate-500 mt-1">Peak: {s.peak_load_after_kw} kW</p>
          </div>
          <div className="glass-card-hover p-5">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Bill Savings</p>
            <p className="text-2xl font-display font-bold text-emerald-600 mt-1 tabular-nums">{s.savings_percent}%</p>
            <p className="text-xs text-slate-500 mt-1">${s.daily_savings_usd} / day saved</p>
          </div>
          <div className="glass-card-hover p-5">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Monthly Savings</p>
            <p className="text-2xl font-display font-bold text-emerald-600 mt-1 tabular-nums">${s.monthly_savings_usd}</p>
            <p className="text-xs text-slate-500 mt-1">Projected 30-day savings</p>
          </div>

          {/* Fitness Curve */}
          <div className="col-span-2 sm:col-span-4 glass-card p-5">
            <h2 className="text-sm font-display font-semibold text-slate-900 mb-3">GA Fitness Convergence Across Generations</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.convergence_history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="generation" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend />
                  <Line type="monotone" dataKey="best_fitness" name="Best Fitness" stroke="#2563EB" strokeWidth={2.4} dot={false} />
                  <Line type="monotone" dataKey="avg_fitness" name="Avg Fitness" stroke="#10B981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 24h Load Shifting Chart + Schedule Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">24-Hour Load Shifting (Baseline vs. GA Optimized kW)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.hourly_profile}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="hour" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} unit=" kW" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Bar dataKey="baseline_kw" name="Baseline kW" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="optimized_kw" name="GA Optimized kW" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Evolved Appliance Timetable</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200 uppercase text-[10px]">
                  <th className="py-2">Appliance</th>
                  <th className="py-2">Before</th>
                  <th className="py-2">GA Window</th>
                  <th className="py-2">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.schedule.map((row: any) => (
                  <tr key={row.appliance} className="hover:bg-slate-50">
                    <td className="py-2.5 font-semibold text-slate-900">{row.appliance}</td>
                    <td className="py-2.5 text-slate-500">{row.baseline_window}</td>
                    <td className="py-2.5 font-semibold text-blue-600">{row.optimized_window}</td>
                    <td className="py-2.5">
                      <span className="line-through text-slate-400 mr-1.5">${row.baseline_cost_usd}</span>
                      <strong className="text-emerald-600">${row.optimized_cost_usd}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
