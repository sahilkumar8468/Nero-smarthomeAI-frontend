import React, { useEffect, useState } from 'react';
import { Play, Target } from 'lucide-react';
import {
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

export const QLearningLab: React.FC = () => {
  const [episodes, setEpisodes] = useState(400);
  const [alpha, setAlpha] = useState(0.15);
  const [gamma, setGamma] = useState(0.92);
  const [epsilon, setEpsilon] = useState(0.2);
  const [data, setData] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const loadStatus = async () => {
    const res = await smartHomeApi.getQLearningStatus();
    setData(res);
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleTrain = async () => {
    setBusy(true);
    try {
      const res = await smartHomeApi.trainQLearning({ episodes, alpha, gamma, epsilon });
      setData(res);
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return <LoadingSkeleton label="Training Q-Learning Eco-Thermostat Agent..." cards={4} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Target}
        title="Reinforcement Learning — Q-Learning Eco-Thermostat"
        subtitle="Tabular Q-Learning agent learning an optimal temperature-control policy across 20 (Temperature × Tariff) states balancing comfort vs. peak electricity cost."
        badge="Reinforcement Learning"
        actions={
          <button onClick={handleTrain} disabled={busy} className="btn-primary text-xs">
            <Play className="w-4 h-4" /> {busy ? 'Training Agent...' : 'Train Q-Learning Agent'}
          </button>
        }
      />

      {/* Parameters + Reward Learning Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-slate-900">RL Hyperparameters</h2>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs"><span className="text-slate-600">Episodes</span><strong className="text-blue-600 tabular-nums">{episodes}</strong></div>
            <input type="range" min={100} max={1200} step={50} value={episodes} onChange={(e) => setEpisodes(Number(e.target.value))} className="w-full" />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs"><span className="text-slate-600">Learning Rate (α)</span><strong className="text-blue-600 tabular-nums">{alpha.toFixed(2)}</strong></div>
            <input type="range" min={0.05} max={0.5} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full" />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs"><span className="text-slate-600">Discount Factor (γ)</span><strong className="text-blue-600 tabular-nums">{gamma.toFixed(2)}</strong></div>
            <input type="range" min={0.7} max={0.98} step={0.02} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} className="w-full" />
          </div>
          <div className="glass-subpanel p-3.5 text-xs space-y-1 tabular-nums">
            <p className="text-slate-600">Initial Avg Reward: <strong className="text-slate-900">{data.summary.initial_avg_reward}</strong></p>
            <p className="text-slate-600">Final Avg Reward: <strong className="text-emerald-600">{data.summary.final_avg_reward}</strong></p>
            <p className="text-slate-600">Net Improvement: <strong className="text-blue-600">+{data.summary.improvement}</strong></p>
          </div>
        </div>

        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Episode Reward Learning Curve</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.reward_curve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="episode" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Line type="monotone" dataKey="avg_reward" name="Avg Episode Reward" stroke="#10B981" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Policy Table + 12h Rollout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Learned Optimal Q-Table Policy</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200 uppercase text-[10px]">
                  <th className="py-2">Temp</th>
                  <th className="py-2">Off-Peak Policy</th>
                  <th className="py-2">Peak Tariff Policy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.policy_table.map((row: any) => (
                  <tr key={row.temperature_c} className="hover:bg-slate-50">
                    <td className="py-2.5 font-bold text-slate-900">{row.temperature_c}°C</td>
                    <td className="py-2.5 text-blue-700 font-medium">{row.off_peak_action} <span className="text-slate-400">(Q={row.off_peak_q})</span></td>
                    <td className="py-2.5 text-amber-700 font-medium">{row.peak_action} <span className="text-slate-400">(Q={row.peak_q})</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">12-Hour Greedy Policy Rollout (Starting 30°C)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.rollout}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="hour" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[18, 32]} stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} unit="°C" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Line type="monotone" dataKey="temperature" name="Simulated Room Temp (°C)" stroke="#2563EB" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
