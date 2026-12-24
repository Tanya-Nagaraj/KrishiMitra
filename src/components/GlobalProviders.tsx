'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/components/AuthProvider';
import { AppProvider } from '@/components/AppContext';
import { LanguageModal } from '@/components/LanguageModal';
import { RouteGuard } from '@/components/RouteGuard';
import { AiAssistantWidget } from '@/components/AiAssistantWidget';

function AssistantGate() {
  const { user, isReady } = useAuth();
  const pathname = usePathname();

  if (!isReady || !user || pathname === '/login') {
    return null;
  }

  return <AiAssistantWidget />;
}

export function GlobalProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AppProvider>
        <LanguageModal />
        <RouteGuard>{children}</RouteGuard>
        <AssistantGate />
      </AppProvider>
    </AuthProvider>
  );
}
