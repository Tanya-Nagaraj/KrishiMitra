'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Filter,
  Landmark,
  PhoneCall,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { GOV_SCHEMES, URGENT_ALERTS } from '@/lib/data/schemes';
import { buildLocalizedSchemeGuideFallback } from '@/lib/ai-fallbacks';
import { useApp } from '@/components/AppContext';
import type { TranslationKey } from '@/lib/i18n';
import type { GovScheme, SchemeGuideResponse } from '@/lib/types';

type FarmerCategoryFilter = 'all' | 'small_marginal' | 'sc_st' | 'women';
type StateFilter = 'Karnataka' | 'All India';

export function SchemesTab() {
  const {
    language,
    selectedSchemeId,
    setSelectedSchemeId,
    tr,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [landAcres, setLandAcres] = useState<number>(2.5);
  const [stateFilter, setStateFilter] = useState<StateFilter>('Karnataka');
  const [categoryFilter, setCategoryFilter] =
    useState<FarmerCategoryFilter>('small_marginal');
  const [showEligibilityBox, setShowEligibilityBox] = useState(true);

  const [guide, setGuide] = useState<SchemeGuideResponse | null>(null);
  const [loadingGuide, setLoadingGuide] = useState(false);

  const activeScheme = useMemo(
    () => GOV_SCHEMES.find((s) => s.id === selectedSchemeId) ?? null,
    [selectedSchemeId]
  );

  const filteredSchemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return GOV_SCHEMES.filter((scheme) => {
      if (q) {
        const hay = `${scheme.code} ${scheme.name} ${scheme.shortTagline} ${scheme.benefitSummary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (
        stateFilter === 'All India' &&
        scheme.stateScope !== 'All India'
      ) {
        return false;
      }

      if (
        scheme.maxLandAcres !== null &&
        landAcres > scheme.maxLandAcres
      ) {
        return false;
      }

      if (
        categoryFilter !== 'all' &&
        !scheme.eligibleCategories.includes(categoryFilter) &&
        !scheme.eligibleCategories.includes('all')
      ) {
        return false;
      }

      if (
        categoryFilter === 'all' &&
        !scheme.eligibleCategories.includes('all') &&
        landAcres > 5
      ) {
        return false;
      }

      return true;
    });
  }, [categoryFilter, landAcres, searchQuery, stateFilter]);

  async function handleExplainApply(scheme: GovScheme) {
    setLoadingGuide(true);
    try {
      const res = await fetch('/api/scheme-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schemeId: scheme.id, language }),
      });
      if (res.ok) {
        const data = (await res.json()) as SchemeGuideResponse;
        setGuide(data);
      } else {
        setGuide(buildLocalizedSchemeGuideFallback(scheme, language));
      }
    } catch {
      setGuide(buildLocalizedSchemeGuideFallback(scheme, language));
    } finally {
      setLoadingGuide(false);
    }
  }

  function openScheme(scheme: GovScheme) {
    setSelectedSchemeId(scheme.id);
    setGuide(null);
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">{tr('schemes_title')}</h2>
        <p className="text-sm text-gray-600">{tr('schemes_subtitle')}</p>
      </div>

      {/* Top Urgent Alert Banner */}
      <section className="space-y-2" aria-label="Urgent scheme alerts">
        {URGENT_ALERTS.map((alert) => {
          const isUrgent = alert.severity === 'urgent';
          return (
            <button
              key={alert.id}
              type="button"
              onClick={() => {
                const target = GOV_SCHEMES.find((s) => s.id === alert.schemeId);
                if (target) openScheme(target);
              }}
              className={`w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                isUrgent
                  ? 'border-red-300 bg-red-50 text-red-950 hover:bg-red-100/80'
                  : 'border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100/80'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertTriangle
                  className={`h-5 w-5 shrink-0 mt-0.5 ${
                    isUrgent ? 'text-red-600' : 'text-amber-600'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isUrgent
                          ? 'bg-red-600 text-white'
                          : 'bg-amber-600 text-white'
                      }`}
                    >
                      {isUrgent ? tr('alert_urgent_tag') : tr('alert_reminder_tag')}
                    </span>
                    <span className="text-xs font-bold flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {alert.deadlineText}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-bold truncate">
                    {tr(alert.titleKey as TranslationKey)}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 opacity-70" />
            </button>
          );
        })}
      </section>

      {/* Search + Eligibility Filter */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('schemes_search_placeholder')}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 py-2.5 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowEligibilityBox((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
              showEligibilityBox
                ? 'border-[#1B5E20] bg-[#E8F5E9] text-[#1B5E20]'
                : 'border-gray-200 bg-gray-50 text-gray-800'
            }`}
          >
            <Filter className="h-4 w-4" />
            <span>{tr('eligibility_checker_title')}</span>
          </button>
        </div>

        {showEligibilityBox && (
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('eligibility_land_label')}: <span className="text-[#1B5E20]">{landAcres} ac</span>
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={15}
                  step={0.5}
                  value={landAcres}
                  onChange={(e) => setLandAcres(Number(e.target.value))}
                  className="w-full accent-[#1B5E20]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('eligibility_state_label')}
                </label>
                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value as StateFilter)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-[#1B5E20] focus:outline-none"
                >
                  <option value="Karnataka">Karnataka</option>
                  <option value="All India">All India (Central Only)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('eligibility_category_label')}
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as FarmerCategoryFilter)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-[#1B5E20] focus:outline-none"
                >
                  <option value="all">{tr('cat_all')}</option>
                  <option value="small_marginal">{tr('cat_small_marginal')}</option>
                  <option value="sc_st">{tr('cat_sc_st')}</option>
                  <option value="women">{tr('cat_women')}</option>
                </select>
              </div>
            </div>

            <div className="text-xs font-bold text-[#1B5E20]">
              {tr('eligible_count')}: {filteredSchemes.length}
            </div>
          </div>
        )}
      </section>

      {/* Schemes Grid */}
      {filteredSchemes.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm font-medium text-gray-500">
          {tr('no_items_found')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredSchemes.map((scheme) => (
            <article
              key={scheme.id}
              onClick={() => openScheme(scheme)}
              className="cursor-pointer rounded-2xl border border-gray-200 bg-white p-4 shadow-xs hover:border-[#1B5E20] transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5E9] px-2.5 py-0.5 text-xs font-bold text-[#1B5E20]">
                    <Landmark className="h-3.5 w-3.5" />
                    {scheme.code}
                  </span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-700">
                    {scheme.stateScope}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-gray-900">
                  {scheme.name}
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {scheme.shortTagline}
                </p>

                <div className="mt-3 rounded-xl bg-emerald-50/70 border border-emerald-100 px-3 py-2 text-xs font-semibold text-[#1B5E20]">
                  {scheme.benefitSummary}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500 truncate">
                  {scheme.deadline}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1B5E20] shrink-0">
                  {tr('view_details_btn')}
                  <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Scheme Detail Modal */}
      {activeScheme && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-gray-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-gray-100 bg-[#1B5E20] px-5 py-4 text-white">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  {activeScheme.code} • {activeScheme.stateScope}
                </div>
                <h3 className="mt-0.5 text-lg font-bold">{activeScheme.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSchemeId(null)}
                className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 hover:text-white transition"
                aria-label={tr('close_btn')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-900 flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  {tr('scheme_deadline')}: {activeScheme.deadline}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
                  {tr('scheme_benefits')}
                </h4>
                <ul className="space-y-1.5">
                  {activeScheme.benefitsPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-gray-800"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#1B5E20] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
                  {tr('scheme_eligibility')}
                </h4>
                <ul className="space-y-1.5">
                  {activeScheme.eligibilityPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-gray-800"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
                  {tr('scheme_documents')}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeScheme.requiredDocuments.map((doc, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-800"
                    >
                      <FileText className="h-4 w-4 text-[#1B5E20] shrink-0" />
                      <span>{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gemini AI "Explain How to Apply" */}
              <div className="pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => void handleExplainApply(activeScheme)}
                  disabled={loadingGuide}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-3 text-sm font-bold text-white hover:bg-[#144A18] disabled:opacity-60 transition"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{tr('scheme_explain_btn')}</span>
                </button>

                {loadingGuide && (
                  <div className="mt-3 rounded-xl bg-gray-50 p-3.5 text-sm font-medium text-gray-600">
                    {tr('scheme_guide_loading')}
                  </div>
                )}

                {guide && !loadingGuide && (
                  <div className="mt-3 rounded-2xl border border-emerald-200 bg-[#E8F5E9]/60 p-4 space-y-3">
                    <div className="text-sm font-bold text-[#1B5E20]">
                      {tr('scheme_guide_title')}
                    </div>
                    <ol className="space-y-2">
                      {guide.steps.map((step, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-sm text-gray-900"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1B5E20] text-[11px] font-bold text-white mt-0.5">
                            {index + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="rounded-xl bg-white border border-emerald-100 p-3 text-xs font-semibold text-gray-800">
                      {guide.tips}
                    </p>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1B5E20]">
                      <PhoneCall className="h-4 w-4 shrink-0" />
                      <span>{guide.helpline}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
