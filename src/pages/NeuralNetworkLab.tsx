import React, { useEffect, useState } from 'react';
import { Brain, Layers, Play, Sparkles } from 'lucide-react';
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

export const NeuralNetworkLab: React.FC = () => {
  const [status, setStatus] = useState<any>(null);
  const [epochs, setEpochs] = useState(60);
  const [lr, setLr] = useState(0.005);
  const [training, setTraining] = useState(false);
  const [predInput, setPredInput] = useState({
    room_temperature: 26.5,
    outside_temperature: 32.0,
    humidity: 58.0,
    active_appliances: 6,
    ac_usage_hours: 5.5,
    fan_usage_hours: 7.0,
    room_size_sqm: 28.0,
    historical_consumption_kwh: 15.0,
    hour_of_day: 16,
  });
  const [samplePred, setSamplePred] = useState<any>(null);

  const runLivePredict = async (inputs = predInput) => {
    const res = await smartHomeApi.predictAnn(inputs);
    setSamplePred(res);
  };

  useEffect(() => {
    smartHomeApi.getAnnStatus().then(setStatus);
    runLivePredict(predInput);
  }, []);

  const handleTrain = async () => {
    setTraining(true);
    try {
      const res = await smartHomeApi.trainAnn(epochs, lr);
      setStatus(res);
      await runLivePredict(predInput);
    } finally {
      setTraining(false);
    }
  };

  if (!status) {
    return <LoadingSkeleton label="Loading Neural Network Lab weights & history..." cards={4} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Brain}
        title="Artificial Neural Network (ANN / MLP) Laboratory"
        subtitle="Multi-Layer Perceptron regression model with persistent weights, interactive epoch training, and validation loss curves."
        badge={status.backend}
      />

      {/* Network Architecture + Training Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" /> Network Topology ({status.total_layers} Layers •{' '}
            <span className="text-blue-600 tabular-nums">{status.total_parameters.toLocaleString()}</span> Trainable Params)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {status.architecture.map((layer: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 flex flex-col justify-between text-center transition-colors"
              >
                <p className="text-[11px] font-semibold text-blue-600 leading-tight">{layer.layer}</p>
                <p className="text-2xl font-display font-bold text-slate-900 my-2.5 tabular-nums">{layer.neurons}</p>
                <p className="text-[10px] text-slate-500">{layer.activation}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            {[
              { label: 'Test MAE', val: status.metrics.mae, color: '#0284C7' },
              { label: 'Test MSE', val: status.metrics.mse, color: '#2563EB' },
              { label: 'Test RMSE', val: status.metrics.rmse, color: '#D97706' },
              { label: 'Test R² Score', val: status.metrics.r2, color: '#059669' },
            ].map((s) => (
              <div key={s.label} className="glass-subpanel p-3.5 text-center">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{s.label}</p>
                <p className="text-lg font-bold mt-1 tabular-nums" style={{ color: s.color }}>{s.val}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Training Control Panel */}
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-base font-display font-semibold text-slate-900">Train Neural Network</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Training Epochs</span>
              <span className="font-bold text-blue-600 tabular-nums">{epochs}</span>
            </div>
            <input
              type="range"
              min={15}
              max={150}
              step={5}
              value={epochs}
              onChange={(e) => setEpochs(parseInt(e.target.value, 10))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 mb-1.5 font-medium">Adam Learning Rate</label>
            <select
              className="input-dark"
              value={lr}
              onChange={(e) => setLr(parseFloat(e.target.value))}
            >
              <option value={0.001}>0.001 (Conservative)</option>
              <option value={0.005}>0.005 (Balanced Default)</option>
              <option value={0.01}>0.010 (Fast Convergence)</option>
            </select>
          </div>

          <button onClick={handleTrain} disabled={training} className="btn-primary w-full">
            <Play className="w-4 h-4" />
            {training ? 'Training ANN...' : 'Trigger Model Training'}
          </button>

          {samplePred && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-emerald-800 font-semibold">Live ANN Inference</p>
                <button
                  type="button"
                  onClick={() => runLivePredict(predInput)}
                  className="text-[11px] text-blue-600 hover:underline font-semibold"
                >
                  Recalculate
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[10px] text-slate-600">
                  Room °C
                  <input
                    type="number"
                    step="0.5"
                    className="input-dark !py-1 !px-2 text-xs mt-0.5 tabular-nums"
                    value={predInput.room_temperature}
                    onChange={(e) => {
                      const next = { ...predInput, room_temperature: parseFloat(e.target.value) || 24 };
                      setPredInput(next);
                      runLivePredict(next);
                    }}
                  />
                </label>
                <label className="text-[10px] text-slate-600">
                  AC Hours
                  <input
                    type="number"
                    step="0.5"
                    className="input-dark !py-1 !px-2 text-xs mt-0.5 tabular-nums"
                    value={predInput.ac_usage_hours}
                    onChange={(e) => {
                      const next = { ...predInput, ac_usage_hours: parseFloat(e.target.value) || 0 };
                      setPredInput(next);
                      runLivePredict(next);
                    }}
                  />
                </label>
              </div>
              <p className="text-lg font-bold text-emerald-700 tabular-nums">
                {samplePred.predicted_consumption_kwh} kWh (${samplePred.estimated_cost_usd})
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Training vs Validation Loss + Actual vs Predicted */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Training Loss vs. Validation Loss (MSE)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={status.training_history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="epoch" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Line type="monotone" dataKey="train_loss" name="Train MSE" stroke="#2563EB" strokeWidth={2.4} dot={false} />
                <Line type="monotone" dataKey="val_loss" name="Validation MSE" stroke="#F59E0B" strokeWidth={2.4} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">ANN Actual vs. Predicted (Test Set)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={status.actual_vs_predicted}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="sample" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} unit=" kWh" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Line type="monotone" dataKey="actual" name="Actual kWh" stroke="#0F172A" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ann_predicted" name="ANN Predicted" stroke="#0EA5E9" strokeWidth={2.4} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <p className="text-xs font-semibold text-blue-600 flex items-center gap-1.5 mb-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Traditional Supervised ML vs. Artificial Neural Network
        </p>
        <p className="text-xs text-slate-600 leading-relaxed">{status.comparison_explanation}</p>
      </div>
    </div>
  );
};
