'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Landmark,
  Languages,
  LayoutGrid,
  LogOut,
  MapPin,
  ShoppingBag,
  Sprout,
  Store,
  TrendingUp,
} from 'lucide-react';
import { LANGUAGES } from '@/lib/i18n';
import { DISTRICTS } from '@/lib/data/weather';
import { useApp } from '@/components/AppContext';
import { useAuth } from '@/components/AuthProvider';
import type { DistrictId, TabId } from '@/lib/types';
import type { TranslationKey } from '@/lib/i18n';

interface NavItem {
  id: TabId;
  labelKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', labelKey: 'nav_home', icon: Home },
  { id: 'mandi', labelKey: 'nav_mandi', icon: TrendingUp },
  { id: 'schemes', labelKey: 'nav_schemes', icon: Landmark },
  { id: 'market', labelKey: 'nav_market', icon: Store },
  { id: 'more', labelKey: 'nav_more', icon: LayoutGrid },
];

export function NavigationShell({ children }: { children: React.ReactNode }) {
  const {
    language,
    setShowLangModal,
    district,
    setDistrict,
    activeTab,
    setActiveTab,
    tr,
  } = useApp();
  const { user, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isHomeRoute = pathname === '/';
  const isConsumer = user?.role === 'consumer';

  function handleNavClick(tabId: TabId) {
    setActiveTab(tabId);
    if (!isHomeRoute) {
      router.push('/');
    }
  }

  function handleLogout() {
    logout();
    router.replace('/login');
  }

  const currentLang =
    LANGUAGES.find((l) => l.code === language)?.nativeName ?? 'English';

  // Strict minimal shell for Buyer / Consumer accounts
  if (isConsumer) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] text-gray-900 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B5E20] text-white">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-[#1B5E20] truncate leading-tight">
                    {tr('app_name')}
                  </h1>
                  <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    Buyer
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 truncate">
                  Direct F2C Market
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/market"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#E8F5E9] border border-emerald-200 px-3 py-1.5 text-xs font-bold text-[#1B5E20]"
              >
                <Store className="h-4 w-4" />
                <span>F2C Market</span>
              </Link>

              <button
                type="button"
                onClick={() => setShowLangModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
                aria-label={tr('lang_switch_label')}
              >
                <Languages className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{currentLang}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-5xl px-4 pt-4 pb-24 md:pb-10">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-900 flex flex-col md:flex-row">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen border-r border-gray-200 bg-white transition-all duration-200 shrink-0 ${
          sidebarCollapsed ? 'md:w-20' : 'md:w-64'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B5E20] text-white shadow-xs">
              <Sprout className="h-5 w-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-base font-bold text-[#1B5E20] truncate">
                  {tr('app_name')}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {tr('app_tagline')}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100 transition"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              (isHomeRoute && activeTab === item.id) ||
              (pathname === '/market' && item.id === 'market');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#1B5E20] text-white shadow-xs'
                    : 'text-gray-700 hover:bg-emerald-50 hover:text-[#1B5E20]'
                } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
                title={tr(item.labelKey)}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!sidebarCollapsed && (
                  <span className="truncate">{tr(item.labelKey)}</span>
                )}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="border-t border-gray-100 p-4 space-y-2.5">
            <div className="rounded-xl bg-[#E8F5E9] p-3 text-xs text-[#1B5E20]">
              <div className="font-semibold flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{tr('district_label')}</span>
              </div>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value as DistrictId)}
                className="mt-2 w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-900 focus:border-[#1B5E20] focus:outline-none"
                aria-label={tr('district_label')}
              >
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {tr(d.labelKey as TranslationKey)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0 md:hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B5E20] text-white">
                <Sprout className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-base font-bold text-[#1B5E20] truncate leading-tight">
                    {tr('app_name')}
                  </h1>
                  <span className="shrink-0 rounded-full border border-emerald-200 bg-[#E8F5E9] px-1.5 py-0.5 text-[9px] font-bold text-[#1B5E20]">
                    Farmer
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 truncate">
                  {tr('app_tagline')}
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2.5 text-sm font-semibold text-gray-700">
              <MapPin className="h-4 w-4 text-[#1B5E20]" />
              <span>
                {tr(
                  (DISTRICTS.find((d) => d.id === district)?.labelKey ??
                    'district_mysuru') as TranslationKey
                )}
              </span>
              <span className="rounded-full border border-emerald-200 bg-[#E8F5E9] px-2.5 py-0.5 text-[11px] font-bold text-[#1B5E20]">
                Farmer
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="md:hidden">
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as DistrictId)}
                  className="rounded-xl border border-gray-200 bg-gray-50 px-2 py-1.5 text-xs font-semibold text-gray-800 focus:border-[#1B5E20] focus:outline-none max-w-[100px]"
                  aria-label={tr('district_label')}
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {tr(d.labelKey as TranslationKey)}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowLangModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#E8F5E9] px-2.5 py-1.5 text-xs font-bold text-[#1B5E20] hover:bg-emerald-100 transition"
                aria-label={tr('lang_switch_label')}
              >
                <Languages className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{currentLang}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 mx-auto w-full max-w-5xl px-4 pt-4 pb-24 md:pb-10">
          {children}
        </main>
      </div>

      {/* Fixed 5-Tab Bottom Navigation Bar on Mobile */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 border-t border-gray-200 bg-white md:hidden"
        aria-label="Mobile bottom navigation"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              (isHomeRoute && activeTab === item.id) ||
              (pathname === '/market' && item.id === 'market');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center py-2.5 px-1 text-[11px] font-semibold transition ${
                  active ? 'text-[#1B5E20]' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <span
                  className={`mb-0.5 flex h-7 w-11 items-center justify-center rounded-full transition ${
                    active ? 'bg-[#E8F5E9] text-[#1B5E20]' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="truncate max-w-full">{tr(item.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
