import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Loader2 } from 'lucide-react';
import { ResetPasswordScreen } from '@/components/auth/ResetPasswordScreen';

export const metadata: Metadata = {
  title: 'Redefinir Senha',
  description: 'Redefina sua senha de acesso ao Argus com segurança.',
  robots: { index: false, follow: false },
};

export default function RedefinirSenhaPage() {
  return (
    <Suspense
      fallback={
        <div className="preserve-dark min-h-[100dvh] w-full flex items-center justify-center bg-[#090D16] text-slate-300">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
        </div>
      }
    >
      <ResetPasswordScreen />
    </Suspense>
  );
}
