export type Language = 'vi' | 'en';
export type UnitType = '1br' | '2br';
export type UnitStatus = 'avail' | 'occupied';
export type AppRoute = 'home' | 'detail' | 'admin';

export interface UnitRates {
  nightly: string;
  monthly: string;
}

export interface ApartmentUnit {
  id: string;
  code: string;
  floor: number;
  type: UnitType;
  noteVi: string;
  noteEn: string;
  status: UnitStatus;
}

export type DrinkCategory = 'coffee' | 'tea' | 'pastry';
export type DrinkAvailability = 'available' | 'sold_out';

export interface DrinkItem {
  id: string;
  name: string;
  category: DrinkCategory;
  price: string;
  status: DrinkAvailability;
}

export interface CafeSettings {
  hours: string;
  residentOfferVi: string;
  residentOfferEn: string;
  descriptionVi: string;
  descriptionEn: string;
}

export interface GalleryImages {
  logo: string;
  heroFacade: string;
  unit1br: string;
  unit2br: string;
  cafeMezzanine: string;
}

export interface BackgroundSettings {
  mode: 'color' | 'image';
  colorHex: string;
  colorLabelVi: string;
  colorLabelEn: string;
  imageUrl: string;
  imageLabelVi: string;
  imageLabelEn: string;
}

export type InquiryStatus = 'new' | 'confirmed' | 'contacted';

export interface BookingInquiry {
  id: string;
  customerName: string;
  phone: string;
  unitType: UnitType;
  checkInDate: string;
  duration?: 'night' | 'month';
  note?: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface NatifState {
  rates: Record<UnitType, UnitRates>;
  units: ApartmentUnit[];
  cafe: CafeSettings;
  menu: DrinkItem[];
  images: GalleryImages;
  background: BackgroundSettings;
  inquiries: BookingInquiry[];
}
