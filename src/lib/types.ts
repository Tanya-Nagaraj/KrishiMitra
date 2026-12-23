export type LanguageCode =
  | 'en'
  | 'kn'
  | 'hi'
  | 'mr'
  | 'te'
  | 'ta'
  | 'gu'
  | 'pa'
  | 'bn'
  | 'or';

export type DistrictId =
  | 'mysuru'
  | 'mandya'
  | 'bengaluru_rural'
  | 'belagavi'
  | 'hubballi';

export type TabId = 'home' | 'mandi' | 'schemes' | 'market' | 'more';

export type MoreSubView = 'menu' | 'events' | 'calculator';

export type WeatherCondition =
  | 'sunny'
  | 'partly_cloudy'
  | 'cloudy'
  | 'fog'
  | 'light_rain'
  | 'heavy_rain'
  | 'thunderstorm'
  | 'breezy';

export interface ActiveLocation {
  name: string;
  lat: number;
  lon: number;
  isGps: boolean;
  accuracy?: number;
  districtId?: DistrictId;
}

export interface HourlyForecast {
  time: string;
  tempC: number;
  rainProb: number;
  condition: WeatherCondition;
}

export interface DailyForecast {
  dayKey: string;
  dateLabel: string;
  minC: number;
  maxC: number;
  rainProb: number;
  condition: WeatherCondition;
}

export interface DistrictWeather {
  id: DistrictId;
  name: string;
  state: string;
  lat?: number;
  lon?: number;
  isLive?: boolean;
  isDay?: boolean;
  cloudCover?: number;
  windGustsKmh?: number;
  tempC: number;
  feelsLikeC: number;
  condition: WeatherCondition;
  humidity: number;
  windKmh: number;
  rainProb: number;
  soilMoistureLabel: string;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}

export type MarketId = 'mysuru_bandipalya' | 'mandya_apmc' | 'nanjangud';

export interface MarketPriceEntry {
  marketId: MarketId;
  marketName: string;
  modalPerQuintal: number;
  minPerQuintal: number;
  maxPerQuintal: number;
  yesterdayModalPerQuintal: number;
  arrivalsTonnes: number;
  trend7d: number[];
}

export interface MandiCrop {
  id: string;
  nameKey: string;
  category: 'vegetable' | 'grain' | 'spice';
  unit: 'quintal';
  markets: MarketPriceEntry[];
}

export interface UrgentAlert {
  id: string;
  severity: 'urgent' | 'warning';
  titleKey: string;
  deadlineText: string;
  schemeId: string;
}

export type SchemeCategory = 'income' | 'insurance' | 'subsidy' | 'credit' | 'education';

export interface GovScheme {
  id: string;
  code: string;
  name: string;
  shortTagline: string;
  category: SchemeCategory;
  stateScope: 'All India' | 'Karnataka';
  eligibleCategories: Array<'all' | 'small_marginal' | 'sc_st' | 'women'>;
  maxLandAcres: number | null;
  benefitSummary: string;
  eligibilityPoints: string[];
  benefitsPoints: string[];
  requiredDocuments: string[];
  deadline: string;
  officialPortal: string;
}

export interface MarketListing {
  id: string;
  cropName: string;
  variety: string;
  quantityKg: number;
  pricePerKg: number;
  harvestDate: string;
  village: string;
  district: string;
  farmerName: string;
  qualityGrade: 'Grade A' | 'Farm Fresh' | 'Organic';
  createdAt: string;
  isOwnListing?: boolean;
}

export interface MarketOrder {
  id: string;
  listingId: string;
  cropName: string;
  farmerName: string;
  village: string;
  quantityKg: number;
  pricePerKg: number;
  totalAmount: number;
  buyerName: string;
  buyerPhone: string;
  pickupNote: string;
  status: 'requested' | 'confirmed' | 'completed';
  createdAt: string;
}

export interface AgriEvent {
  id: string;
  title: string;
  date: string;
  timeRange: string;
  venue: string;
  district: string;
  organizer: string;
  focusTags: string[];
  description: string;
  entryType: string;
}

export type ExpenseCategory =
  | 'Seeds'
  | 'Labor'
  | 'Irrigation'
  | 'Transport'
  | 'Misc';

export interface ExpenseItem {
  id: string;
  category: ExpenseCategory;
  note: string;
  amount: number;
  date: string;
}

export interface SeasonProfitRecord {
  id: string;
  cropName: string;
  seasonLabel: string;
  acreage: number;
  expenses: ExpenseItem[];
  harvestQtyKg: number;
  sellingPricePerKg: number;
  updatedAt: string;
}

export interface AdvisoryResponse {
  summary: string;
  irrigationTip: string;
  sowingTip: string;
  sprayingTip: string;
  source: 'gemini' | 'localized';
}

export interface SchemeGuideResponse {
  steps: string[];
  tips: string;
  helpline: string;
  source: 'gemini' | 'localized';
}
