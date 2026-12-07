'use client';

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  MapPin,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { MANDI_CROPS, MANDI_MARKETS } from '@/lib/data/mandi';
import { useApp } from '@/components/AppContext';
import type { TranslationKey } from '@/lib/i18n';
import type { MarketId } from '@/lib/types';

function PriceTrendChart({
  points,
  isRising,
}: {
  points: number[];
  isRising: boolean;
}) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = Math.max(1, max - min);
  const width = 240;
  const height = 56;
  const padX = 8;
  const padY = 8;

  const coords = points.map((val, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((val - min) / range) * (height - padY * 2);
    return { x, y, val };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const stroke = isRising ? '#1B5E20' : '#B91C1C';
  const fill = isRising ? '#DCFCE7' : '#FEE2E2';

  const areaPath = `M ${coords[0].x.toFixed(1)},${height - padY} ${coords
    .map((c) => `L ${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(' ')} L ${coords[coords.length - 1].x.toFixed(1)},${height - padY} Z`;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-14 overflow-visible"
        role="img"
        aria-label="7-day price trend"
      >
        <path d={areaPath} fill={fill} opacity={0.55} />
        <polyline
          fill="none"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
        {coords.map((c, idx) => (
          <circle
            key={idx}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? 3.8 : 2.2}
            fill={idx === coords.length - 1 ? stroke : '#FFFFFF'}
            stroke={stroke}
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <div className="flex justify-between text-[10px] font-semibold text-gray-500 mt-0.5 px-1">
        <span>D-6</span>
        <span>D-4</span>
        <span>D-2</span>
        <span className="text-gray-800">Today: ₹{points[points.length - 1]}</span>
      </div>
    </div>
  );
}

export function MandiTab() {
  const { bookmarkedCrops, toggleBookmarkCrop, tr } = useApp();
  const [selectedMarket, setSelectedMarket] = useState<MarketId>('mysuru_bandipalya');
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCropId, setExpandedCropId] = useState<string | null>('tomato');

  const cropsList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const mapped = MANDI_CROPS.map((crop) => {
      const marketEntry =
        crop.markets.find((m) => m.marketId === selectedMarket) ?? crop.markets[0];
      const cropName = tr(crop.nameKey as TranslationKey);
      const isPinned = bookmarkedCrops.includes(crop.id);
      const diff = marketEntry.modalPerQuintal - marketEntry.yesterdayModalPerQuintal;
      const pctChange =
        marketEntry.yesterdayModalPerQuintal > 0
          ? (diff / marketEntry.yesterdayModalPerQuintal) * 100
          : 0;
      return {
        crop,
        cropName,
        marketEntry,
        isPinned,
        pctChange,
      };
    }).filter((item) => {
      if (onlyPinned && !item.isPinned) return false;
      if (!q) return true;
      return (
        item.cropName.toLowerCase().includes(q) ||
        item.crop.id.toLowerCase().includes(q)
      );
    });

    // Pin bookmarked crops to the top
    return mapped.sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [bookmarkedCrops, onlyPinned, searchQuery, selectedMarket, tr]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">{tr('mandi_title')}</h2>
        <p className="text-sm text-gray-600">{tr('mandi_subtitle')}</p>
      </div>

      {/* Market Selector */}
      <div className="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-xs space-y-3">
        <div className="text-xs font-bold uppercase tracking-wide text-gray-500">
          {tr('mandi_select_market')}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {MANDI_MARKETS.map((mkt) => {
            const active = selectedMarket === mkt.id;
            return (
              <button
                key={mkt.id}
                type="button"
                onClick={() => setSelectedMarket(mkt.id)}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                  active
                    ? 'border-[#1B5E20] bg-[#E8F5E9] text-[#1B5E20]'
                    : 'border-gray-200 bg-gray-50 text-gray-800 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="text-sm font-bold truncate">{mkt.name}</span>
                </div>
                <span className="ml-2 text-xs font-semibold opacity-80 shrink-0">
                  {mkt.distanceLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & My Crops Filter */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${tr('mandi_all_crops')}...`}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex rounded-xl border border-gray-200 bg-gray-50 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setOnlyPinned(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                !onlyPinned
                  ? 'bg-[#1B5E20] text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              {tr('mandi_all_crops')}
            </button>
            <button
              type="button"
              onClick={() => setOnlyPinned(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 ${
                onlyPinned
                  ? 'bg-[#1B5E20] text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>
                {tr('mandi_my_crops')} ({bookmarkedCrops.length})
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Crop Price Cards */}
      {cropsList.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm font-medium text-gray-500">
          {tr('no_items_found')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {cropsList.map(({ crop, cropName, marketEntry, isPinned, pctChange }) => {
            const isRising = pctChange >= 0;
            const perKg = (marketEntry.modalPerQuintal / 100).toFixed(2);
            const isExpanded = expandedCropId === crop.id;

            return (
              <article
                key={crop.id}
                className={`rounded-2xl border bg-white p-4 shadow-xs transition ${
                  isPinned ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-gray-900">{cropName}</h3>
                      {isPinned && (
                        <span className="rounded-full bg-[#E8F5E9] px-2 py-0.5 text-[11px] font-bold text-[#1B5E20]">
                          {tr('mandi_pinned_crop')}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {marketEntry.marketName} • {tr('mandi_arrivals')}: {marketEntry.arrivalsTonnes} T
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBookmarkCrop(crop.id)}
                    aria-label={isPinned ? tr('mandi_pinned_crop') : tr('mandi_pin_crop')}
                    className={`rounded-xl border p-2 transition ${
                      isPinned
                        ? 'border-[#1B5E20] bg-[#E8F5E9] text-[#1B5E20]'
                        : 'border-gray-200 bg-gray-50 text-gray-500 hover:text-[#1B5E20]'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isPinned ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Modal Price Highlight + Change Badge */}
                <div className="mt-3 flex items-end justify-between gap-2 rounded-xl bg-gray-50 p-3 border border-gray-100">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-gray-500">
                      {tr('mandi_modal')}
                    </div>
                    <div className="text-2xl font-extrabold text-gray-900">
                      ₹{marketEntry.modalPerQuintal.toLocaleString('en-IN')}
                      <span className="text-xs font-semibold text-gray-500 ml-1">
                        / qtl
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#1B5E20] mt-0.5">
                      ₹{perKg} {tr('mandi_per_kg')}
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                        isRising
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {isRising ? (
                        <TrendingUp className="h-3.5 w-3.5" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isRising ? '+' : ''}
                        {pctChange.toFixed(1)}%
                      </span>
                    </span>
                    <div className="mt-1 text-[11px] text-gray-500">
                      {tr('mandi_vs_yesterday')}
                    </div>
                  </div>
                </div>

                {/* Min / Max */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-gray-100 bg-gray-50/70 px-3 py-2 flex justify-between">
                    <span className="text-gray-500 font-semibold">{tr('mandi_min')}</span>
                    <span className="font-bold text-gray-900">
                      ₹{marketEntry.minPerQuintal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="rounded-lg border border-gray-100 bg-gray-50/70 px-3 py-2 flex justify-between">
                    <span className="text-gray-500 font-semibold">{tr('mandi_max')}</span>
                    <span className="font-bold text-gray-900">
                      ₹{marketEntry.maxPerQuintal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* 7-Day Price Trend Chart */}
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCropId(isExpanded ? null : crop.id)
                    }
                    className="w-full flex items-center justify-between text-xs font-bold text-[#1B5E20] hover:underline"
                  >
                    <span>{tr('mandi_7d_trend')}</span>
                    <span>{isExpanded ? '−' : '+'}</span>
                  </button>

                  {isExpanded && (
                    <div className="mt-2">
                      <PriceTrendChart
                        points={marketEntry.trend7d}
                        isRising={isRising}
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
