'use client';

import React from 'react';
import { Users, FileCheck2, UserCheck, AlertTriangle } from 'lucide-react';
import { ReconciliationSummary } from '@/types';

interface KpiCardsProps {
  summary: ReconciliationSummary;
}

export function KpiCards({ summary }: KpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Total SETE */}
      <div className="p-5 rounded-2xl bg-surface border border-border relative overflow-hidden shadow-lg group hover:border-cyan-500/40 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl group-hover:bg-cyan-500/10 transition-all" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total SETE (FNDE)</span>
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="text-3xl font-extrabold text-white tracking-tight">
          {summary.totalSete.toLocaleString('pt-BR')}
        </div>
        <p className="text-xs text-gray-400 mt-1">Alunos cadastrados na base oficial</p>
      </div>

      {/* Total Trackland */}
      <div className="p-5 rounded-2xl bg-surface border border-border relative overflow-hidden shadow-lg group hover:border-indigo-500/40 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition-all" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Solicitações Trackland</span>
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <FileCheck2 className="w-5 h-5" />
          </div>
        </div>
        <div className="text-3xl font-extrabold text-white tracking-tight">
          {summary.totalTrackland.toLocaleString('pt-BR')}
        </div>
        <p className="text-xs text-gray-400 mt-1">Total de solicitações analisadas</p>
      </div>

      {/* Conciliados (Match) */}
      <div className="p-5 rounded-2xl bg-surface border border-border relative overflow-hidden shadow-lg group hover:border-emerald-500/40 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Encontrados em Ambos</span>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="text-3xl font-extrabold text-emerald-400 tracking-tight">
          {summary.matchedCount.toLocaleString('pt-BR')}
        </div>
        <p className="text-xs text-emerald-500/80 mt-1 font-medium">Aprovação rápida e direta recomendada</p>
      </div>

      {/* Apenas Trackland (Pendente) */}
      <div className="p-5 rounded-2xl bg-surface border border-border relative overflow-hidden shadow-lg group hover:border-amber-500/40 transition-all">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Apenas no Trackland</span>
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="text-3xl font-extrabold text-amber-400 tracking-tight">
          {summary.unmatchedCount.toLocaleString('pt-BR')}
        </div>
        <p className="text-xs text-amber-500/80 mt-1 font-medium">Não encontrados na base do SETE</p>
      </div>
    </div>
  );
}
