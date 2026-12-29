import React, { useEffect, useState } from 'react';
import { RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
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

const DEFAULT_FORM = {
  room_temperature: 26.5,
  outside_temperature: 32.0,
  humidity: 56.0,
  active_appliances: 6,
  ac_usage_hours: 5.5,
  fan_usage_hours: 7.0,
  room_size_sqm: 28.0,
  historical_consumption_kwh: 15.0,
  hour_of_day: 16,
};

export const EnergyPrediction: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [prediction, setPrediction] = useState<any>(null);
  const [retraining, setRetraining] = useState(false);

  const loadMetrics = async () => {
    const m = await smartHomeApi.getSupervisedMetrics();
    setMetrics(m);
  };

  useEffect(() => {
    loadMetrics();
    smartHomeApi.predictSupervised(DEFAULT_FORM).then(setPrediction);
  }, []);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await smartHomeApi.predictSupervised(form);
    setPrediction(res);
  };

  const handleRetrain = async () => {
    setRetraining(true);
    try {
      const m = await smartHomeApi.retrainSupervised();
      setMetrics(m);
    } finally {
      setRetraining(false);
    }
  };

  if (!metrics) {
    return <LoadingSkeleton label="Loading Supervised ML regression models..." cards={2} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TrendingUp}
        title="Supervised ML — Energy Consumption Prediction"
        subtitle="Comparing Linear Regression and Random Forest Regressor trained on a reproducible synthetic residential dataset (seed=42)."
        actions={
          <button onClick={handleRetrain} disabled={retraining} className="btn-secondary text-xs">
            <RefreshCw className={`w-4 h-4 ${retraining ? 'animate-spin text-blue-600' : ''}`} />
            {retraining ? 'Retraining...' : 'Retrain Models'}
          </button>
        }
      />

      {/* Model Comparison Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { title: 'Linear Regression (StandardScaled)', data: metrics.linear_regression, color: '#2563EB' },
          { title: 'Random Forest Regressor (120 Trees)', data: metrics.random_forest, color: '#059669' },
        ].map((m) => (
          <div key={m.title} className="glass-card-hover p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display font-semibold text-slate-900">{m.title}</h2>
              {metrics.best_model.toLowerCase().includes(m.title.split(' ')[0].toLowerCase()) && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                  Best Performer
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-3 text-center">
              {[
                { label: 'MAE', val: m.data.mae },
                { label: 'MSE', val: m.data.mse },
                { label: 'RMSE', val: m.data.rmse },
                { label: 'R² Score', val: m.data.r2 },
              ].map((stat) => (
                <div key={stat.label} className="glass-subpanel p-3">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{stat.label}</p>
                  <p className="text-base font-bold mt-1 tabular-nums" style={{ color: m.color }}>
                    {stat.val}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Custom Prediction Form + Result */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handlePredict} className="lg:col-span-2 glass-card p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-slate-900">Custom Scenario Energy Forecast</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {[
              { key: 'room_temperature', label: 'Room Temp (°C)', step: 0.5 },
              { key: 'outside_temperature', label: 'Outside Temp (°C)', step: 0.5 },
              { key: 'humidity', label: 'Humidity (%)', step: 1 },
              { key: 'active_appliances', label: 'Active Appliances', step: 1 },
              { key: 'ac_usage_hours', label: 'AC Usage (hrs)', step: 0.5 },
              { key: 'fan_usage_hours', label: 'Fan Usage (hrs)', step: 0.5 },
              { key: 'room_size_sqm', label: 'Room Size (m²)', step: 1 },
              { key: 'historical_consumption_kwh', label: 'Historical (kWh)', step: 0.5 },
              { key: 'hour_of_day', label: 'Hour of Day (0-23)', step: 1 },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">{field.label}</label>
                <input
                  type="number"
                  step={field.step}
                  className="input-dark tabular-nums"
                  value={(form as any)[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: parseFloat(e.target.value) || 0 })}
                />
              </div>
            ))}
          </div>
          <button type="submit" className="btn-primary">
            <Sparkles className="w-4 h-4" /> Run Live Prediction
          </button>
        </form>

        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Predicted Consumption</h2>
            {prediction ? (
              <div className="space-y-3.5">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-xs text-emerald-700 font-medium">Random Forest Forecast</p>
                  <p className="text-3xl font-display font-bold text-emerald-700 mt-1 tabular-nums">
                    {prediction.predictions.random_forest_kwh} kWh
                  </p>
                  <p className="text-xs text-emerald-800/80 mt-1 tabular-nums">
                    Estimated Cost: <strong>${prediction.predictions.estimated_cost_usd}</strong>
                  </p>
                </div>
                <div className="glass-subpanel p-4">
                  <p className="text-xs text-slate-500">Linear Regression Forecast</p>
                  <p className="text-xl font-display font-bold text-blue-600 mt-0.5 tabular-nums">
                    {prediction.predictions.linear_regression_kwh} kWh
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Submit inputs to generate a prediction.</p>
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
            Dataset: <strong className="text-slate-700">{metrics.dataset.name}</strong> (Synthetic •{' '}
            {metrics.train_samples} train / {metrics.test_samples} test • {metrics.dataset.missing_before_cleaning} missing values imputed).
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Actual vs. Predicted (Test Set)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.actual_vs_predicted}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="sample" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} unit=" kWh" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Line type="monotone" dataKey="actual" name="Actual kWh" stroke="#0F172A" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="random_forest" name="Random Forest" stroke="#10B981" strokeWidth={2.2} dot={false} />
                <Line type="monotone" dataKey="linear_regression" name="Linear Reg" stroke="#2563EB" strokeWidth={1.8} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Random Forest Feature Importance</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.feature_importances} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="feature" stroke="#94A3B8" tick={{ fill: '#475569', fontSize: 10 }} width={135} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar dataKey="importance" name="Importance" fill="#2563EB" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
