'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

/**
 * Client-side route guard enforcing strict Farmer vs. Consumer/Buyer separation:
 * - Unauthenticated users visiting any route except /login -> redirected to /login.
 * - Authenticated consumers visiting any route except /market -> redirected to /market.
 *   (Covers /, /crop-doctor, /community, and any other farmer-only route.)
 * - Waits until AuthProvider.isReady is true so protected content never flashes.
 */
export function RouteGuard({ children }: { children: React.ReactNode }) {
  const { user, isReady } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isLoginRoute = pathname === '/login';
  const isMarketRoute = pathname === '/market';

  const needsLoginRedirect = isReady && !user && !isLoginRoute;
  const needsConsumerRedirect =
    isReady && user?.role === 'consumer' && !isMarketRoute && !isLoginRoute;

  useEffect(() => {
    if (needsLoginRedirect) {
      router.replace('/login');
    } else if (needsConsumerRedirect) {
      router.replace('/market');
    }
  }, [needsLoginRedirect, needsConsumerRedirect, router]);

  if (!isReady || needsLoginRedirect || needsConsumerRedirect) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B5E20]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
