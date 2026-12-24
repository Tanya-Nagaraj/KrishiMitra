'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Sprout,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { useAuth } from '@/components/AuthProvider';
import type { MarketListing } from '@/lib/types';

interface MarketTabProps {
  highlightListingId?: string;
  initialSearchQuery?: string;
}

export function MarketTab({
  highlightListingId,
  initialSearchQuery,
}: MarketTabProps = {}) {
  const {
    listings,
    addListing,
    removeListing,
    orders,
    placeOrder,
    confirmOrder,
    tr,
  } = useApp();
  const { user } = useAuth();
  const isConsumer = user?.role === 'consumer';

  const [mode, setMode] = useState<'buyer' | 'farmer'>('buyer');
  const [cropFilter, setCropFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>(
    initialSearchQuery ?? ''
  );
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(
    null
  );
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  // Effective mode: consumers are strictly locked to buyer mode
  const effectiveMode: 'buyer' | 'farmer' = isConsumer ? 'buyer' : mode;

  // Apply URL query param ?highlight=<id>
  useEffect(() => {
    if (!highlightListingId) return;
    setMode('buyer');
    setCropFilter('ALL');
    setSearchQuery('');
    setActiveHighlightId(highlightListingId);

    const scrollTimer = window.setTimeout(() => {
      const el = cardRefs.current[highlightListingId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);

    const clearTimer = window.setTimeout(() => {
      setActiveHighlightId((curr) =>
        curr === highlightListingId ? null : curr
      );
    }, 4500);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightListingId]);

  // Apply URL query param ?search=<cropName>
  useEffect(() => {
    if (typeof initialSearchQuery !== 'string') return;
    if (highlightListingId) return;
    setMode('buyer');
    setCropFilter('ALL');
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery, highlightListingId]);

  // Farmer Mode form state
  const [cropName, setCropName] = useState('Tomato');
  const [variety, setVariety] = useState('Nati (Local)');
  const [quantityKg, setQuantityKg] = useState('250');
  const [pricePerKg, setPricePerKg] = useState('28');
  const [harvestDate, setHarvestDate] = useState('2026-12-07');
  const [village, setVillage] = useState('Varuna, Mysuru');
  const [farmerName, setFarmerName] = useState('Mahesh Gowda');
  const [formNotice, setFormNotice] = useState('');

  // Buyer Order Modal state
  const [selectedListing, setSelectedListing] = useState<MarketListing | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerPhoneError, setBuyerPhoneError] = useState('');
  const [orderQty, setOrderQty] = useState('25');
  const [pickupNote, setPickupNote] = useState('');
  const [orderBanner, setOrderBanner] = useState('');

  const availableCropFilters = useMemo(() => {
    const names = Array.from(new Set(listings.map((l) => l.cropName)));
    return ['ALL', ...names];
  }, [listings]);

  const filteredBuyerListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (item.quantityKg <= 0) return false;
      if (cropFilter !== 'ALL' && item.cropName !== cropFilter) return false;
      if (q) {
        const haystack =
          `${item.cropName} ${item.variety} ${item.village} ${item.district} ${item.farmerName} ${item.qualityGrade}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [cropFilter, listings, searchQuery]);

  const ownListings = useMemo(
    () => listings.filter((l) => l.isOwnListing),
    [listings]
  );

  function handlePublishListing(e: React.FormEvent) {
    e.preventDefault();
    const qty = Number(quantityKg);
    const price = Number(pricePerKg);
    if (!cropName.trim() || !village.trim() || !farmerName.trim() || qty <= 0 || price <= 0) {
      return;
    }

    addListing({
      cropName: cropName.trim(),
      variety: variety.trim() || 'Farm Fresh',
      quantityKg: qty,
      pricePerKg: price,
      harvestDate,
      village: village.trim(),
      district: 'Mysuru',
      farmerName: farmerName.trim(),
      qualityGrade: 'Farm Fresh',
    });

    setFormNotice(`${cropName.trim()} (${qty} kg)`);
    setQuantityKg('200');
    setTimeout(() => setFormNotice(''), 3000);
  }

  function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedListing) return;
    const qty = Math.min(selectedListing.quantityKg, Math.max(1, Number(orderQty) || 1));
    if (!buyerName.trim()) return;
    if (!/^\d{10}$/.test(buyerPhone)) {
      setBuyerPhoneError('Please enter a valid 10-digit phone number.');
      return;
    }
    setBuyerPhoneError('');

    placeOrder({
      listingId: selectedListing.id,
      cropName: selectedListing.cropName,
      farmerName: selectedListing.farmerName,
      village: selectedListing.village,
      quantityKg: qty,
      pricePerKg: selectedListing.pricePerKg,
      buyerName: buyerName.trim(),
      buyerPhone,
      pickupNote: pickupNote.trim() || 'Direct farm pickup',
    });

    setOrderBanner(`${selectedListing.cropName} (${qty} kg)`);
    setSelectedListing(null);
    setBuyerName('');
    setBuyerPhone('');
    setBuyerPhoneError('');
    setPickupNote('');
    setTimeout(() => setOrderBanner(''), 3500);
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">{tr('market_title')}</h2>
        <p className="text-sm text-gray-600">{tr('market_subtitle')}</p>
      </div>

      {/* Mode Switcher (Farmer accounts only) */}
      {!isConsumer && (
        <div className="grid grid-cols-2 rounded-2xl border border-gray-200 bg-white p-1.5 shadow-xs">
          <button
            type="button"
            onClick={() => setMode('buyer')}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition ${
              mode === 'buyer'
                ? 'bg-[#1B5E20] text-white shadow-xs'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span className="truncate">{tr('mode_buyer')}</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('farmer')}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition ${
              mode === 'farmer'
                ? 'bg-[#1B5E20] text-white shadow-xs'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Sprout className="h-4 w-4 shrink-0" />
            <span className="truncate">{tr('mode_farmer')}</span>
          </button>
        </div>
      )}

      {orderBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-[#E8F5E9] px-4 py-3 text-sm font-bold text-[#1B5E20]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            {tr('order_requested_badge')}: {orderBanner}
          </span>
        </div>
      )}

      {effectiveMode === 'buyer' ? (
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search crops, varieties, villages, or farmers..."
              aria-label="Search produce listings"
              className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-9 py-2.5 text-sm text-gray-900 shadow-xs focus:border-[#1B5E20] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Crop Filter Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {availableCropFilters.map((crop) => {
              const active = cropFilter === crop;
              return (
                <button
                  key={crop}
                  type="button"
                  onClick={() => setCropFilter(crop)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-[#1B5E20] bg-[#1B5E20] text-white'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-emerald-300'
                  }`}
                >
                  {crop === 'ALL' ? tr('buyer_filter_all') : crop}
                </button>
              );
            })}
          </div>

          {filteredBuyerListings.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
              {tr('no_items_found')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredBuyerListings.map((item) => {
                const isHighlighted = activeHighlightId === item.id;
                return (
                <article
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[item.id] = el;
                  }}
                  className={`rounded-2xl border p-4 shadow-xs flex flex-col justify-between transition-all duration-300 ${
                    isHighlighted
                      ? 'border-[#1B5E20] bg-[#E8F5E9]/40 ring-4 ring-[#1B5E20]/30'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded-full bg-[#E8F5E9] px-2.5 py-0.5 text-[11px] font-bold text-[#1B5E20]">
                          {item.qualityGrade}
                        </span>
                        <h3 className="mt-1.5 text-lg font-bold text-gray-900">
                          {item.cropName}
                        </h3>
                        <p className="text-xs font-medium text-gray-500">
                          {item.variety}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-extrabold text-[#1B5E20]">
                          ₹{item.pricePerKg}
                        </div>
                        <div className="text-[11px] font-semibold text-gray-500">
                          {tr('mandi_per_kg')}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-gray-700 bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-[#1B5E20] shrink-0" />
                        <span className="font-semibold">{item.farmerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[#1B5E20] shrink-0" />
                        <span>
                          {item.village}, {item.district}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="flex items-center gap-1.5">
                          <Package className="h-3.5 w-3.5 text-gray-500" />
                          <span>
                            {tr('available_stock')}: <strong>{item.quantityKg} kg</strong>
                          </span>
                        </span>
                        <span className="flex items-center gap-1 text-gray-500">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{item.harvestDate}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedListing(item);
                      setOrderQty(String(Math.min(25, item.quantityKg)));
                      if (user) {
                        setBuyerName((prev) => prev || user.name);
                        setBuyerPhone((prev) => prev || user.phone);
                      }
                      setBuyerPhoneError('');
                    }}
                    className="mt-3.5 w-full rounded-xl bg-[#1B5E20] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#144A18] transition"
                  >
                    {tr('buyer_place_order_btn')}
                  </button>
                </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Farmer New Produce Form */}
          <form
            onSubmit={handlePublishListing}
            className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5"
          >
            <div className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-[#1B5E20]" />
              <h3 className="text-base font-bold text-gray-900">
                {tr('farmer_new_listing')}
              </h3>
            </div>

            {formNotice && (
              <div className="rounded-xl border border-emerald-200 bg-[#E8F5E9] px-3.5 py-2 text-xs font-bold text-[#1B5E20]">
                {formNotice} — {tr('publish_listing_btn')}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('farmer_crop_name')}
                </label>
                <input
                  type="text"
                  required
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('farmer_variety')}
                </label>
                <input
                  type="text"
                  value={variety}
                  onChange={(e) => setVariety(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('farmer_qty_kg')}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={quantityKg}
                  onChange={(e) => setQuantityKg(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('farmer_price_kg')}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={pricePerKg}
                  onChange={(e) => setPricePerKg(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('farmer_harvest_date')}
                </label>
                <input
                  type="date"
                  required
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('farmer_village')}
                </label>
                <input
                  type="text"
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('farmer_name')}
                </label>
                <input
                  type="text"
                  required
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#144A18] transition"
            >
              {tr('publish_listing_btn')}
            </button>
          </form>

          {/* My Active Listings */}
          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
            <h3 className="text-base font-bold text-gray-900">
              {tr('my_listings_title')} ({ownListings.length})
            </h3>
            {ownListings.length === 0 ? (
              <p className="text-sm text-gray-500">{tr('no_items_found')}</p>
            ) : (
              <div className="space-y-2.5">
                {ownListings.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-gray-900 truncate">
                        {item.cropName} ({item.variety})
                      </div>
                      <div className="text-xs text-gray-600">
                        {item.quantityKg} kg • ₹{item.pricePerKg}/kg • {item.village}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeListing(item.id)}
                      className="rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition shrink-0"
                      aria-label="Remove listing"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Incoming Orders */}
          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
            <h3 className="text-base font-bold text-gray-900">
              {tr('incoming_orders_title')} ({orders.length})
            </h3>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-500">{tr('no_items_found')}</p>
            ) : (
              <div className="space-y-2.5">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">
                          {order.cropName} • {order.quantityKg} kg
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            order.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.status === 'confirmed'
                            ? tr('order_confirmed_badge')
                            : tr('order_requested_badge')}
                        </span>
                      </div>
                      <div className="text-xs text-gray-700 mt-1">
                        {order.buyerName} ({order.buyerPhone}) • ₹
                        {order.totalAmount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {order.pickupNote}
                      </div>
                    </div>

                    {order.status === 'requested' && (
                      <button
                        type="button"
                        onClick={() => confirmOrder(order.id)}
                        className="rounded-xl bg-[#1B5E20] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#144A18] transition shrink-0"
                      >
                        {tr('mark_confirmed_btn')}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Buyer Order Request Modal */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleOrderSubmit}
            noValidate
            className="w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between bg-[#1B5E20] px-5 py-4 text-white">
              <div>
                <h3 className="text-base font-bold">
                  {tr('buyer_order_modal_title')}
                </h3>
                <p className="text-xs text-emerald-100">
                  {selectedListing.cropName} • ₹{selectedListing.pricePerKg}/kg •{' '}
                  {selectedListing.farmerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedListing(null);
                  setBuyerPhoneError('');
                }}
                className="rounded-lg p-1 text-emerald-100 hover:bg-white/15"
                aria-label={tr('close_btn')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('buyer_name_label')}
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-bold text-gray-700">
                    {tr('buyer_phone_label')}
                  </label>
                  <span
                    className={`text-[11px] font-semibold ${
                      buyerPhone.length === 10
                        ? 'text-[#1B5E20]'
                        : buyerPhone.length > 0
                          ? 'text-amber-700'
                          : 'text-gray-400'
                    }`}
                  >
                    {buyerPhone.length}/10 digits
                  </span>
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  required
                  placeholder="10-digit mobile number"
                  value={buyerPhone}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setBuyerPhone(digits);
                    if (buyerPhoneError && /^\d{10}$/.test(digits)) {
                      setBuyerPhoneError('');
                    }
                  }}
                  className={`w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:bg-white focus:outline-none ${
                    buyerPhoneError
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                      : 'border-gray-200 bg-gray-50 focus:border-[#1B5E20]'
                  }`}
                />
                {buyerPhoneError && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{buyerPhoneError}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('buyer_qty_label')} (max {selectedListing.quantityKg} kg)
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedListing.quantityKg}
                  required
                  value={orderQty}
                  onChange={(e) => setOrderQty(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {tr('buyer_pickup_note')}
                </label>
                <input
                  type="text"
                  value={pickupNote}
                  onChange={(e) => setPickupNote(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="rounded-xl bg-[#E8F5E9] px-3.5 py-2.5 flex justify-between text-sm font-bold text-[#1B5E20]">
                <span>{tr('calc_gross_revenue')}</span>
                <span>
                  ₹
                  {(
                    (Number(orderQty) || 0) * selectedListing.pricePerKg
                  ).toLocaleString('en-IN')}
                </span>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#1B5E20] px-4 py-3 text-sm font-bold text-white hover:bg-[#144A18] transition"
              >
                {tr('submit_order_btn')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
