import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CloudSun,
  DollarSign,
  Download,
  Droplets,
  Leaf,
  Lightbulb,
  Pause,
  Play,
  Plug,
  Power,
  Radio,
  RefreshCw,
  Sparkles,
  Thermometer,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { NeroMascot } from '../components/NeroMascot';
import { CHART_TOOLTIP_STYLE } from '../components/PageTransition';
import { StatCard } from '../components/StatCard';
import { smartHomeApi } from '../services/api';
import { DashboardSummary } from '../types';

type PeriodKey = 'hourly' | 'daily' | 'weekly' | 'monthly';

export const OverviewDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [period, setPeriod] = useState<PeriodKey>('hourly');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [liveSim, setLiveSim] = useState(false);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadDashboard = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await smartHomeApi.getDashboard();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!liveSim) return;
    const id = setInterval(async () => {
      try {
        const updated = await smartHomeApi.simulateTick();
        setData(updated);
      } catch {
        // ignore transient errors during live tick
      }
    }, 4000);
    return () => clearInterval(id);
  }, [liveSim]);

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ['Room', 'Temperature_C', 'Humidity_Pct', 'Lighting', 'Active_Devices', 'Power_Watts'],
      ...data.rooms.map((r) => [r.name, r.temperature, r.humidity, r.lighting_status, r.active_devices_count, r.current_power_watts]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smarthome_telemetry_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleQuickControl = async (action: string) => {
    setActionBusy(action);
    try {
      const res = await smartHomeApi.quickControl(action);
      setData(res.dashboard);
      setToast(res.message);
      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      console.error(err);
    } finally {
      setActionBusy(null);
    }
  };

  if (loading || !data) {
    return <LoadingSkeleton label="NERO is synchronizing live smart home telemetry..." cards={4} />;
  }

  const chartData = data.energy_series[period] || [];

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-sm"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* A. Clean Minimal Welcome Banner */}
      <section className="glass-card p-6 sm:p-7 relative overflow-hidden">
        <div className="absolute -right-16 -top-20 w-64 h-64 rounded-full bg-blue-50 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <NeroMascot size="lg" state={data.nero.state} />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="badge-sim">Live Simulated Telemetry</span>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {data.home_status}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight">
                Welcome to SmartHome <span className="text-blue-600">AI</span>
              </h1>
              <p className="text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">{data.nero.greeting}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/70">
                <CloudSun className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Outdoor Weather</p>
                <p className="text-sm font-bold text-slate-900 tabular-nums">
                  {data.weather.outdoor_temperature}°C • {data.weather.outdoor_humidity}% RH
                </p>
                <p className="text-[11px] text-blue-600 font-medium">{data.weather.condition}</p>
              </div>
            </div>
            <button
              onClick={() => setLiveSim((v) => !v)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                liveSim
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
              title="Toggle 4-second live telemetry simulation"
            >
              {liveSim ? <Pause className="w-3.5 h-3.5" /> : <Radio className="w-3.5 h-3.5 text-emerald-600" />}
              {liveSim ? 'Live Sim ON' : 'Live Sim'}
            </button>
            <button onClick={handleExportCsv} className="btn-secondary !py-2.5 !px-3.5 text-xs" title="Download CSV telemetry report">
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
            <button onClick={() => loadDashboard(true)} className="btn-secondary !py-2.5 !px-3.5 text-xs" title="Refresh telemetry">
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* B. Statistics Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Consumption"
          value={`${data.stats.total_consumption_kwh} kWh`}
          subtitle={`Live Draw: ${data.stats.current_power_kw} kW`}
          icon={Zap}
          accent="blue"
        />
        <StatCard
          title="Est. Monthly Bill"
          value={`$${data.stats.estimated_monthly_bill_usd}`}
          subtitle={`~$${data.stats.estimated_daily_cost_usd} / day`}
          icon={DollarSign}
          accent="cyan"
        />
        <StatCard
          title="Active Appliances"
          value={`${data.stats.active_appliances} / ${data.stats.total_appliances}`}
          subtitle="Simulated smart devices"
          icon={Plug}
          accent="amber"
        />
        <StatCard
          title="Avg Home Temp"
          value={`${data.stats.avg_home_temperature}°C`}
          subtitle={`Avg Humidity: ${data.stats.avg_home_humidity}%`}
          icon={Thermometer}
          accent="rose"
        />
        <StatCard
          title="Energy Savings"
          value={`${data.stats.energy_saving_percentage}%`}
          subtitle="vs. 21.5 kWh baseline"
          icon={Leaf}
          accent="green"
        />
      </section>

      {/* C & E. Energy Consumption Graph + NERO Insight & Quick Controls */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 glass-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-display font-semibold text-slate-900">Energy Consumption Profile</h2>
              <p className="text-xs text-slate-500">Persisted home telemetry across hourly, daily, weekly, and monthly windows</p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80">
              {(['hourly', 'daily', 'weekly', 'monthly'] as PeriodKey[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                    period === p
                      ? 'bg-white text-blue-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} unit=" kWh" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="consumption_kwh"
                  name="Consumption (kWh)"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  activeDot={{ r: 6, fill: '#2563EB', stroke: '#FFFFFF', strokeWidth: 2 }}
                  fill="url(#energyGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* NERO Insight + Quick Controls */}
        <div className="space-y-6">
          <div className="glass-card p-5 border-blue-200/80 bg-gradient-to-br from-white to-blue-50/40">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-3">
                <NeroMascot size="sm" state={data.nero.state} />
                <div>
                  <h3 className="text-sm font-display font-semibold text-slate-900">NERO AI Insight</h3>
                  <p className="text-[11px] text-blue-600 font-medium">Live rules & Fuzzy Intelligence</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/nero')}
                className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 transition-colors"
              >
                Ask NERO <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[13px] text-slate-700 leading-relaxed bg-white p-3.5 rounded-xl border border-slate-200/80">
              “{data.nero.insight}”
            </p>
          </div>

          <div className="glass-card p-5">
            <h3 className="text-sm font-display font-semibold text-slate-900 mb-3.5">Quick Home Controls</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  action: data.controls.all_lights_on ? 'all_lights_off' : 'all_lights_on',
                  active: data.controls.all_lights_on,
                  icon: Lightbulb,
                  title: data.controls.all_lights_on ? 'Lights ON' : 'Lights OFF',
                  sub: 'All simulated lights',
                  activeCls: 'bg-amber-50 border-amber-300 text-amber-900',
                  iconCls: 'text-amber-500',
                },
                {
                  action: 'toggle_energy_saving',
                  active: data.controls.energy_saving_mode,
                  icon: Leaf,
                  title: 'Energy-Saving',
                  sub: data.controls.energy_saving_mode ? 'Eco Active' : 'Standard',
                  activeCls: 'bg-emerald-50 border-emerald-300 text-emerald-900',
                  iconCls: 'text-emerald-600',
                },
                {
                  action: 'toggle_auto_temp',
                  active: data.controls.auto_temp_control,
                  icon: Thermometer,
                  title: 'Auto Fuzzy',
                  sub: data.controls.auto_temp_control ? 'Active' : 'Manual',
                  activeCls: 'bg-blue-50 border-blue-300 text-blue-900',
                  iconCls: 'text-blue-600',
                },
                {
                  action: 'toggle_simulation',
                  active: data.controls.simulation_active,
                  icon: data.controls.simulation_active ? Power : Play,
                  title: 'Simulation',
                  sub: data.controls.simulation_active ? 'Running' : 'Paused',
                  activeCls: 'bg-sky-50 border-sky-300 text-sky-900',
                  iconCls: 'text-sky-600',
                },
              ].map((ctrl) => {
                const Icon = ctrl.icon;
                return (
                  <motion.button
                    key={ctrl.title}
                    whileTap={{ scale: 0.96 }}
                    disabled={actionBusy !== null}
                    onClick={() => handleQuickControl(ctrl.action)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      ctrl.active
                        ? ctrl.activeCls
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className={`w-4 h-4 ${ctrl.iconCls}`} />
                      <span
                        className={`w-2 h-2 rounded-full ${
                          ctrl.active ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      />
                    </div>
                    <p className="text-xs font-semibold text-slate-900">{ctrl.title}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{ctrl.sub}</p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* D. Room Status Grid */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900">Room Environment Status</h2>
            <p className="text-xs text-slate-500">Click any room to open interactive climate & appliance controls</p>
          </div>
          <button onClick={() => navigate('/rooms-devices')} className="btn-secondary text-xs">
            Manage Rooms & Devices <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {data.rooms.map((room) => {
            const loadPct = Math.min(100, Math.round((room.current_power_watts / 2000) * 100));
            return (
              <div
                key={room.id}
                onClick={() => navigate('/smart-home')}
                className="glass-card-hover p-5 cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-3.5">
                  <div>
                    <h3 className="font-display font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {room.name}
                    </h3>
                    <p className="text-[11px] text-slate-400">{room.area_sqm} m²</p>
                  </div>
                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                      room.lighting_status === 'ON'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    Lights {room.lighting_status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 my-3">
                  <div className="glass-subpanel p-3">
                    <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                      <Thermometer className="w-3.5 h-3.5 text-rose-500" />
                      Temp
                    </div>
                    <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">{room.temperature}°C</p>
                  </div>
                  <div className="glass-subpanel p-3">
                    <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                      <Droplets className="w-3.5 h-3.5 text-sky-500" />
                      Humidity
                    </div>
                    <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">{room.humidity}%</p>
                  </div>
                </div>

                <div className="space-y-2 pt-2.5 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Active: <strong className="text-slate-900">{room.active_devices_count}/{room.total_devices_count}</strong>
                    </span>
                    <span className="tabular-nums font-semibold text-blue-600">{room.current_power_watts} W</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500"
                      style={{ width: `${Math.max(4, loadPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
