import React from 'react';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Conciliação de Alunos | SETE FNDE vs Trackland',
  description: 'Painel de conciliação automática de alunos entre o SETE (FNDE) e o Trackland (De Olho na Rota) por cruzamento de CPF.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-screen bg-background text-gray-100 antialiased selection:bg-brand-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
