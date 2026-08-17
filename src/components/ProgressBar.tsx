'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

interface ProgressBarProps {
  current: number;
  total: number;
  message?: string;
}

export function ProgressBar({ current, total, message }: ProgressBarProps) {
  const percentage = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

  return (
    <div className="w-full bg-surface border border-border rounded-2xl p-5 mb-8 shadow-xl">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />
          <span className="text-sm font-semibold text-gray-200">
            {message || 'Processando em lotes concorrentes (batches)...'}
          </span>
        </div>
        <div className="text-sm font-bold text-brand-400">
          {current} / {total} ({percentage}%)
        </div>
      </div>
      <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden p-0.5 border border-border">
        <div
          className="h-full bg-gradient-to-r from-brand-600 via-indigo-500 to-emerald-500 rounded-full transition-all duration-300 shadow-lg shadow-brand-500/50"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
