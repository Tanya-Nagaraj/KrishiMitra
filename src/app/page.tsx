'use client';

import React from 'react';
import { AppProvider, useApp } from '@/components/AppContext';
import { NavigationShell } from '@/components/NavigationShell';
import { LanguageModal } from '@/components/LanguageModal';
import { HomeTab } from '@/components/HomeTab';
import { MandiTab } from '@/components/MandiTab';
import { SchemesTab } from '@/components/SchemesTab';
import { MarketTab } from '@/components/MarketTab';
import { MoreTab } from '@/components/MoreTab';

function KrishiMitraContent() {
  const { activeTab } = useApp();

  return (
    <>
      <LanguageModal />
      <NavigationShell>
        {activeTab === 'home' && <HomeTab />}
        {activeTab === 'mandi' && <MandiTab />}
        {activeTab === 'schemes' && <SchemesTab />}
        {activeTab === 'market' && <MarketTab />}
        {activeTab === 'more' && <MoreTab />}
      </NavigationShell>
    </>
  );
}

export default function HomePage() {
  return (
    <AppProvider>
      <KrishiMitraContent />
    </AppProvider>
  );
}
