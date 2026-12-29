import React from 'react';
import { NeroMascot } from './NeroMascot';

interface LoadingSkeletonProps {
  label?: string;
  cards?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  label = 'Synchronizing live AI telemetry...',
  cards = 4,
}) => {
  return (
    <div className="space-y-6">
      <div className="glass-card p-6 flex flex-col sm:flex-row items-center gap-5">
        <NeroMascot size="md" state="thinking" />
        <div className="space-y-2.5 flex-1 w-full">
          <p className="text-sm font-semibold text-blue-600">{label}</p>
          <div className="h-3 w-2/3 skeleton" />
          <div className="h-3 w-1/2 skeleton" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="glass-card p-5 space-y-3">
            <div className="h-3 w-24 skeleton" />
            <div className="h-7 w-32 skeleton" />
            <div className="h-3 w-28 skeleton" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 h-72 flex flex-col justify-between">
          <div className="h-4 w-48 skeleton" />
          <div className="h-52 w-full skeleton" />
        </div>
        <div className="glass-card p-6 h-72 flex flex-col justify-between">
          <div className="h-4 w-48 skeleton" />
          <div className="h-52 w-full skeleton" />
        </div>
      </div>
    </div>
  );
};
