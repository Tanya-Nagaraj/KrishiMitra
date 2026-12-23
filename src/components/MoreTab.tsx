'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bell,
  BellRing,
  Calculator,
  CalendarDays,
  ChevronRight,
  MapPin,
  Plus,
  Save,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import { AGRI_EVENTS } from '@/lib/data/events';
import { useApp } from '@/components/AppContext';
import type { TranslationKey } from '@/lib/i18n';
import type { ExpenseCategory, ExpenseItem, SeasonProfitRecord } from '@/lib/types';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Seeds',
  'Labor',
  'Irrigation',
  'Transport',
  'Misc',
];

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Seeds: '#1B5E20',
  Labor: '#D97706',
  Irrigation: '#0284C7',
  Transport: '#7C3AED',
  Misc: '#64748B',
};

function EventsView({ onBack }: { onBack: () => void }) {
  const { savedEvents, toggleSavedEvent, tr } = useApp();
  const [savedOnly, setSavedOnly] = useState(false);

  const visibleEvents = useMemo(() => {
    return savedOnly
      ? AGRI_EVENTS.filter((ev) => savedEvents.includes(ev.id))
      : AGRI_EVENTS;
  }, [savedEvents, savedOnly]);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B5E20] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{tr('back_to_more')}</span>
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-gray-900">{tr('events_title')}</h2>

        <div className="flex rounded-xl border border-gray-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setSavedOnly(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              !savedOnly ? 'bg-[#1B5E20] text-white' : 'text-gray-700'
            }`}
          >
            {tr('events_all')}
          </button>
          <button
            type="button"
            onClick={() => setSavedOnly(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              savedOnly ? 'bg-[#1B5E20] text-white' : 'text-gray-700'
            }`}
          >
            {tr('events_saved_only')} ({savedEvents.length})
          </button>
        </div>
      </div>

      {visibleEvents.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          {tr('no_items_found')}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleEvents.map((ev) => {
            const isSaved = savedEvents.includes(ev.id);
            return (
              <article
                key={ev.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5E9] px-2.5 py-0.5 text-xs font-bold text-[#1B5E20]">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {ev.date} • {ev.timeRange}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-gray-900">
                      {ev.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSavedEvent(ev.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition shrink-0 ${
                      isSaved
                        ? 'border-[#1B5E20] bg-[#1B5E20] text-white'
                        : 'border-gray-200 bg-gray-50 text-gray-800 hover:border-[#1B5E20]'
                    }`}
                  >
                    {isSaved ? (
                      <BellRing className="h-4 w-4" />
                    ) : (
                      <Bell className="h-4 w-4" />
                    )}
                    <span>
                      {isSaved ? tr('saved_remind_btn') : tr('save_remind_btn')}
                    </span>
                  </button>
                </div>

                <p className="text-sm text-gray-700 leading-relaxed">
                  {ev.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {ev.focusTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-gray-600">
                  <span className="flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-[#1B5E20] shrink-0" />
                    <span>{ev.venue}</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold text-[#1B5E20]">
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    <span>{ev.entryType}</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProfitCalculatorView({ onBack }: { onBack: () => void }) {
  const { seasonProfits, saveSeasonProfit, deleteSeasonProfit, tr } = useApp();

  const [cropLabel, setCropLabel] = useState('Tomato (Rabi 2026)');
  const [expenses, setExpenses] = useState<ExpenseItem[]>([
    { id: 'cur_1', category: 'Seeds', note: 'Seedlings & nursery', amount: 6500, date: '2026-11-12' },
    { id: 'cur_2', category: 'Labor', note: 'Transplanting & weeding', amount: 11200, date: '2026-11-24' },
    { id: 'cur_3', category: 'Irrigation', note: 'Drip fertigation', amount: 2800, date: '2026-12-01' },
  ]);
  const [harvestQtyKg, setHarvestQtyKg] = useState('3500');
  const [sellPricePerKg, setSellPricePerKg] = useState('25');

  const [newCategory, setNewCategory] = useState<ExpenseCategory>('Transport');
  const [newNote, setNewNote] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const totalExpense = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const grossRevenue = useMemo(() => {
    const qty = Math.max(0, Number(harvestQtyKg) || 0);
    const price = Math.max(0, Number(sellPricePerKg) || 0);
    return qty * price;
  }, [harvestQtyKg, sellPricePerKg]);

  const netProfit = grossRevenue - totalExpense;

  const breakdownByCategory = useMemo(() => {
    const totals: Record<ExpenseCategory, number> = {
      Seeds: 0,
      Labor: 0,
      Irrigation: 0,
      Transport: 0,
      Misc: 0,
    };
    for (const item of expenses) {
      totals[item.category] += item.amount;
    }
    return EXPENSE_CATEGORIES.map((cat) => ({
      category: cat,
      amount: totals[cat],
      percent: totalExpense > 0 ? (totals[cat] / totalExpense) * 100 : 0,
      color: CATEGORY_COLORS[cat],
    }));
  }, [expenses, totalExpense]);

  function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(newAmount);
    if (amt <= 0) return;
    setExpenses((prev) => [
      ...prev,
      {
        id: `exp_${Date.now()}`,
        category: newCategory,
        note: newNote.trim() || newCategory,
        amount: amt,
        date: new Date().toISOString().slice(0, 10),
      },
    ]);
    setNewNote('');
    setNewAmount('');
  }

  function handleSaveSeason() {
    const record: SeasonProfitRecord = {
      id: `season_${Date.now()}`,
      cropName: cropLabel.trim() || 'Farm Crop',
      seasonLabel: new Date().toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      }),
      acreage: 1,
      expenses,
      harvestQtyKg: Math.max(0, Number(harvestQtyKg) || 0),
      sellingPricePerKg: Math.max(0, Number(sellPricePerKg) || 0),
      updatedAt: new Date().toISOString(),
    };
    saveSeasonProfit(record);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B5E20] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{tr('back_to_more')}</span>
      </button>

      <div>
        <h2 className="text-xl font-bold text-gray-900">{tr('calc_title')}</h2>
      </div>

      {/* Profit Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-500">
            {tr('calc_total_expense')}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-gray-900">
            ₹{totalExpense.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-500">
            {tr('calc_gross_revenue')}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#1B5E20]">
            ₹{grossRevenue.toLocaleString('en-IN')}
          </div>
        </div>

        <div
          className={`rounded-2xl border p-4 shadow-xs ${
            netProfit >= 0
              ? 'border-emerald-300 bg-[#E8F5E9]'
              : 'border-red-300 bg-red-50'
          }`}
        >
          <div
            className={`text-xs font-bold uppercase tracking-wide ${
              netProfit >= 0 ? 'text-[#1B5E20]' : 'text-red-800'
            }`}
          >
            {netProfit >= 0 ? tr('calc_net_profit') : tr('calc_net_loss')}
          </div>
          <div
            className={`mt-1 text-2xl font-extrabold ${
              netProfit >= 0 ? 'text-[#1B5E20]' : 'text-red-700'
            }`}
          >
            {netProfit >= 0 ? '+' : '-'}₹
            {Math.abs(netProfit).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Crop & Revenue Inputs */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {tr('calc_crop_label')}
            </label>
            <input
              type="text"
              value={cropLabel}
              onChange={(e) => setCropLabel(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {tr('calc_harvest_qty')}
            </label>
            <input
              type="number"
              min={0}
              value={harvestQtyKg}
              onChange={(e) => setHarvestQtyKg(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {tr('calc_sell_price')}
            </label>
            <input
              type="number"
              min={0}
              value={sellPricePerKg}
              onChange={(e) => setSellPricePerKg(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Visual Breakdown Bar */}
        <div className="pt-2 border-t border-gray-100">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
            {tr('calc_breakdown')}
          </div>
          <div className="h-4 w-full rounded-full bg-gray-100 overflow-hidden flex">
            {breakdownByCategory.map((seg) =>
              seg.percent > 0 ? (
                <div
                  key={seg.category}
                  style={{
                    width: `${seg.percent}%`,
                    backgroundColor: seg.color,
                  }}
                  title={`${seg.category}: ₹${seg.amount.toLocaleString('en-IN')}`}
                />
              ) : null
            )}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-3 text-xs">
            {breakdownByCategory.map((seg) => (
              <div key={seg.category} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="font-semibold text-gray-700">
                  {tr(`cat_${seg.category}` as TranslationKey)}:
                </span>
                <span className="font-bold text-gray-900">
                  ₹{seg.amount.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Add Expense Form + Ledger */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
        <h3 className="text-base font-bold text-gray-900">
          {tr('calc_add_expense')}
        </h3>
        <form
          onSubmit={handleAddExpense}
          className="grid grid-cols-1 sm:grid-cols-4 gap-2.5"
        >
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as ExpenseCategory)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-900 focus:border-[#1B5E20] focus:outline-none"
            aria-label={tr('calc_category')}
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {tr(`cat_${cat}` as TranslationKey)}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder={tr('calc_note')}
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
          />

          <input
            type="number"
            min={1}
            required
            placeholder={tr('calc_amount')}
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
          />

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B5E20] px-4 py-2 text-sm font-bold text-white hover:bg-[#144A18] transition"
          >
            <Plus className="h-4 w-4" />
            <span>{tr('calc_add_expense')}</span>
          </button>
        </form>

        <div className="divide-y divide-gray-100">
          {expenses.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 py-2.5 text-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
                />
                <div className="min-w-0">
                  <div className="font-bold text-gray-900 truncate">
                    {tr(`cat_${item.category}` as TranslationKey)} — {item.note}
                  </div>
                  <div className="text-xs text-gray-500">{item.date}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-bold text-gray-900">
                  ₹{item.amount.toLocaleString('en-IN')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExpenses((prev) => prev.filter((e) => e.id !== item.id))
                  }
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                  aria-label="Delete expense"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleSaveSeason}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1B5E20] bg-[#E8F5E9] px-4 py-2.5 text-sm font-bold text-[#1B5E20] hover:bg-emerald-100 transition"
          >
            <Save className="h-4 w-4" />
            <span>{tr('calc_save_season')}</span>
          </button>
          {savedBanner && (
            <span className="text-xs font-bold text-[#1B5E20]">
              {tr('saved_remind_btn')}
            </span>
          )}
        </div>
      </section>

      {/* Saved Season History */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
        <h3 className="text-base font-bold text-gray-900">
          {tr('calc_season_history')}
        </h3>
        {seasonProfits.length === 0 ? (
          <p className="text-sm text-gray-500">{tr('no_items_found')}</p>
        ) : (
          <div className="space-y-2.5">
            {seasonProfits.map((rec) => {
              const exp = rec.expenses.reduce((s, e) => s + e.amount, 0);
              const rev = rec.harvestQtyKg * rec.sellingPricePerKg;
              const net = rev - exp;
              return (
                <div
                  key={rec.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3.5"
                >
                  <div>
                    <div className="text-sm font-bold text-gray-900">
                      {rec.cropName}{' '}
                      <span className="text-xs font-medium text-gray-500">
                        ({rec.seasonLabel})
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mt-0.5">
                      {tr('calc_total_expense')}: ₹{exp.toLocaleString('en-IN')} •{' '}
                      {tr('calc_gross_revenue')}: ₹{rev.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        net >= 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {net >= 0 ? '+' : '-'}₹{Math.abs(net).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteSeasonProfit(rec.id)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                      aria-label="Delete season record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export function MoreTab() {
  const { moreSubView, setMoreSubView, savedEvents, seasonProfits, tr } = useApp();

  if (moreSubView === 'events') {
    return <EventsView onBack={() => setMoreSubView('menu')} />;
  }

  if (moreSubView === 'calculator') {
    return <ProfitCalculatorView onBack={() => setMoreSubView('menu')} />;
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">{tr('more_title')}</h2>
        <p className="text-sm text-gray-600">{tr('more_subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Link
          href="/crop-doctor"
          className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-5 text-left shadow-xs hover:border-[#1B5E20] transition"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#1B5E20]">
              <Stethoscope className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {tr('crop_doctor_card_title')}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {tr('crop_doctor_card_desc')}
              </p>
              <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-[#1B5E20]">
                {tr('nav_crop_doctor')}
              </span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
        </Link>

        <Link
          href="/community"
          className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-5 text-left shadow-xs hover:border-[#1B5E20] transition"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {tr('community_card_title')}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {tr('community_card_desc')}
              </p>
              <span className="mt-2 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {tr('nav_community')}
              </span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
        </Link>

        <button
          type="button"
          onClick={() => setMoreSubView('events')}
          className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-xs hover:border-[#1B5E20] transition"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#1B5E20]">
              <CalendarDays className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {tr('events_card_title')}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {tr('events_card_desc')}
              </p>
              <span className="mt-2 inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-bold text-gray-700">
                {AGRI_EVENTS.length} • {savedEvents.length} {tr('saved_remind_btn')}
              </span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setMoreSubView('calculator')}
          className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-xs hover:border-[#1B5E20] transition"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
              <Calculator className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {tr('calc_card_title')}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {tr('calc_card_desc')}
              </p>
              <span className="mt-2 inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-bold text-gray-700">
                {seasonProfits.length} {tr('calc_season_history')}
              </span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
        </button>
      </div>
    </div>
  );
}
