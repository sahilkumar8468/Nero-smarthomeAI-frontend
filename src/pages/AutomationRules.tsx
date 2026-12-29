import React, { useEffect, useState } from 'react';
import { Play, Plus, Trash2, Workflow } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { smartHomeApi } from '../services/api';
import { AutomationRule } from '../types';

export const AutomationRules: React.FC = () => {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [evalRes, setEvalRes] = useState<any>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    condition_metric: 'temperature',
    condition_operator: '>',
    threshold_value: 27,
    target_room: 'All Rooms',
    action_type: 'cooling_recommendation',
    action_message: '',
  });

  const load = async () => {
    const data = await smartHomeApi.getRules();
    setRules(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.action_message.trim()) return;
    await smartHomeApi.createRule(form);
    setForm({ ...form, name: '', description: '', action_message: '' });
    load();
  };

  const handleToggle = async (r: AutomationRule) => {
    await smartHomeApi.updateRule(r.id, { is_enabled: !r.is_enabled });
    load();
  };

  const handleDelete = async (id: number) => {
    await smartHomeApi.deleteRule(id);
    load();
  };

  const handleEvaluate = async () => {
    const res = await smartHomeApi.evaluateRules();
    setEvalRes(res);
    load();
  };

  if (loading) {
    return <LoadingSkeleton label="Loading automation rules..." cards={2} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Workflow}
        title="Home Automation Rule Engine"
        subtitle="Configure IF-THEN smart home rules evaluated directly against live room sensors and consumption telemetry."
        actions={
          <button onClick={handleEvaluate} className="btn-primary">
            <Play className="w-4 h-4" /> Evaluate All Rules Now
          </button>
        }
      />

      {evalRes && (
        <div className="glass-card p-5 border-emerald-200 bg-emerald-50/40 text-xs space-y-2.5">
          <p className="font-semibold text-emerald-700">
            Rule Engine Evaluation Complete: {evalRes.triggered_count} of {evalRes.evaluated_count} enabled rules triggered.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {evalRes.results.map((r: any) => (
              <div
                key={r.rule_id}
                className={`p-3 rounded-xl border ${
                  r.matched ? 'bg-white border-emerald-300 text-slate-900' : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <span className="font-semibold">{r.name}</span> — {r.matched ? `TRIGGERED (${r.context}: ${r.observed_value})` : 'Not matched'}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Rule Form */}
      <form onSubmit={handleCreate} className="glass-card p-6 space-y-4">
        <h2 className="text-sm font-display font-semibold text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-blue-600" /> Create Automation Rule
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            className="input-dark"
            placeholder="Rule Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <select
            className="input-dark"
            value={form.condition_metric}
            onChange={(e) => setForm({ ...form, condition_metric: e.target.value })}
          >
            <option value="temperature">Temperature (°C)</option>
            <option value="humidity">Humidity (%)</option>
            <option value="consumption">Daily Consumption (kWh)</option>
            <option value="energy_saving">Energy-Saving Mode (1/0)</option>
          </select>
          <select
            className="input-dark"
            value={form.condition_operator}
            onChange={(e) => setForm({ ...form, condition_operator: e.target.value })}
          >
            <option value=">">Greater Than (&gt;)</option>
            <option value="<">Less Than (&lt;)</option>
            <option value=">=">Greater or Equal (&gt;=)</option>
            <option value="==">Equals (==)</option>
          </select>
          <input
            type="number"
            step="0.5"
            className="input-dark tabular-nums"
            placeholder="Threshold"
            value={form.threshold_value}
            onChange={(e) => setForm({ ...form, threshold_value: parseFloat(e.target.value) || 0 })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            className="input-dark sm:col-span-2"
            placeholder="Action / Recommendation Message"
            value={form.action_message}
            onChange={(e) => setForm({ ...form, action_message: e.target.value })}
            required
          />
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" /> Save Rule
          </button>
        </div>
      </form>

      {/* Rules List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rules.map((r) => (
          <div key={r.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-semibold text-slate-900">{r.name}</h3>
                  <p className="text-xs text-blue-600 font-medium mt-0.5 tabular-nums">
                    IF {r.condition_metric} {r.condition_operator} {r.threshold_value}
                    {r.threshold_max ? `–${r.threshold_max}` : ''} ({r.target_room})
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleToggle(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      r.is_enabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {r.is_enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-3 glass-subpanel p-3 leading-relaxed">
                THEN: {r.action_message}
              </p>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2.5 border-t border-slate-100 tabular-nums">
              <span>Triggers: <strong className="text-slate-900">{r.trigger_count}</strong></span>
              <span>Last run: {r.last_triggered_at ? new Date(r.last_triggered_at).toLocaleString() : 'Never'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
