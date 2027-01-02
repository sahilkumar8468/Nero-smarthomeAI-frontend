import React, { useEffect, useState } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';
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

const DEFAULT_INPUT = {
  room_temperature: 27.5,
  outside_temperature: 34.0,
  humidity: 62.0,
  active_appliances: 8,
  ac_usage_hours: 7.5,
  fan_usage_hours: 9.0,
  room_size_sqm: 32.0,
  historical_consumption_kwh: 19.0,
  hour_of_day: 17,
};

export const ClassificationLab: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [form, setForm] = useState(DEFAULT_INPUT);
  const [pred, setPred] = useState<any>(null);

  useEffect(() => {
    smartHomeApi.getClassificationMetrics().then((res) => {
      setData(res);
      setSelectedModel(res.best_classifier);
    });
    smartHomeApi.predictAnomalyClass(DEFAULT_INPUT).then(setPred);
  }, []);

  const handleClassify = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await smartHomeApi.predictAnomalyClass(form);
    setPred(res);
  };

  if (!data) {
    return <LoadingSkeleton label="Training Decision Tree, Naive Bayes, KNN & SVM classifiers..." cards={4} />;
  }

  const cm: number[][] = data.confusion_matrices[selectedModel] || [[0, 0, 0], [0, 0, 0], [0, 0, 0]];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ShieldCheck}
        title="Energy Anomaly Classification Lab"
        subtitle="Compares Decision Tree, Gaussian Naive Bayes, K-Nearest Neighbors, and RBF SVM to classify household load as Normal, Wasteful, or Overload."
        badge="Classification & Confusion Matrix"
      />

      {/* Benchmarks Table + Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">
            Classifier Evaluation Metrics (%) — Best: <span className="text-emerald-600">{data.best_classifier}</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200 uppercase text-[10px]">
                  <th className="py-2.5">Classifier</th>
                  <th className="py-2.5">Accuracy</th>
                  <th className="py-2.5">Precision</th>
                  <th className="py-2.5">Recall</th>
                  <th className="py-2.5">F1-Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.benchmarks.map((b: any) => (
                  <tr
                    key={b.model}
                    onClick={() => setSelectedModel(b.model)}
                    className={`cursor-pointer transition-colors ${
                      selectedModel === b.model ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 font-semibold text-slate-900">{b.model}</td>
                    <td className="py-3 font-bold text-blue-600">{b.accuracy}%</td>
                    <td className="py-3 text-slate-700">{b.precision}%</td>
                    <td className="py-3 text-slate-700">{b.recall}%</td>
                    <td className="py-3 font-bold text-emerald-600">{b.f1_score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500 mt-3">Click any classifier row to inspect its 3×3 Confusion Matrix.</p>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Accuracy vs. F1-Score Benchmark</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.benchmarks}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="model" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} unit="%" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="f1_score" name="F1-Score %" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Confusion Matrix + Live Classifier */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-semibold text-slate-900">
              3×3 Confusion Matrix ({selectedModel})
            </h2>
            <span className="text-xs text-slate-500">{data.test_samples} test samples</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs tabular-nums border-collapse">
              <thead>
                <tr className="text-slate-500 text-[11px]">
                  <th className="p-2 text-left">Actual \ Predicted</th>
                  {data.classes.map((cls: string) => (
                    <th key={cls} className="p-2 font-semibold">{cls}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cm.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <td className="p-2 text-left font-semibold text-slate-800">{data.classes[rIdx]}</td>
                    {row.map((val, cIdx) => {
                      const isDiag = rIdx === cIdx;
                      return (
                        <td key={cIdx} className="p-1.5">
                          <div
                            className={`py-3 rounded-xl font-bold text-sm border ${
                              isDiag
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                : val > 0
                                ? 'bg-rose-50 border-rose-200 text-rose-700'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            {val}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form onSubmit={handleClassify} className="glass-card p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-slate-900">Live Anomaly Classification</h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { key: 'room_temperature', label: 'Room °C' },
              { key: 'ac_usage_hours', label: 'AC Hours' },
              { key: 'active_appliances', label: 'Appliances' },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-[11px] text-slate-500 mb-1">{f.label}</label>
                <input
                  type="number"
                  step="0.5"
                  className="input-dark tabular-nums"
                  value={(form as any)[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: parseFloat(e.target.value) || 0 })}
                />
              </div>
            ))}
          </div>
          <button type="submit" className="btn-primary text-xs">
            <Sparkles className="w-4 h-4" /> Classify Usage State
          </button>

          {pred && (
            <div className="glass-subpanel p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Predicted Class ({pred.best_model}):</span>
                <span
                  className={`text-sm font-bold px-3 py-1 rounded-full ${
                    pred.predicted_class === 'Normal'
                      ? 'bg-emerald-100 text-emerald-800'
                      : pred.predicted_class === 'Wasteful'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {pred.predicted_class}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1 tabular-nums">
                {Object.entries(pred.probabilities).map(([k, v]: [string, any]) => (
                  <div key={k} className="bg-white rounded-lg p-2 border border-slate-200">
                    <p className="text-[10px] text-slate-500">{k}</p>
                    <p className="font-bold text-slate-900">{v}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
