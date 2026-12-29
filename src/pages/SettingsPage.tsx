import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save, Settings as SettingsIcon } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { smartHomeApi } from '../services/api';
import { SystemSettings } from '../types';

export const SettingsPage: React.FC = () => {
  const [cfg, setCfg] = useState<SystemSettings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    smartHomeApi.getSettings().then(setCfg);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfg) return;
    const updated = await smartHomeApi.updateSettings({
      electricity_rate_per_kwh: cfg.electricity_rate_per_kwh,
      consumption_alert_threshold_kwh: cfg.consumption_alert_threshold_kwh,
      temp_alert_threshold_c: cfg.temp_alert_threshold_c,
      outdoor_temperature: cfg.outdoor_temperature,
      outdoor_humidity: cfg.outdoor_humidity,
      energy_saving_mode: cfg.energy_saving_mode,
      auto_temp_control: cfg.auto_temp_control,
      simulation_active: cfg.simulation_active,
    });
    setCfg(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (!cfg) {
    return <LoadingSkeleton label="Loading system configuration..." cards={2} />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        icon={SettingsIcon}
        title="Platform Settings & Simulation Parameters"
        subtitle="Configure electricity tariff rates, alert thresholds, and simulated environmental parameters persisted in SQLite."
      />

      <form onSubmit={handleSave} className="glass-card p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Electricity Tariff ($ / kWh)</label>
            <input
              type="number"
              step="0.01"
              className="input-dark tabular-nums"
              value={cfg.electricity_rate_per_kwh}
              onChange={(e) => setCfg({ ...cfg, electricity_rate_per_kwh: parseFloat(e.target.value) || 0.16 })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Daily Consumption Alert Limit (kWh)</label>
            <input
              type="number"
              step="0.5"
              className="input-dark tabular-nums"
              value={cfg.consumption_alert_threshold_kwh}
              onChange={(e) => setCfg({ ...cfg, consumption_alert_threshold_kwh: parseFloat(e.target.value) || 18 })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">High Temperature Alert (°C)</label>
            <input
              type="number"
              step="0.5"
              className="input-dark tabular-nums"
              value={cfg.temp_alert_threshold_c}
              onChange={(e) => setCfg({ ...cfg, temp_alert_threshold_c: parseFloat(e.target.value) || 27 })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Simulated Outdoor Temp (°C)</label>
            <input
              type="number"
              step="0.5"
              className="input-dark tabular-nums"
              value={cfg.outdoor_temperature}
              onChange={(e) => setCfg({ ...cfg, outdoor_temperature: parseFloat(e.target.value) || 30 })}
            />
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-100">
          {[
            { key: 'energy_saving_mode', label: 'Enable Energy-Saving Mode', sub: 'Optimizes simulated AC setpoints and dims non-essential lighting' },
            { key: 'auto_temp_control', label: 'Enable Automatic Fuzzy Temperature Control', sub: 'Uses scikit-fuzzy Mamdani inference for climate recommendations' },
            { key: 'simulation_active', label: 'Keep Smart Home Simulation Active', sub: 'Maintains active telemetry state across all rooms' },
          ].map((item) => {
            const on = Boolean((cfg as any)[item.key]);
            return (
              <div
                key={item.key}
                onClick={() => setCfg({ ...cfg, [item.key]: !on })}
                className="glass-subpanel p-4 flex items-center justify-between gap-4 cursor-pointer hover:border-blue-300"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.sub}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  className={`relative w-12 h-6 rounded-full transition-colors shrink-0 ${
                    on ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      on ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button type="submit" className="btn-primary">
            <Save className="w-4 h-4" /> Save Configuration
          </button>
          {saved && (
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Settings persisted to SQLite!
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
