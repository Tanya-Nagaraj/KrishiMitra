'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { NavigationShell } from '@/components/NavigationShell';
import { MarketTab } from '@/components/MarketTab';

function MarketPageContent() {
  const searchParams = useSearchParams();
  const highlightId = searchParams.get('highlight')?.trim() || undefined;
  const initialSearch = searchParams.get('search')?.trim() || undefined;

  return (
    <MarketTab
      highlightListingId={highlightId}
      initialSearchQuery={initialSearch}
    />
  );
}

export default function MarketPage() {
  return (
    <NavigationShell>
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-12 text-sm font-semibold text-[#1B5E20] gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading F2C Market...</span>
          </div>
        }
      >
        <MarketPageContent />
      </Suspense>
    </NavigationShell>
  );
}
