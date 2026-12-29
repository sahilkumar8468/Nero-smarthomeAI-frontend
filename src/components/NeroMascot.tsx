import React from 'react';
import { motion } from 'framer-motion';
import neroImg from '../assets/nero-mascot.jpg';
import { NeroState } from '../types';

interface NeroMascotProps {
  state?: NeroState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-11 h-11',
  md: 'w-20 h-20',
  lg: 'w-28 h-28 sm:w-32 sm:h-32',
  xl: 'w-40 h-40 sm:w-44 sm:h-44',
};

const STATE_CONFIG: Record<
  NeroState,
  { ring: string; glow: string; label: string; dot: string; badgeCls: string }
> = {
  idle: {
    ring: 'border-blue-500/70',
    glow: 'shadow-[0_8px_24px_rgba(37,99,235,0.2)]',
    label: 'Online • Idle',
    dot: 'bg-emerald-500',
    badgeCls: 'bg-blue-50 border-blue-200 text-blue-700',
  },
  thinking: {
    ring: 'border-blue-600',
    glow: 'shadow-[0_10px_28px_rgba(37,99,235,0.32)]',
    label: 'Analyzing AI...',
    dot: 'bg-blue-600 animate-ping',
    badgeCls: 'bg-blue-50 border-blue-300 text-blue-700',
  },
  speaking: {
    ring: 'border-sky-500',
    glow: 'shadow-[0_10px_28px_rgba(14,165,233,0.32)]',
    label: 'Speaking',
    dot: 'bg-sky-500 animate-pulse',
    badgeCls: 'bg-sky-50 border-sky-300 text-sky-700',
  },
  success: {
    ring: 'border-emerald-500',
    glow: 'shadow-[0_10px_28px_rgba(16,185,129,0.28)]',
    label: 'Action Complete',
    dot: 'bg-emerald-500',
    badgeCls: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  },
  warning: {
    ring: 'border-amber-500',
    glow: 'shadow-[0_10px_28px_rgba(245,158,11,0.28)]',
    label: 'Energy Advisory',
    dot: 'bg-amber-500 animate-pulse',
    badgeCls: 'bg-amber-50 border-amber-200 text-amber-800',
  },
};

export const NeroMascot: React.FC<NeroMascotProps> = ({
  state = 'idle',
  size = 'md',
  showBadge = false,
  className = '',
}) => {
  const cfg = STATE_CONFIG[state] || STATE_CONFIG.idle;
  const isLarge = size === 'lg' || size === 'xl';

  return (
    <div className={`inline-flex flex-col items-center gap-2.5 ${className}`}>
      <motion.div
        whileHover={{ scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        className={`relative ${SIZE_MAP[size]} nero-float select-none shrink-0`}
      >
        {(isLarge || state === 'thinking' || state === 'speaking') && (
          <div
            className={`absolute -inset-2 rounded-full border border-dashed ${cfg.ring} opacity-50 nero-orbit pointer-events-none`}
          />
        )}

        {(state === 'thinking' || state === 'speaking' || state === 'warning') && (
          <div
            className={`absolute -inset-1.5 rounded-full border-2 ${cfg.ring} nero-pulse-ring pointer-events-none`}
          />
        )}

        <div
          className={`relative w-full h-full rounded-full overflow-hidden border-2 ${cfg.ring} ${cfg.glow} bg-slate-900 ring-4 ring-white`}
        >
          <img
            src={neroImg}
            alt="NERO AI Smart Home Robot Assistant"
            className="w-full h-full object-cover scale-105"
          />
        </div>

        <span
          className={`absolute bottom-0.5 right-0.5 ${isLarge ? 'w-4 h-4' : 'w-3 h-3'} rounded-full border-2 border-white ${cfg.dot}`}
          title={cfg.label}
        />
      </motion.div>

      {showBadge && (
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full border ${cfg.badgeCls} flex items-center gap-2`}
        >
          {state === 'speaking' ? (
            <span className="inline-flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-full bg-sky-500 rounded-full eq-bar" />
              <span className="w-0.5 h-full bg-blue-600 rounded-full eq-bar [animation-delay:150ms]" />
              <span className="w-0.5 h-full bg-sky-500 rounded-full eq-bar [animation-delay:300ms]" />
            </span>
          ) : (
            <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
          )}
          NERO • {cfg.label}
        </span>
      )}
    </div>
  );
};
