'use client';

import React from 'react';
import { RefreshCw, Key, ShieldCheck, Database, CheckCircle2, AlertCircle, Play } from 'lucide-react';
import { CredentialsState } from '@/types';

interface HeaderProps {
  credentials: CredentialsState;
  onOpenModal: () => void;
  onStartReconciliation: () => void;
  isLoading: boolean;
  seteStatus: 'idle' | 'success' | 'error';
  tracklandStatus: 'idle' | 'success' | 'error';
}

export function Header({
  credentials,
  onOpenModal,
  onStartReconciliation,
  isLoading,
  seteStatus,
  tracklandStatus,
}: HeaderProps) {
  return (
    <header className="w-full bg-surface border-b border-border sticky top-0 z-40 shadow-xl backdrop-blur-md bg-opacity-90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-primary-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <RefreshCw className={`w-5 h-5 text-white ${isLoading ? 'animate-spin' : ''}`} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-100 tracking-tight flex items-center gap-2">
              Conciliação de Alunos
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-500 font-medium border border-brand-500/20">
                SETE vs Trackland
              </span>
            </h1>
            <p className="text-xs text-gray-400">Cruzamento de alunos por CPF em tempo real</p>
          </div>
        </div>

        {/* Status Indicators & Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* SETE Status Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-hover border border-border text-xs">
            <Database className="w-4 h-4 text-cyan-400" />
            <span className="text-gray-300 font-medium">SETE FNDE:</span>
            {seteStatus === 'success' ? (
              <span className="flex items-center text-emerald-400 font-semibold gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> OK
              </span>
            ) : seteStatus === 'error' ? (
              <span className="flex items-center text-rose-400 font-semibold gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Erro
              </span>
            ) : (
              <span className="text-gray-400">Aguardando</span>
            )}
          </div>

          {/* Trackland Status Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-hover border border-border text-xs">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span className="text-gray-300 font-medium">Trackland:</span>
            {tracklandStatus === 'success' ? (
              <span className="flex items-center text-emerald-400 font-semibold gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Autenticado
              </span>
            ) : tracklandStatus === 'error' ? (
              <span className="flex items-center text-rose-400 font-semibold gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Falha Auth
              </span>
            ) : (
              <span className="text-gray-400">Aguardando</span>
            )}
          </div>

          {/* Config Button */}
          <button
            onClick={onOpenModal}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-hover hover:bg-gray-800 border border-border text-sm font-medium text-gray-200 transition-all shadow-sm hover:border-gray-600"
          >
            <Key className="w-4 h-4 text-amber-400" />
            Configurar Credenciais
          </button>

          {/* Start Button */}
          <button
            onClick={onStartReconciliation}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-sm font-semibold shadow-lg shadow-emerald-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
          >
            <Play className={`w-4 h-4 ${isLoading ? 'animate-spin' : 'fill-current'}`} />
            {isLoading ? 'Processando Conciliação...' : 'Iniciar Conciliação'}
          </button>
        </div>
      </div>
    </header>
  );
}
