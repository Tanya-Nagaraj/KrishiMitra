'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { t, type TranslationKey } from '@/lib/i18n';
import {
  DEFAULT_ACTIVE_LOCATION,
  DEFAULT_BOOKMARKED_CROPS,
  DEFAULT_DISTRICT,
  DEFAULT_LANGUAGE,
  DEFAULT_SAVED_EVENTS,
  getInitialListings,
  getInitialOrders,
  INITIAL_SEASON_RECORDS,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '@/lib/storage';
import {
  DISTRICT_COORDS,
  fetchLiveWeather,
  WEATHER_BY_DISTRICT,
} from '@/lib/data/weather';
import { DEFAULT_SOIL_BY_DISTRICT } from '@/lib/data/soil';
import type {
  ActiveLocation,
  CommunityDraft,
  DistrictId,
  DistrictWeather,
  LanguageCode,
  MarketListing,
  MarketOrder,
  MoreSubView,
  SeasonProfitRecord,
  SoilType,
  TabId,
} from '@/lib/types';

interface AppContextValue {
  mounted: boolean;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  showLangModal: boolean;
  setShowLangModal: (open: boolean) => void;
  district: DistrictId;
  setDistrict: (district: DistrictId) => void;
  activeLocation: ActiveLocation;
  setActiveLocation: (location: ActiveLocation) => void;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  moreSubView: MoreSubView;
  setMoreSubView: (view: MoreSubView) => void;
  selectedSchemeId: string | null;
  setSelectedSchemeId: (id: string | null) => void;
  bookmarkedCrops: string[];
  toggleBookmarkCrop: (cropId: string) => void;
  listings: MarketListing[];
  addListing: (listing: Omit<MarketListing, 'id' | 'createdAt' | 'isOwnListing'>) => void;
  removeListing: (listingId: string) => void;
  orders: MarketOrder[];
  placeOrder: (order: Omit<MarketOrder, 'id' | 'createdAt' | 'status' | 'totalAmount'>) => void;
  confirmOrder: (orderId: string) => void;
  savedEvents: string[];
  toggleSavedEvent: (eventId: string) => void;
  seasonProfits: SeasonProfitRecord[];
  saveSeasonProfit: (record: SeasonProfitRecord) => void;
  deleteSeasonProfit: (recordId: string) => void;
  currentWeather: DistrictWeather;
  soilType: SoilType;
  setSoilType: (soil: SoilType) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  assistantPrefill: string;
  setAssistantPrefill: (prompt: string) => void;
  openAssistantWithPrompt: (prompt: string) => void;
  communityDraft: CommunityDraft | null;
  setCommunityDraft: (draft: CommunityDraft | null) => void;
  tr: (key: TranslationKey) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [language, setLanguageState] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const [showLangModal, setShowLangModal] = useState(false);
  const [district, setDistrictState] = useState<DistrictId>(DEFAULT_DISTRICT);
  const [activeLocation, setActiveLocationState] = useState<ActiveLocation>(
    DEFAULT_ACTIVE_LOCATION
  );
  const [activeTab, setActiveTabState] = useState<TabId>('home');
  const [moreSubView, setMoreSubView] = useState<MoreSubView>('menu');
  const [selectedSchemeId, setSelectedSchemeId] = useState<string | null>(null);

  const [bookmarkedCrops, setBookmarkedCrops] = useState<string[]>(DEFAULT_BOOKMARKED_CROPS);
  const [listings, setListings] = useState<MarketListing[]>(getInitialListings);
  const [orders, setOrders] = useState<MarketOrder[]>(getInitialOrders);
  const [savedEvents, setSavedEvents] = useState<string[]>(DEFAULT_SAVED_EVENTS);
  const [seasonProfits, setSeasonProfits] = useState<SeasonProfitRecord[]>(INITIAL_SEASON_RECORDS);
  const [soilType, setSoilTypeState] = useState<SoilType>(
    DEFAULT_SOIL_BY_DISTRICT[DEFAULT_DISTRICT]
  );
  const [liveWeatherState, setLiveWeatherState] = useState<{
    key: string;
    data: DistrictWeather;
  } | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantPrefill, setAssistantPrefill] = useState('');
  const [communityDraft, setCommunityDraft] = useState<CommunityDraft | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedLang = readStorage<LanguageCode>(STORAGE_KEYS.language, DEFAULT_LANGUAGE);
      const hasPickedLang = readStorage<boolean>(STORAGE_KEYS.languagePicked, false);
      const savedDistrict = readStorage<DistrictId>(STORAGE_KEYS.district, DEFAULT_DISTRICT);
      const savedLocation = readStorage<ActiveLocation | null>(
        STORAGE_KEYS.activeLocation,
        null
      );
      const savedCrops = readStorage<string[]>(STORAGE_KEYS.bookmarkedCrops, DEFAULT_BOOKMARKED_CROPS);
      const savedListings = readStorage<MarketListing[]>(STORAGE_KEYS.listings, getInitialListings());
      const savedOrders = readStorage<MarketOrder[]>(STORAGE_KEYS.orders, getInitialOrders());
      const savedEventIds = readStorage<string[]>(STORAGE_KEYS.savedEvents, DEFAULT_SAVED_EVENTS);
      const savedSeasons = readStorage<SeasonProfitRecord[]>(
        STORAGE_KEYS.seasonProfits,
        INITIAL_SEASON_RECORDS
      );

      setLanguageState(savedLang);
      const validDistrict: DistrictId =
        savedDistrict && WEATHER_BY_DISTRICT[savedDistrict]
          ? savedDistrict
          : DEFAULT_DISTRICT;

      if (savedLocation && savedLocation.isGps) {
        const hasAccurateGps =
          typeof savedLocation.accuracy === 'number' &&
          Number.isFinite(savedLocation.accuracy) &&
          savedLocation.accuracy <= 5000;

        if (hasAccurateGps) {
          setDistrictState(validDistrict);
          setActiveLocationState(savedLocation);
        } else {
          setDistrictState(DEFAULT_DISTRICT);
          setActiveLocationState(DEFAULT_ACTIVE_LOCATION);
          writeStorage(STORAGE_KEYS.district, DEFAULT_DISTRICT);
          writeStorage(STORAGE_KEYS.activeLocation, DEFAULT_ACTIVE_LOCATION);
        }
      } else if (savedLocation && !savedLocation.isGps) {
        const locDistrict =
          savedLocation.districtId && WEATHER_BY_DISTRICT[savedLocation.districtId]
            ? savedLocation.districtId
            : validDistrict;
        setDistrictState(locDistrict);
        setActiveLocationState({
          ...savedLocation,
          districtId: locDistrict,
        });
      } else {
        setDistrictState(validDistrict);
        const coords = DISTRICT_COORDS[validDistrict];
        const fallbackWeather = WEATHER_BY_DISTRICT[validDistrict];
        setActiveLocationState({
          name: fallbackWeather.name,
          lat: coords.lat,
          lon: coords.lon,
          isGps: false,
          districtId: validDistrict,
        });
      }
      setBookmarkedCrops(savedCrops);
      setListings(savedListings);
      setOrders(savedOrders);
      setSavedEvents(savedEventIds);
      setSeasonProfits(savedSeasons);
      const savedSoil = readStorage<SoilType | null>(STORAGE_KEYS.soilType, null);
      if (savedSoil) {
        setSoilTypeState(savedSoil);
      }
      if (!hasPickedLang) {
        setShowLangModal(true);
      }
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    writeStorage(STORAGE_KEYS.language, lang);
    writeStorage(STORAGE_KEYS.languagePicked, true);
  }, []);

  const setDistrict = useCallback((nextDistrict: DistrictId) => {
    setDistrictState(nextDistrict);
    writeStorage(STORAGE_KEYS.district, nextDistrict);
    const coords = DISTRICT_COORDS[nextDistrict];
    const nextLocation: ActiveLocation = {
      name: WEATHER_BY_DISTRICT[nextDistrict].name,
      lat: coords.lat,
      lon: coords.lon,
      isGps: false,
      districtId: nextDistrict,
    };
    setActiveLocationState(nextLocation);
    writeStorage(STORAGE_KEYS.activeLocation, nextLocation);
  }, []);

  const setActiveLocation = useCallback((location: ActiveLocation) => {
    if (
      location.isGps &&
      (typeof location.accuracy !== 'number' ||
        !Number.isFinite(location.accuracy) ||
        location.accuracy > 5000)
    ) {
      return;
    }
    setActiveLocationState(location);
    writeStorage(STORAGE_KEYS.activeLocation, location);
    if (location.districtId) {
      setDistrictState(location.districtId);
      writeStorage(STORAGE_KEYS.district, location.districtId);
    }
  }, []);

  const setActiveTab = useCallback((tab: TabId) => {
    setActiveTabState(tab);
    if (tab === 'more') {
      setMoreSubView('menu');
    }
  }, []);

  const toggleBookmarkCrop = useCallback((cropId: string) => {
    setBookmarkedCrops((prev) => {
      const next = prev.includes(cropId)
        ? prev.filter((id) => id !== cropId)
        : [cropId, ...prev];
      writeStorage(STORAGE_KEYS.bookmarkedCrops, next);
      return next;
    });
  }, []);

  const addListing = useCallback(
    (input: Omit<MarketListing, 'id' | 'createdAt' | 'isOwnListing'>) => {
      const newListing: MarketListing = {
        ...input,
        id: `lst_${Date.now()}`,
        createdAt: new Date().toISOString(),
        isOwnListing: true,
      };
      setListings((prev) => {
        const next = [newListing, ...prev];
        writeStorage(STORAGE_KEYS.listings, next);
        return next;
      });
    },
    []
  );

  const removeListing = useCallback((listingId: string) => {
    setListings((prev) => {
      const next = prev.filter((item) => item.id !== listingId);
      writeStorage(STORAGE_KEYS.listings, next);
      return next;
    });
  }, []);

  const placeOrder = useCallback(
    (input: Omit<MarketOrder, 'id' | 'createdAt' | 'status' | 'totalAmount'>) => {
      const newOrder: MarketOrder = {
        ...input,
        id: `ord_${Date.now()}`,
        totalAmount: Math.round(input.quantityKg * input.pricePerKg),
        status: 'requested',
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => {
        const next = [newOrder, ...prev];
        writeStorage(STORAGE_KEYS.orders, next);
        return next;
      });
      setListings((prev) => {
        const next = prev.map((item) =>
          item.id === input.listingId
            ? { ...item, quantityKg: Math.max(0, item.quantityKg - input.quantityKg) }
            : item
        );
        writeStorage(STORAGE_KEYS.listings, next);
        return next;
      });
    },
    []
  );

  const confirmOrder = useCallback((orderId: string) => {
    setOrders((prev) => {
      const next = prev.map((order) =>
        order.id === orderId ? { ...order, status: 'confirmed' as const } : order
      );
      writeStorage(STORAGE_KEYS.orders, next);
      return next;
    });
  }, []);

  const toggleSavedEvent = useCallback((eventId: string) => {
    setSavedEvents((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      writeStorage(STORAGE_KEYS.savedEvents, next);
      return next;
    });
  }, []);

  const saveSeasonProfit = useCallback((record: SeasonProfitRecord) => {
    setSeasonProfits((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      const next = exists
        ? prev.map((r) => (r.id === record.id ? record : r))
        : [record, ...prev];
      writeStorage(STORAGE_KEYS.seasonProfits, next);
      return next;
    });
  }, []);

  const deleteSeasonProfit = useCallback((recordId: string) => {
    setSeasonProfits((prev) => {
      const next = prev.filter((r) => r.id !== recordId);
      writeStorage(STORAGE_KEYS.seasonProfits, next);
      return next;
    });
  }, []);

  const locationKey = `${activeLocation.lat.toFixed(4)},${activeLocation.lon.toFixed(4)}:${activeLocation.name}`;
  const fallbackWeather = WEATHER_BY_DISTRICT[activeLocation.districtId ?? district];

  const currentWeather: DistrictWeather = useMemo(() => {
    if (liveWeatherState?.key === locationKey) {
      return liveWeatherState.data;
    }
    return {
      ...fallbackWeather,
      name: activeLocation.isGps ? activeLocation.name : fallbackWeather.name,
      lat: activeLocation.lat,
      lon: activeLocation.lon,
      isLive: false,
    };
  }, [activeLocation, fallbackWeather, liveWeatherState, locationKey]);

  useEffect(() => {
    if (!mounted) return;
    let active = true;
    const targetName = activeLocation.isGps
      ? activeLocation.name
      : fallbackWeather.name;
    const targetState = activeLocation.isGps ? 'India' : fallbackWeather.state;

    fetchLiveWeather(activeLocation.lat, activeLocation.lon, {
      districtId: activeLocation.districtId ?? district,
      locationName: targetName,
      state: targetState,
    }).then((result) => {
      if (active) {
        setLiveWeatherState({ key: locationKey, data: result });
      }
    });

    return () => {
      active = false;
    };
  }, [
    mounted,
    activeLocation.lat,
    activeLocation.lon,
    activeLocation.isGps,
    activeLocation.name,
    activeLocation.districtId,
    district,
    fallbackWeather.name,
    fallbackWeather.state,
    locationKey,
  ]);

  const setSoilType = useCallback((soil: SoilType) => {
    setSoilTypeState(soil);
    writeStorage(STORAGE_KEYS.soilType, soil);
  }, []);

  const openAssistantWithPrompt = useCallback((prompt: string) => {
    setAssistantPrefill(prompt);
    setAssistantOpen(true);
  }, []);

  const tr = useCallback(
    (key: TranslationKey) => t(language, key),
    [language]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      mounted,
      language,
      setLanguage,
      showLangModal,
      setShowLangModal,
      district,
      setDistrict,
      activeLocation,
      setActiveLocation,
      activeTab,
      setActiveTab,
      moreSubView,
      setMoreSubView,
      selectedSchemeId,
      setSelectedSchemeId,
      bookmarkedCrops,
      toggleBookmarkCrop,
      listings,
      addListing,
      removeListing,
      orders,
      placeOrder,
      confirmOrder,
      savedEvents,
      toggleSavedEvent,
      seasonProfits,
      saveSeasonProfit,
      deleteSeasonProfit,
      currentWeather,
      soilType,
      setSoilType,
      assistantOpen,
      setAssistantOpen,
      assistantPrefill,
      setAssistantPrefill,
      openAssistantWithPrompt,
      communityDraft,
      setCommunityDraft,
      tr,
    }),
    [
      mounted,
      language,
      setLanguage,
      showLangModal,
      district,
      setDistrict,
      activeLocation,
      setActiveLocation,
      activeTab,
      setActiveTab,
      moreSubView,
      selectedSchemeId,
      bookmarkedCrops,
      toggleBookmarkCrop,
      listings,
      addListing,
      removeListing,
      orders,
      placeOrder,
      confirmOrder,
      savedEvents,
      toggleSavedEvent,
      seasonProfits,
      saveSeasonProfit,
      deleteSeasonProfit,
      currentWeather,
      soilType,
      setSoilType,
      assistantOpen,
      assistantPrefill,
      openAssistantWithPrompt,
      communityDraft,
      tr,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
