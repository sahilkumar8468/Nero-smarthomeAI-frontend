import React, { useEffect, useState } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { smartHomeApi } from '../services/api';
import { ActivityItem } from '../types';

const CATEGORIES = ['all', 'device', 'automation', 'ai', 'nero', 'fuzzy', 'system'];

const SEV_COLORS: Record<string, string> = {
  success: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  warning: 'text-amber-700 bg-amber-50 border-amber-200',
  danger: 'text-rose-700 bg-rose-50 border-rose-200',
  info: 'text-blue-700 bg-blue-50 border-blue-200',
};

export const ActivityHistory: React.FC = () => {
  const [category, setCategory] = useState('all');
  const [logs, setLogs] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async (cat: string) => {
    const data = await smartHomeApi.getActivity(cat);
    setLogs(data);
    setLoading(false);
  };

  useEffect(() => {
    load(category);
  }, [category]);

  if (loading) {
    return <LoadingSkeleton label="Loading system & AI audit log..." cards={2} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Activity}
        title="System & AI Activity History"
        subtitle="Audit trail of simulated device controls, Fuzzy Logic evaluations, ML trainings, automation triggers, and NERO actions."
        actions={
          <button onClick={() => load(category)} className="btn-secondary text-xs">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize border transition-all ${
              category === c
                ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="glass-card divide-y divide-slate-100 overflow-hidden">
        {logs.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No activity records in this category yet.</p>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] uppercase font-semibold px-2.5 py-0.5 rounded-full border ${
                      SEV_COLORS[log.severity] || SEV_COLORS.info
                    }`}
                  >
                    {log.category}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900">{log.title}</h3>
                </div>
                <p className="text-xs text-slate-500">{log.details}</p>
              </div>
              <div className="text-right shrink-0 text-[11px] text-slate-400 tabular-nums">
                <p className="text-slate-700 font-medium">{log.source}</p>
                <p>{new Date(log.timestamp).toLocaleString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
