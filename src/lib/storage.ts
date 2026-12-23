import type {
  ActiveLocation,
  DistrictId,
  LanguageCode,
  MarketListing,
  MarketOrder,
  SeasonProfitRecord,
} from '@/lib/types';
import { INITIAL_LISTINGS, INITIAL_ORDERS } from '@/lib/data/marketplace';

export const STORAGE_KEYS = {
  language: 'km360_language',
  languagePicked: 'km360_language_picked',
  district: 'km360_district',
  activeLocation: 'km360_active_location',
  bookmarkedCrops: 'km360_bookmarked_crops',
  listings: 'km360_market_listings',
  orders: 'km360_market_orders',
  savedEvents: 'km360_saved_events',
  seasonProfits: 'km360_season_profits',
  communityPosts: 'km360_community_posts',
  soilType: 'km360_soil_type',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-browsing storage errors gracefully
  }
}

export const DEFAULT_LANGUAGE: LanguageCode = 'en';
export const DEFAULT_DISTRICT: DistrictId = 'mysuru';
export const DEFAULT_ACTIVE_LOCATION: ActiveLocation = {
  name: 'Mysuru',
  lat: 12.2958,
  lon: 76.6394,
  isGps: false,
  districtId: 'mysuru',
};
export const DEFAULT_BOOKMARKED_CROPS: string[] = ['tomato', 'ragi'];
export const DEFAULT_SAVED_EVENTS: string[] = ['evt_mysuru_krishi_mela'];

export const INITIAL_SEASON_RECORDS: SeasonProfitRecord[] = [
  {
    id: 'season_tomato_kharif',
    cropName: 'Tomato (1 Acre)',
    seasonLabel: 'Kharif 2026',
    acreage: 1,
    expenses: [
      { id: 'exp_1', category: 'Seeds', note: 'Hybrid seedlings (6,000 plants)', amount: 7200, date: '2026-07-10' },
      { id: 'exp_2', category: 'Labor', note: 'Transplanting, staking & weeding', amount: 14500, date: '2026-08-02' },
      { id: 'exp_3', category: 'Irrigation', note: 'Drip lateral maintenance & power', amount: 3400, date: '2026-08-20' },
      { id: 'exp_4', category: 'Transport', note: 'Crates to Bandipalya APMC', amount: 4800, date: '2026-09-25' },
      { id: 'exp_5', category: 'Misc', note: 'Staking poles & twine', amount: 3600, date: '2026-07-24' },
    ],
    harvestQtyKg: 4200,
    sellingPricePerKg: 23,
    updatedAt: '2026-10-15T12:00:00.000Z',
  },
];

export function getInitialListings(): MarketListing[] {
  return INITIAL_LISTINGS;
}

export function getInitialOrders(): MarketOrder[] {
  return INITIAL_ORDERS;
}
