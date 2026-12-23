'use client';

import React from 'react';
import { useApp } from '@/components/AppContext';
import { NavigationShell } from '@/components/NavigationShell';
import { HomeTab } from '@/components/HomeTab';
import { MandiTab } from '@/components/MandiTab';
import { SchemesTab } from '@/components/SchemesTab';
import { MarketTab } from '@/components/MarketTab';
import { MoreTab } from '@/components/MoreTab';

export default function HomePage() {
  const { activeTab } = useApp();

  return (
    <NavigationShell>
      {activeTab === 'home' && <HomeTab />}
      {activeTab === 'mandi' && <MandiTab />}
      {activeTab === 'schemes' && <SchemesTab />}
      {activeTab === 'market' && <MarketTab />}
      {activeTab === 'more' && <MoreTab />}
    </NavigationShell>
  );
}
