import React, { useEffect, useState } from 'react';
import { useNatif } from '../context/NatifContext';
import { translations } from '../i18n/translations';
import { UnitType } from '../types/natif';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ResilientImage } from '../components/ResilientImage';

export function ApartmentDetailPage() {
  const {
    state,
    lang,
    selectedUnitType,
    setSelectedUnitType,
    navigate,
    addInquiry,
    getUnitsByType,
  } = useNatif();
  const t = translations[lang];

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [checkInDate, setCheckInDate] = useState('2026-12-10');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setActivePhotoIndex(0);
    setSubmitted(false);
  }, [selectedUnitType]);

  const primaryPhoto =
    selectedUnitType === '1br' ? state.images.unit1br : state.images.unit2br;

  const galleryPhotos = [
    {
      url: primaryPhoto,
      alt: selectedUnitType === '1br' ? t.apt1Title : t.apt2Title,
      icon: selectedUnitType === '1br' ? 'king_bed' : 'weekend',
    },
    {
      url: state.images.heroFacade,
      alt: 'Mặt tiền tòa nhà số 3 Hàng Bún',
      icon: 'apartment',
    },
    {
      url: state.images.cafeMezzanine,
      alt: 'NATIF Café tầng 1 và tầng lửng',
      icon: 'local_cafe',
    },
  ];

  const mainPhoto = galleryPhotos[activePhotoIndex] ?? galleryPhotos[0];
  const sidePhotos = galleryPhotos
    .map((photo, idx) => ({ ...photo, idx }))
    .filter((item) => item.idx !== activePhotoIndex);

  const matchingUnits = getUnitsByType(selectedUnitType);
  const availableUnits = matchingUnits.filter((u) => u.status === 'avail');

  const handleSelectUnit = (unit: UnitType) => {
    setSelectedUnitType(unit);
    navigate('detail', unit);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) return;
    addInquiry({
      customerName: customerName.trim(),
      phone: phone.trim(),
      unitType: selectedUnitType,
      checkInDate,
      duration: 'night',
      note:
        lang === 'vi'
          ? `Đặt từ trang chi tiết (${selectedUnitType === '1br' ? '1PN 30m²' : '2PN 50m²'})`
          : `Requested from detail view (${selectedUnitType === '1br' ? '1BR 30m²' : '2BR 50m²'})`,
    });
    setSubmitted(true);
    setCustomerName('');
    setPhone('');
  };

  const formatRate = (rateStr: string) =>
    lang === 'en' ? `${rateStr.replace(/\./g, ',')}₫` : `${rateStr}đ`;

  const currentRates = state.rates[selectedUnitType];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 flex flex-col gap-10">
        {/* Unit Type Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-primary">
              {t.detailEyebrow}
            </span>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              {selectedUnitType === '1br' ? t.apt1Title : t.apt2Title}
            </h1>
          </div>

          <div
            className="inline-flex items-center gap-2 bg-light-surface-container-low p-1.5 rounded-lg self-start"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedUnitType === '1br'}
              onClick={() => handleSelectUnit('1br')}
              className={`px-4 py-2 rounded-md font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                selectedUnitType === '1br'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.tab1br}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedUnitType === '2br'}
              onClick={() => handleSelectUnit('2br')}
              className={`px-4 py-2 rounded-md font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                selectedUnitType === '2br'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.tab2br}
            </button>
          </div>
        </div>

        {/* Photo Gallery Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 rounded-xl overflow-hidden bg-light-surface-container-low shadow-sm">
            <ResilientImage
              src={mainPhoto.url}
              alt={mainPhoto.alt}
              fallbackIcon={mainPhoto.icon}
              className="w-full h-[360px] lg:h-[420px] object-cover"
            />
          </div>
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-5">
            {sidePhotos.map((photo) => (
              <button
                key={photo.idx}
                type="button"
                onClick={() => setActivePhotoIndex(photo.idx)}
                className="rounded-xl overflow-hidden bg-light-surface-container-low shadow-sm text-left group focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
              >
                <ResilientImage
                  src={photo.url}
                  alt={photo.alt}
                  fallbackIcon={photo.icon}
                  className="w-full h-[180px] lg:h-[200px] object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </button>
            ))}
          </div>
        </section>

        {/* Details + Sticky Reservation Card */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Specs, Description & Amenities */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            {/* Key Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-light-surface-container-low flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.specAreaLbl}
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {selectedUnitType === '1br' ? '30m²' : '50m²'}
                </span>
              </div>
              <div className="p-4 rounded-lg bg-light-surface-container-low flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.specCountLbl}
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {selectedUnitType === '1br' ? t.unit1Count : t.unit2Count}
                </span>
              </div>
              <div className="p-4 rounded-lg bg-light-surface-container-low flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.specFloorLbl}
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {t.specFloorVal}
                </span>
              </div>
              <div className="p-4 rounded-lg bg-light-surface-container-low flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.specGuestLbl}
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {selectedUnitType === '1br' ? t.unit1Guests : t.unit2Guests}
                </span>
              </div>
            </div>

            {/* Live Available Units List */}
            <div className="p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-md text-light-on-surface">
                  {t.availableUnitsNow}
                </span>
                <span
                  className={`font-label text-label-sm tabular-nums ${
                    availableUnits.length > 0 ? 'text-success' : 'text-light-error'
                  }`}
                >
                  {t.availLabel(availableUnits.length)}
                </span>
              </div>
              {availableUnits.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableUnits.map((unit) => (
                    <div
                      key={unit.id}
                      className="px-3.5 py-2.5 rounded-md bg-light-surface-container-low flex items-center justify-between gap-3"
                    >
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        {unit.code}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                        {lang === 'vi' ? unit.noteVi : unit.noteEn}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t.noUnitsLeft}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="flex flex-col gap-3">
              <h2 className="font-title text-title-lg text-light-on-surface">
                {t.aboutTitle}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                {selectedUnitType === '1br' ? t.unit1DetailDesc : t.unit2DetailDesc}
              </p>
            </div>

            {/* Amenities Grid */}
            <div className="flex flex-col gap-4">
              <h2 className="font-title text-title-lg text-light-on-surface">
                {t.amenitiesTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-light-surface-container-low">
                  <span
                    className="material-symbols-outlined text-light-primary text-title-lg"
                    aria-hidden="true"
                  >
                    king_bed
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">{t.am1}</span>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-light-surface-container-low">
                  <span
                    className="material-symbols-outlined text-light-primary text-title-lg"
                    aria-hidden="true"
                  >
                    kitchen
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">{t.am2}</span>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-light-surface-container-low">
                  <span
                    className="material-symbols-outlined text-light-primary text-title-lg"
                    aria-hidden="true"
                  >
                    local_laundry_service
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">{t.am3}</span>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-light-surface-container-low">
                  <span
                    className="material-symbols-outlined text-light-primary text-title-lg"
                    aria-hidden="true"
                  >
                    wifi
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">{t.am4}</span>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-light-surface-container-low">
                  <span
                    className="material-symbols-outlined text-light-primary text-title-lg"
                    aria-hidden="true"
                  >
                    elevator
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">{t.am5}</span>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-lg bg-light-surface-container-low">
                  <span
                    className="material-symbols-outlined text-light-secondary text-title-lg"
                    aria-hidden="true"
                  >
                    local_cafe
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">{t.am6}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Reservation Card */}
          <aside
            id="reserve-card"
            className="lg:col-span-5 lg:sticky lg:top-24 bg-light-surface-container-lowest rounded-lg p-7 shadow-md flex flex-col gap-5"
          >
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-light-outline-variant/50">
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-light-primary tabular-nums">
                  {formatRate(currentRates.nightly)}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.detailPerNight}
                </span>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatRate(currentRates.monthly)}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.detailPerMonth}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  {t.lblDate}
                </span>
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  {t.lblName}
                </span>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder={t.placeholderName}
                  className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  {t.lblPhone}
                </span>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder={t.placeholderPhone}
                  className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                {t.btnReserve}
              </button>

              {submitted && (
                <div
                  role="status"
                  className="rounded-md bg-light-surface-variant px-4 py-3 text-light-primary font-label text-label-sm"
                >
                  {t.reserveSuccess}
                </div>
              )}
            </form>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <a
                href="https://zalo.me"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-surface-variant transition-colors duration-150"
              >
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span>Zalo</span>
              </a>
              <a
                href="https://wa.me/84912345678"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-surface-variant transition-colors duration-150"
              >
                <span
                  className="material-symbols-outlined text-title-md text-light-secondary"
                  aria-hidden="true"
                >
                  call
                </span>
                <span>WhatsApp</span>
              </a>
            </div>
          </aside>
        </section>
      </main>

      <Footer />
    </div>
  );
}
