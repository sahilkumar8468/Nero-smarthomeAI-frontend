import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accent?: 'blue' | 'cyan' | 'green' | 'amber' | 'rose';
}

const ACCENT_MAP = {
  blue: {
    iconBox: 'bg-blue-50 text-blue-600 border-blue-100',
    topBar: 'bg-blue-500',
  },
  cyan: {
    iconBox: 'bg-sky-50 text-sky-600 border-sky-100',
    topBar: 'bg-sky-500',
  },
  green: {
    iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    topBar: 'bg-emerald-500',
  },
  amber: {
    iconBox: 'bg-amber-50 text-amber-600 border-amber-100',
    topBar: 'bg-amber-500',
  },
  rose: {
    iconBox: 'bg-rose-50 text-rose-600 border-rose-100',
    topBar: 'bg-rose-500',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
}) => {
  const style = ACCENT_MAP[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="group glass-card-hover p-5 relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${style.topBar} opacity-80`} />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">{title}</p>
          <p className="text-2xl font-display font-bold text-slate-900 mt-1.5 tabular-nums tracking-tight">
            {value}
          </p>
          {subtitle && <p className="text-xs text-slate-500 mt-1 truncate">{subtitle}</p>}
        </div>
        <div
          className={`p-3 rounded-xl border shrink-0 transition-transform duration-200 group-hover:scale-105 ${style.iconBox}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  );
};
