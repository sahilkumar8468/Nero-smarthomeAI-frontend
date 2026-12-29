import React, { useEffect, useState } from 'react';
import { Network, Sparkles } from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { CHART_TOOLTIP_STYLE } from '../components/PageTransition';
import { smartHomeApi } from '../services/api';

export const AiClustering: React.FC = () => {
  const [k, setK] = useState(3);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runClustering = async (clusters: number) => {
    setLoading(true);
    try {
      const res = await smartHomeApi.analyzeClustering(clusters);
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    smartHomeApi.getClustering().then(setData);
  }, []);

  if (!data) {
    return <LoadingSkeleton label="Running K-Means residential energy clustering..." cards={3} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Network}
        title="Unsupervised Learning — K-Means Energy Clustering"
        subtitle="StandardScaler + K-Means segmentation of household energy usage profiles with Elbow Method & Silhouette Score validation."
        actions={
          <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 px-2 font-medium">Clusters (K):</span>
            {[2, 3, 4, 5, 6].map((num) => (
              <button
                key={num}
                disabled={loading}
                onClick={() => {
                  setK(num);
                  runClustering(num);
                }}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  k === num
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        }
      />

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card-hover p-5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Silhouette Score (K={data.n_clusters})</p>
          <p className="text-2xl font-display font-bold text-emerald-600 mt-1.5 tabular-nums">{data.silhouette_score}</p>
          <p className="text-xs text-slate-500 mt-1">Optimal K by Silhouette: K={data.optimal_k_by_silhouette}</p>
        </div>
        <div className="glass-card-hover p-5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Within-Cluster Inertia (WCSS)</p>
          <p className="text-2xl font-display font-bold text-blue-600 mt-1.5 tabular-nums">{data.inertia}</p>
          <p className="text-xs text-slate-500 mt-1">Standardized 5-feature Euclidean space</p>
        </div>
        <div className="glass-card-hover p-5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Features Clustered</p>
          <p className="text-sm font-medium text-slate-800 mt-2 leading-snug">
            kWh, AC Hours, Active Appliances, Room Temp, Daily Usage Hours
          </p>
        </div>
      </div>

      {/* Scatter Plot + Elbow Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">
            Interactive Cluster Scatter (AC Hours vs. Consumption kWh)
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 12, bottom: 10, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" dataKey="ac_usage_hours" name="AC Hours" unit="h" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="number" dataKey="consumption_kwh" name="Consumption" unit=" kWh" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <ZAxis range={[50, 50]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={CHART_TOOLTIP_STYLE} />
                <Scatter name="Energy Profiles" data={data.scatter_points}>
                  {data.scatter_points.map((pt: any, idx: number) => (
                    <Cell key={idx} fill={pt.color} fillOpacity={0.85} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-display font-semibold text-slate-900 mb-4">
            Elbow Method (Inertia) & Silhouette Analysis
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.elbow_curve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="k" stroke="#94A3B8" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" stroke="#2563EB" tick={{ fill: '#2563EB', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 1]} stroke="#10B981" tick={{ fill: '#10B981', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="inertia" name="Inertia (WCSS)" stroke="#2563EB" strokeWidth={2.5} />
                <Line yAxisId="right" type="monotone" dataKey="silhouette_score" name="Silhouette Score" stroke="#10B981" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Centroids Table + Insights */}
      <div className="glass-card p-6">
        <h2 className="text-base font-display font-semibold text-slate-900 mb-4">Cluster Centroids & Distribution</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead>
              <tr className="text-slate-500 border-b border-slate-200 uppercase text-[10px] tracking-wider">
                <th className="py-2.5 pr-4">Cluster Profile</th>
                <th className="py-2.5 px-3">Share</th>
                <th className="py-2.5 px-3">Avg kWh</th>
                <th className="py-2.5 px-3">Avg AC Hours</th>
                <th className="py-2.5 px-3">Avg Appliances</th>
                <th className="py-2.5 px-3">Avg Temp</th>
                <th className="py-2.5 px-3">Daily Usage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.centroids.map((c: any) => (
                <tr key={c.cluster_id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 pr-4 font-semibold text-slate-900 flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    {c.name}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{c.count} ({c.percentage}%)</td>
                  <td className="py-3 px-3 font-bold text-blue-600">{c.avg_consumption_kwh} kWh</td>
                  <td className="py-3 px-3 text-slate-600">{c.avg_ac_hours} h</td>
                  <td className="py-3 px-3 text-slate-600">{c.avg_active_appliances}</td>
                  <td className="py-3 px-3 text-slate-600">{c.avg_room_temperature}°C</td>
                  <td className="py-3 px-3 text-slate-600">{c.avg_daily_usage_hours} h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 glass-subpanel p-4 space-y-1.5">
          <p className="text-xs font-semibold text-blue-600 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Automated Cluster Insights
          </p>
          {data.insights.map((ins: string, idx: number) => (
            <p key={idx} className="text-xs text-slate-600 leading-relaxed">• {ins}</p>
          ))}
        </div>
      </div>
    </div>
  );
};
