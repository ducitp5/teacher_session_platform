import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_NATIF_STATE } from '../data/initialData';
import {
  ApartmentUnit,
  AppRoute,
  BackgroundSettings,
  BookingInquiry,
  CafeSettings,
  DrinkItem,
  GalleryImages,
  InquiryStatus,
  Language,
  NatifState,
  UnitRates,
  UnitStatus,
  UnitType,
} from '../types/natif';

const STORAGE_KEY = 'natif_hangbun_state_v1';

interface NatifContextValue {
  state: NatifState;
  lang: Language;
  setLang: (lang: Language) => void;
  route: AppRoute;
  selectedUnitType: UnitType;
  navigate: (route: AppRoute, unitType?: UnitType, sectionId?: string) => void;
  setSelectedUnitType: (type: UnitType) => void;
  updateRates: (type: UnitType, rates: UnitRates) => void;
  updateUnitStatus: (unitId: string, status: UnitStatus) => void;
  updateUnitNote: (unitId: string, note: string) => void;
  updateCafeSettings: (cafe: CafeSettings) => void;
  updateMenuItem: (itemId: string, patch: Partial<DrinkItem>) => void;
  addMenuItem: () => void;
  removeMenuItem: (itemId: string) => void;
  updateImage: (key: keyof GalleryImages, url: string) => void;
  updateBackground: (bg: Partial<BackgroundSettings>) => void;
  addInquiry: (inquiry: Omit<BookingInquiry, 'id' | 'status' | 'createdAt'>) => void;
  updateInquiryStatus: (id: string, status: InquiryStatus) => void;
  resetAllToDefaults: () => void;
  saveChanges: () => void;
  avail1brCount: number;
  avail2brCount: number;
  totalAvailCount: number;
  newInquiriesCount: number;
  getUnitsByType: (type: UnitType) => ApartmentUnit[];
}

const NatifContext = createContext<NatifContextValue | null>(null);

function loadPersistedState(): NatifState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_NATIF_STATE;
    const parsed = JSON.parse(raw) as Partial<NatifState>;
    return {
      rates: parsed.rates ?? INITIAL_NATIF_STATE.rates,
      units: parsed.units ?? INITIAL_NATIF_STATE.units,
      cafe: parsed.cafe ?? INITIAL_NATIF_STATE.cafe,
      menu: parsed.menu ?? INITIAL_NATIF_STATE.menu,
      images: parsed.images ?? INITIAL_NATIF_STATE.images,
      background: parsed.background ?? INITIAL_NATIF_STATE.background,
      inquiries: parsed.inquiries ?? INITIAL_NATIF_STATE.inquiries,
    };
  } catch {
    return INITIAL_NATIF_STATE;
  }
}

function parseHashRoute(): { route: AppRoute; unitType: UnitType } {
  const hash = window.location.hash;
  if (hash.startsWith('#/admin')) {
    return { route: 'admin', unitType: '1br' };
  }
  if (hash.startsWith('#/apartment/2br')) {
    return { route: 'detail', unitType: '2br' };
  }
  if (hash.startsWith('#/apartment')) {
    return { route: 'detail', unitType: '1br' };
  }
  return { route: 'home', unitType: '1br' };
}

export function NatifProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<NatifState>(loadPersistedState);
  const [lang, setLangState] = useState<Language>('vi');
  const initialHash = parseHashRoute();
  const [route, setRoute] = useState<AppRoute>(initialHash.route);
  const [selectedUnitType, setSelectedUnitType] = useState<UnitType>(initialHash.unitType);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded errors on large uploaded images
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      if (parsed.route === 'detail') {
        setSelectedUnitType(parsed.unitType);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
  };

  const navigate = (nextRoute: AppRoute, unitType?: UnitType, sectionId?: string) => {
    if (unitType) setSelectedUnitType(unitType);
    setRoute(nextRoute);

    if (nextRoute === 'admin') {
      window.location.hash = '#/admin';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (nextRoute === 'detail') {
      const targetUnit = unitType ?? selectedUnitType;
      window.location.hash = `#/apartment/${targetUnit}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = '#/';
      if (sectionId) {
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const updateRates = (type: UnitType, rates: UnitRates) => {
    setState((prev) => ({
      ...prev,
      rates: {
        ...prev.rates,
        [type]: rates,
      },
    }));
  };

  const updateUnitStatus = (unitId: string, status: UnitStatus) => {
    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) => (u.id === unitId ? { ...u, status } : u)),
    }));
  };

  const updateUnitNote = (unitId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) =>
        u.id === unitId
          ? {
              ...u,
              noteVi: lang === 'vi' ? note : u.noteVi,
              noteEn: lang === 'en' ? note : u.noteEn,
            }
          : u
      ),
    }));
  };

  const updateCafeSettings = (cafe: CafeSettings) => {
    setState((prev) => ({ ...prev, cafe }));
  };

  const updateMenuItem = (itemId: string, patch: Partial<DrinkItem>) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    }));
  };

  const addMenuItem = () => {
    const newItem: DrinkItem = {
      id: `m-${Date.now()}`,
      name: lang === 'vi' ? 'Món mới NATIF' : 'New NATIF Drink',
      category: 'coffee',
      price: '50.000',
      status: 'available',
    };
    setState((prev) => ({ ...prev, menu: [...prev.menu, newItem] }));
  };

  const removeMenuItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.filter((item) => item.id !== itemId),
    }));
  };

  const updateImage = (key: keyof GalleryImages, url: string) => {
    setState((prev) => ({
      ...prev,
      images: {
        ...prev.images,
        [key]: url,
      },
    }));
  };

  const updateBackground = (bg: Partial<BackgroundSettings>) => {
    setState((prev) => ({
      ...prev,
      background: {
        ...prev.background,
        ...bg,
      },
    }));
  };

  const addInquiry = (inquiry: Omit<BookingInquiry, 'id' | 'status' | 'createdAt'>) => {
    const entry: BookingInquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      inquiries: [entry, ...prev.inquiries],
    }));
  };

  const updateInquiryStatus = (id: string, status: InquiryStatus) => {
    setState((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((item) => (item.id === id ? { ...item, status } : item)),
    }));
  };

  const resetAllToDefaults = () => {
    setState(INITIAL_NATIF_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const saveChanges = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded
    }
  };

  const avail1brCount = state.units.filter((u) => u.type === '1br' && u.status === 'avail').length;
  const avail2brCount = state.units.filter((u) => u.type === '2br' && u.status === 'avail').length;
  const totalAvailCount = avail1brCount + avail2brCount;
  const newInquiriesCount = state.inquiries.filter((i) => i.status === 'new').length;
  const getUnitsByType = (type: UnitType) => state.units.filter((u) => u.type === type);

  return (
    <NatifContext.Provider
      value={{
        state,
        lang,
        setLang,
        route,
        selectedUnitType,
        navigate,
        setSelectedUnitType,
        updateRates,
        updateUnitStatus,
        updateUnitNote,
        updateCafeSettings,
        updateMenuItem,
        addMenuItem,
        removeMenuItem,
        updateImage,
        updateBackground,
        addInquiry,
        updateInquiryStatus,
        resetAllToDefaults,
        saveChanges,
        avail1brCount,
        avail2brCount,
        totalAvailCount,
        newInquiriesCount,
        getUnitsByType,
      }}
    >
      {children}
    </NatifContext.Provider>
  );
}

export function useNatif() {
  const ctx = useContext(NatifContext);
  if (!ctx) throw new Error('useNatif must be used inside NatifProvider');
  return ctx;
}
