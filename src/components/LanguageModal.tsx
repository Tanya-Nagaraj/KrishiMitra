'use client';

import React from 'react';
import { Check, Languages, X } from 'lucide-react';
import { LANGUAGES } from '@/lib/i18n';
import { useApp } from '@/components/AppContext';

export function LanguageModal() {
  const { language, setLanguage, showLangModal, setShowLangModal, tr } = useApp();

  if (!showLangModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between border-b border-gray-100 bg-[#1B5E20] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Languages className="h-5 w-5" />
            </div>
            <div>
              <h2 id="lang-modal-title" className="text-lg font-bold leading-snug">
                {tr('lang_picker_title')}
              </h2>
              <p className="text-xs text-emerald-100 mt-0.5">
                {tr('lang_picker_subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setLanguage(language);
              setShowLangModal(false);
            }}
            className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 hover:text-white transition"
            aria-label={tr('close_btn')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 p-4 max-h-[62vh] overflow-y-auto">
          {LANGUAGES.map((item) => {
            const selected = item.code === language;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  setLanguage(item.code);
                  setShowLangModal(false);
                }}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                  selected
                    ? 'border-[#1B5E20] bg-[#E8F5E9] text-[#1B5E20] shadow-xs'
                    : 'border-gray-200 bg-white text-gray-900 hover:border-emerald-300 hover:bg-gray-50'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-base font-bold truncate">{item.nativeName}</div>
                  <div className="text-xs text-gray-500 truncate">{item.englishName}</div>
                </div>
                {selected && (
                  <span className="ml-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1B5E20] text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="border-t border-gray-100 bg-gray-50 px-4 py-3 flex justify-end">
          <button
            type="button"
            onClick={() => {
              setLanguage(language);
              setShowLangModal(false);
            }}
            className="w-full sm:w-auto rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#144A18] transition"
          >
            {tr('continue_btn')}
          </button>
        </div>
      </div>
    </div>
  );
}
