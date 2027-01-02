import React, { useEffect, useState } from 'react';
import { Cpu, Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { CHART_TOOLTIP_STYLE } from '../components/PageTransition';
import { smartHomeApi } from '../services/api';

export const ModelEvaluation: React.FC = () => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    smartHomeApi.getEvaluation().then(setData);
  }, []);

  if (!data) {
    return <LoadingSkeleton label="Aggregating live AI model evaluation metrics..." cards={4} />;
  }

  const handleExportJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smarthome_ai_evaluation_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Cpu}
        title="AI Model Evaluation & Benchmark Suite"
        subtitle="Verified live evaluation metrics produced directly by the trained Supervised ML, K-Means, ANN/MLP, and Fuzzy Logic engines."
        actions={
          <button onClick={handleExportJson} className="btn-secondary text-xs">
            <Download className="w-4 h-4" /> Export Metrics JSON
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">
            Regression Models Comparison (kWh Prediction)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200 uppercase text-[10px] tracking-wider">
                  <th className="py-2.5">Model</th>
                  <th className="py-2.5">MAE</th>
                  <th className="py-2.5">MSE</th>
                  <th className="py-2.5">RMSE</th>
                  <th className="py-2.5">R² Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.regression_comparison.map((row: any) => (
                  <tr key={row.model} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900">
                      {row.model}
                      <span className="block text-[10px] text-slate-500 font-normal">{row.type}</span>
                    </td>
                    <td className="py-3 font-mono text-sky-600 font-semibold">{row.mae}</td>
                    <td className="py-3 font-mono text-slate-600">{row.mse}</td>
                    <td className="py-3 font-mono text-amber-600 font-semibold">{row.rmse}</td>
                    <td className="py-3 font-mono font-bold text-emerald-600">{row.r2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">RMSE & MAE Error Comparison</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.regression_comparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="model" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Bar dataKey="mae" name="MAE (kWh)" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="rmse" name="RMSE (kWh)" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card-hover p-6 space-y-3.5">
          <h2 className="text-base font-display font-semibold text-slate-900">Unsupervised K-Means Evaluation</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Clusters (K)</p>
              <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">{data.clustering.n_clusters}</p>
            </div>
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Silhouette</p>
              <p className="text-xl font-bold text-emerald-600 mt-1 tabular-nums">{data.clustering.silhouette_score}</p>
            </div>
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Inertia</p>
              <p className="text-xl font-bold text-blue-600 mt-1 tabular-nums">{data.clustering.inertia}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Highest silhouette across K=2..6 is at K={data.clustering.optimal_k_by_silhouette}.
          </p>
        </div>

        <div className="glass-card-hover p-6 space-y-3.5">
          <h2 className="text-base font-display font-semibold text-slate-900">ANN / MLP Architecture Evaluation</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Layers</p>
              <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">{data.neural_network.total_layers}</p>
            </div>
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Parameters</p>
              <p className="text-xl font-bold text-blue-600 mt-1 tabular-nums">{data.neural_network.total_parameters}</p>
            </div>
            <div className="glass-subpanel p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Test R²</p>
              <p className="text-xl font-bold text-emerald-600 mt-1 tabular-nums">{data.neural_network.metrics.r2}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">Runtime Engine: {data.neural_network.backend}</p>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="text-base font-display font-semibold text-slate-900 mb-4">
          Fuzzy Logic Controller Verification Matrix ({data.fuzzy_logic.rule_count} Mamdani Rules • {data.fuzzy_logic.defuzzification_method} Defuzzification)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead>
              <tr className="text-slate-500 border-b border-slate-200 uppercase text-[10px] tracking-wider">
                <th className="py-2.5">Scenario</th>
                <th className="py-2.5">Temp / RH</th>
                <th className="py-2.5">Mode</th>
                <th className="py-2.5">Heating</th>
                <th className="py-2.5">Cooling</th>
                <th className="py-2.5">Fan Speed</th>
                <th className="py-2.5">Rules Fired</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.fuzzy_logic.benchmarks.map((b: any) => (
                <tr key={b.scenario} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 font-semibold text-slate-900">{b.scenario}</td>
                  <td className="py-3 text-slate-600">{b.temperature}°C / {b.humidity}%</td>
                  <td className="py-3 text-blue-600 font-semibold">{b.mode}</td>
                  <td className="py-3 text-amber-600 font-semibold">{b.heating_intensity}%</td>
                  <td className="py-3 text-sky-600 font-semibold">{b.cooling_intensity}%</td>
                  <td className="py-3 text-emerald-600 font-semibold">{b.fan_speed}%</td>
                  <td className="py-3 text-slate-600">{b.fired_rules_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
