import React, { useEffect, useState } from 'react';
import { Flame, Fan, Snowflake, Thermometer } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { NeroMascot } from '../components/NeroMascot';
import { PageHeader } from '../components/PageHeader';
import { CHART_TOOLTIP_STYLE } from '../components/PageTransition';
import { smartHomeApi } from '../services/api';

export const FuzzyIntelligence: React.FC = () => {
  const [temperature, setTemperature] = useState(28.0);
  const [humidity, setHumidity] = useState(55.0);
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const runFuzzy = async (t: number, h: number) => {
    setBusy(true);
    try {
      const res = await smartHomeApi.evaluateFuzzy(t, h);
      setResult(res);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    runFuzzy(temperature, humidity);
  }, []);

  if (!result) {
    return <LoadingSkeleton label="Evaluating Mamdani Fuzzy Inference System..." cards={3} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Flame}
        iconColor="text-amber-500"
        title="Fuzzy Logic Climate Intelligence"
        subtitle="Real-time Mamdani Fuzzy Inference System (scikit-fuzzy) with triangular/trapezoidal membership functions, fuzzy set operations, and centroid defuzzification."
        badge="Live Python scikit-fuzzy"
      />

      {/* Input Controls + Defuzzified Outputs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-base font-display font-semibold text-slate-900">Crisp Environmental Inputs</h2>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Room Temperature (0°C – 40°C)</span>
              <span className="text-lg font-bold text-blue-600 tabular-nums">{temperature.toFixed(1)}°C</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={0.5}
              value={temperature}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setTemperature(val);
                runFuzzy(val, humidity);
              }}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0°C (Cold)</span>
              <span>20°C</span>
              <span>40°C (Hot)</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Relative Humidity (10% – 100%)</span>
              <span className="text-lg font-bold text-sky-600 tabular-nums">{humidity.toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={1}
              value={humidity}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setHumidity(val);
                runFuzzy(temperature, val);
              }}
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {[
              { label: 'Cold (10°C)', t: 10, h: 40 },
              { label: 'Comfort (22°C)', t: 22, h: 50 },
              { label: 'Warm (28°C)', t: 28, h: 60 },
              { label: 'Hot (36°C)', t: 36, h: 78 },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  setTemperature(p.t);
                  setHumidity(p.h);
                  runFuzzy(p.t, p.h);
                }}
                className="btn-secondary !py-1.5 !px-2.5 text-xs"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Defuzzified Output Gauges */}
        <div className="lg:col-span-2 glass-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900">Centroid Defuzzified Control Outputs</h2>
              <p className="text-xs text-slate-500">
                Active Decision Mode: <strong className="text-blue-600">{result.mode}</strong> {busy ? '• Updating...' : ''}
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
              Method: Centroid
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-2">
            {[
              { label: 'Heating Intensity', val: result.defuzzified_outputs.heating_intensity, icon: Flame, color: '#D97706', bar: '#F59E0B' },
              { label: 'Cooling Intensity', val: result.defuzzified_outputs.cooling_intensity, icon: Snowflake, color: '#2563EB', bar: '#3B82F6' },
              { label: 'Fan Speed', val: result.defuzzified_outputs.fan_speed, icon: Fan, color: '#059669', bar: '#10B981' },
            ].map((o) => {
              const Icon = o.icon;
              return (
                <div key={o.label} className="glass-subpanel p-4">
                  <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                    <span>{o.label}</span>
                    <Icon className="w-4 h-4" style={{ color: o.color }} />
                  </div>
                  <p className="text-2xl font-display font-bold tabular-nums" style={{ color: o.color }}>
                    {o.val}%
                  </p>
                  <div className="w-full h-2 rounded-full bg-slate-200 mt-3 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${o.val}%`, backgroundColor: o.bar }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 flex items-start gap-3.5">
            <NeroMascot size="sm" state="speaking" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-slate-900">Recommended Action: {result.recommended_action}</p>
              <p className="text-slate-600 leading-relaxed">{result.explanation}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Membership Function Chart + Degrees & Fuzzy Set Ops */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-blue-600" /> Temperature Membership Functions (0–40°C)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={result.membership_curves}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="temperature" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} unit="°C" axisLine={false} tickLine={false} />
                <YAxis domain={[0, 1]} stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <ReferenceLine
                  x={Math.round(temperature)}
                  stroke="#0F172A"
                  strokeDasharray="4 4"
                  label={{ value: `${temperature}°C`, fill: '#0F172A', fontSize: 11 }}
                />
                <Line type="monotone" dataKey="cold" name="Cold (Trap)" stroke="#2563EB" strokeWidth={2.4} dot={false} />
                <Line type="monotone" dataKey="comfortable" name="Comfortable (Tri)" stroke="#10B981" strokeWidth={2.4} dot={false} />
                <Line type="monotone" dataKey="warm" name="Warm (Tri)" stroke="#F59E0B" strokeWidth={2.4} dot={false} />
                <Line type="monotone" dataKey="hot" name="Hot (Trap)" stroke="#EF4444" strokeWidth={2.4} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 space-y-5">
          <div>
            <h3 className="text-sm font-display font-semibold text-slate-900 mb-2.5">Fuzzification Degrees (μ)</h3>
            <div className="space-y-2">
              {Object.entries(result.temperature_memberships).map(([k, v]: [string, any]) => (
                <div key={k} className="glass-subpanel flex items-center justify-between text-xs px-3 py-2">
                  <span className="capitalize text-slate-600">{k}</span>
                  <span className="font-mono font-bold text-blue-600 tabular-nums">μ = {Number(v).toFixed(3)}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-display font-semibold text-slate-900 mb-2.5">Fuzzy Set Operations</h3>
            <div className="space-y-2 text-xs">
              <div className="glass-subpanel px-3 py-2.5 flex justify-between">
                <span className="text-slate-600">Union (Warm ∪ Hot)</span>
                <span className="font-mono font-bold text-amber-600">{result.fuzzy_operations.union_warm_or_hot}</span>
              </div>
              <div className="glass-subpanel px-3 py-2.5 flex justify-between">
                <span className="text-slate-600">Intersection (Warm ∩ High RH)</span>
                <span className="font-mono font-bold text-rose-600">{result.fuzzy_operations.intersection_warm_and_high_humidity}</span>
              </div>
              <div className="glass-subpanel px-3 py-2.5 flex justify-between">
                <span className="text-slate-600">Complement (¬Comfortable)</span>
                <span className="font-mono font-bold text-emerald-600">{result.fuzzy_operations.complement_not_comfortable}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fired Rules Table */}
      <div className="glass-card p-6">
        <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Fuzzy Rule Evaluation Matrix</h2>
        <div className="space-y-2.5">
          {result.fired_rules.map((r: any) => (
            <div
              key={r.id}
              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                r.fired
                  ? 'bg-blue-50/60 border-blue-200'
                  : 'bg-slate-50 border-slate-200/60 opacity-60'
              }`}
            >
              <div className="text-xs">
                <span className="font-bold text-blue-600 mr-2">{r.id}</span>
                <span className="text-slate-800">{r.rule}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-28 h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-blue-600" style={{ width: `${Math.round(r.strength * 100)}%` }} />
                </div>
                <span className="font-mono text-xs text-slate-800 font-semibold w-14 text-right tabular-nums">
                  α={r.strength.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
