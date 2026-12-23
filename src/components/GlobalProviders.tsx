'use client';

import React from 'react';
import { AppProvider } from '@/components/AppContext';
import { LanguageModal } from '@/components/LanguageModal';
import { AiAssistantWidget } from '@/components/AiAssistantWidget';

export function GlobalProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <LanguageModal />
      {children}
      <AiAssistantWidget />
    </AppProvider>
  );
}
