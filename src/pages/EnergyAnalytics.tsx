import React, { useEffect, useState } from 'react';
import { BarChart3, DollarSign, Flame, Zap } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { CHART_TOOLTIP_STYLE } from '../components/PageTransition';
import { smartHomeApi } from '../services/api';
import { DashboardSummary } from '../types';

const COLORS = ['#2563EB', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444'];

export const EnergyAnalytics: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    smartHomeApi.getDashboard().then(setData);
  }, []);

  if (!data) {
    return <LoadingSkeleton label="Loading historical energy analytics..." cards={3} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BarChart3}
        title="Energy Analytics & Load Breakdown"
        subtitle="Historical electricity demand, room-level consumption share, and 6-month cost trends from live SQLite telemetry."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600" /> Daily Consumption (kWh)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.energy_series.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar dataKey="consumption_kwh" name="kWh" fill="#2563EB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" /> Consumption Share by Room
          </h2>
          <div className="h-72 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.room_consumption}
                    dataKey="daily_kwh"
                    nameKey="room_name"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={4}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {data.room_consumption.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-1/2 space-y-2.5">
              {data.room_consumption.map((r, idx) => (
                <div key={r.room_id} className="flex items-center justify-between p-3 glass-subpanel">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-xs font-semibold text-slate-800">{r.room_name}</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600 tabular-nums">{r.daily_kwh} kWh/day</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" /> 6-Month Electricity Cost & kWh Trend
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.energy_series.monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar dataKey="consumption_kwh" name="Consumption (kWh)" fill="#0EA5E9" radius={[8, 8, 0, 0]} />
                <Bar dataKey="cost_usd" name="Cost (USD)" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
