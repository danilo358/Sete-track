'use client';

import React, { useState } from 'react';
import { X, Key, ShieldCheck, Mail, Lock, Eye, EyeOff, Save } from 'lucide-react';
import { CredentialsState } from '@/types';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  credentials: CredentialsState;
  onSave: (newCreds: CredentialsState) => void;
}

export function ConfigModal({ isOpen, onClose, credentials, onSave }: ConfigModalProps) {
  const [seteToken, setSeteToken] = useState(credentials.seteToken);
  const [seteCookie, setSeteCookie] = useState(credentials.seteCookie || '');
  const [tracklandEmail, setTracklandEmail] = useState(credentials.tracklandEmail);
  const [tracklandPassword, setTracklandPassword] = useState(credentials.tracklandPassword);
  const [tracklandOperatorId, setTracklandOperatorId] = useState(credentials.tracklandOperatorId || '1');
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      seteToken,
      seteCookie,
      tracklandEmail,
      tracklandPassword,
      tracklandOperatorId,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-surface-hover">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-100">Configuração de Credenciais</h2>
              <p className="text-xs text-gray-400">Tokens e senhas de acesso aos sistemas SETE e Trackland</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* SETE FNDE Section */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Header Authorization - SETE FNDE
            </label>
            <input
              type="text"
              placeholder="Cole o valor completo (ex: b2e51d32-xxxx...)"
              value={seteToken}
              onChange={(e) => setSeteToken(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-900/80 border border-border rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono"
            />

            <label className="block text-xs font-medium text-gray-300 pt-1">
              Cookie de Sessão do SETE (Opcional - caso a API exija cookie `PHPSESSID` ou similar)
            </label>
            <input
              type="text"
              placeholder="PHPSESSID=xxxx..."
              value={seteCookie}
              onChange={(e) => setSeteCookie(e.target.value)}
              className="w-full px-4 py-2 bg-gray-900/80 border border-border rounded-xl text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono"
            />
            <p className="text-[11px] text-gray-400">
              Token temporário/Cookie extraído pelo DevTools da API de alunos do SETE (FNDE).
            </p>
          </div>

          <hr className="border-border" />

          {/* Trackland Section */}
          <div className="space-y-4">
            <label className="text-xs font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-4 h-4" /> Autenticação Trackland (De Olho na Rota)
            </label>
            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
              O login do Trackland está configurado para ler automaticamente o e-mail e senha do arquivo <code className="font-mono text-indigo-200">.env.local</code> no servidor.
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">E-mail Trackland (Opcional - substitui .env)</label>
              <input
                type="email"
                placeholder="Lido do .env.local"
                value={tracklandEmail}
                onChange={(e) => setTracklandEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-900/80 border border-border rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Senha Trackland (Opcional - substitui .env)</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={tracklandPassword}
                  onChange={(e) => setTracklandPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-900/80 border border-border rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">ID do Operador (x-operator-id)</label>
              <input
                type="text"
                placeholder="1"
                value={tracklandOperatorId}
                onChange={(e) => setTracklandOperatorId(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-900/80 border border-border rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 flex justify-end gap-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-gray-300 hover:bg-gray-800 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold shadow-lg shadow-brand-600/30 transition-all"
            >
              <Save className="w-4 h-4" />
              Salvar Credenciais
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
