import React, { useState } from 'react';
import { useNatif } from '../context/NatifContext';
import { translations } from '../i18n/translations';
import { UnitType } from '../types/natif';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ResilientImage } from '../components/ResilientImage';

export function HomePage() {
  const {
    state,
    lang,
    navigate,
    addInquiry,
    avail1brCount,
    avail2brCount,
  } = useNatif();
  const t = translations[lang];

  const [quickDate, setQuickDate] = useState('2026-12-10');
  const [quickDuration, setQuickDuration] = useState<'night' | 'month'>('night');
  const [quickRoom, setQuickRoom] = useState<UnitType>('1br');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [bookingRoom, setBookingRoom] = useState<UnitType>('1br');
  const [bookingDate, setBookingDate] = useState('2026-12-10');
  const [bookingNote, setBookingNote] = useState('');
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  const [showCafeMenu, setShowCafeMenu] = useState(false);

  const isDarkBg =
    state.background.mode === 'color' &&
    state.background.colorHex.toLowerCase() === '#111413';

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingRoom(quickRoom);
    if (quickDate) setBookingDate(quickDate);
    document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth' });
  };

  const selectRoomForBooking = (type: UnitType) => {
    setBookingRoom(type);
    document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) return;
    addInquiry({
      customerName: customerName.trim(),
      phone: phone.trim(),
      unitType: bookingRoom,
      checkInDate: bookingDate,
      duration: quickDuration,
      note: bookingNote.trim(),
    });
    setBookingSubmitted(true);
    setCustomerName('');
    setPhone('');
    setBookingNote('');
  };

  const formatRate = (rateStr: string) =>
    lang === 'en' ? `${rateStr.replace(/\./g, ',')}₫` : `${rateStr}đ`;

  const categoryLabel = (cat: string) => {
    if (cat === 'coffee') return t.catCoffee;
    if (cat === 'tea') return t.catTea;
    return t.catPastry;
  };

  const wrapperStyle: React.CSSProperties =
    state.background.mode === 'image'
      ? {
          backgroundImage: `linear-gradient(to bottom, rgba(248, 250, 248, 0.90), rgba(248, 250, 248, 0.94)), url("${state.background.imageUrl}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }
      : {
          backgroundColor: state.background.colorHex,
        };

  return (
    <div
      style={wrapperStyle}
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isDarkBg ? 'text-dark-on-surface' : 'text-light-on-surface'
      }`}
    >
      <Header />

      <main id="top" className="flex-1">
        {/* Hero Section: Split Editorial + Quick Booking Bar */}
        <section className="max-w-7xl mx-auto px-6 pt-10 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center gap-6">
              <div
                className={`inline-flex items-center gap-2 self-start text-label-sm font-label ${
                  isDarkBg ? 'text-dark-primary' : 'text-light-primary'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  location_on
                </span>
                <span>{t.heroBadge}</span>
              </div>

              <h1
                className={`font-display text-display-lg-mobile md:text-display-lg text-balance ${
                  isDarkBg ? 'text-dark-on-surface' : 'text-light-on-surface'
                }`}
              >
                {t.heroTitle}
              </h1>

              <p
                className={`font-body text-body-lg max-w-prose text-pretty ${
                  isDarkBg ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                }`}
              >
                {t.heroDesc}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#lien-he"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-150 hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0"
                >
                  {t.heroCtaPrimary}
                </a>

                <a
                  href="#lien-he"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-secondary text-light-on-secondary font-label text-label-lg transition-opacity duration-150 hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    chat
                  </span>
                  <span>{t.heroCtaZalo}</span>
                </a>
              </div>

              {/* Key Building Stats */}
              <div
                className={`grid grid-cols-3 gap-6 pt-6 border-t ${
                  isDarkBg ? 'border-dark-outline-variant/60' : 'border-light-outline-variant/60'
                }`}
              >
                <div className="flex flex-col gap-1">
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      isDarkBg ? 'text-dark-primary' : 'text-light-primary'
                    }`}
                  >
                    12
                  </span>
                  <span
                    className={`font-label text-label-sm ${
                      isDarkBg ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {t.statUnits}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      isDarkBg ? 'text-dark-primary' : 'text-light-primary'
                    }`}
                  >
                    30m² &amp; 50m²
                  </span>
                  <span
                    className={`font-label text-label-sm ${
                      isDarkBg ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {t.statTypes}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      isDarkBg ? 'text-dark-primary' : 'text-light-primary'
                    }`}
                  >
                    {t.statCafeValue}
                  </span>
                  <span
                    className={`font-label text-label-sm ${
                      isDarkBg ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {t.statCafe}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full rounded-xl overflow-hidden shadow-md bg-light-surface-container-low">
                <ResilientImage
                  src={state.images.heroFacade}
                  alt="Tòa nhà NATIF Café & Residences tại số 3 Hàng Bún, Hà Nội"
                  fallbackIcon="apartment"
                  className="w-full h-[360px] lg:h-full lg:min-h-[460px] object-cover"
                />
              </div>
            </div>
          </div>

          {/* Floating Quick Availability Bar */}
          <form
            onSubmit={handleQuickSearch}
            className="mt-10 bg-light-surface-container-lowest text-light-on-surface rounded-lg p-5 shadow-md grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.searchCheckin}
              </span>
              <input
                type="date"
                value={quickDate}
                onChange={(e) => setQuickDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.searchStay}
              </span>
              <select
                value={quickDuration}
                onChange={(e) => setQuickDuration(e.target.value as 'night' | 'month')}
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              >
                <option value="night">{t.optNight}</option>
                <option value="month">{t.optMonth}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.searchRoom}
              </span>
              <select
                value={quickRoom}
                onChange={(e) => setQuickRoom(e.target.value as UnitType)}
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              >
                <option value="1br">{t.opt1br}</option>
                <option value="2br">{t.opt2br}</option>
              </select>
            </label>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                search
              </span>
              <span>{t.searchBtn}</span>
            </button>
          </form>
        </section>

        {/* Apartment Collection: Tầng 3-6 */}
        <section id="can-ho" className="bg-light-surface-container-low text-light-on-surface py-16">
          <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2 max-w-2xl">
                <span className="font-label text-label-lg text-light-primary">
                  {t.aptEyebrow}
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                  {t.aptHeading}
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
                {t.aptSub}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              {/* Card 1: 30m2 1PN */}
              <article className="h-full bg-light-surface-container-lowest rounded-lg overflow-hidden shadow-sm flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
                <div>
                  <button
                    type="button"
                    onClick={() => navigate('detail', '1br')}
                    className="block w-full text-left relative h-72 bg-light-surface-container overflow-hidden group focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                  >
                    <ResilientImage
                      src={state.images.unit1br}
                      alt={t.apt1Title}
                      fallbackIcon="king_bed"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="p-6 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-label-sm font-label">
                      <span className="text-light-on-surface-variant tabular-nums">
                        {t.badge8Units}
                      </span>
                      <span
                        className={`tabular-nums ${
                          avail1brCount > 0 ? 'text-success' : 'text-light-error'
                        }`}
                      >
                        {t.availLabel(avail1brCount)}
                      </span>
                    </div>

                    <header className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => navigate('detail', '1br')}
                        className="text-left font-title text-title-lg text-light-on-surface hover:text-light-primary transition-colors"
                      >
                        {t.apt1Title}
                      </button>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {t.apt1Meta}
                      </p>
                    </header>

                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {t.apt1Desc}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-label-sm font-label text-light-on-surface-variant pt-1">
                      <span>{t.amWifi}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.amKitchen}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.amWasher}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.amClean}</span>
                    </div>
                  </div>
                </div>

                <footer className="px-6 py-5 bg-light-surface-container-low/60 border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {formatRate(state.rates['1br'].nightly)}{' '}
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {t.perNight}
                      </span>
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {formatRate(state.rates['1br'].monthly)} {t.perMonth}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('detail', '1br')}
                      className="px-4 py-2.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-lg hover:bg-light-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      {t.btnViewDetail}
                    </button>
                    <button
                      type="button"
                      onClick={() => selectRoomForBooking('1br')}
                      className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      {t.btnBookRoom}
                    </button>
                  </div>
                </footer>
              </article>

              {/* Card 2: 50m2 2PN */}
              <article className="h-full bg-light-surface-container-lowest rounded-lg overflow-hidden shadow-sm flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
                <div>
                  <button
                    type="button"
                    onClick={() => navigate('detail', '2br')}
                    className="block w-full text-left relative h-72 bg-light-surface-container overflow-hidden group focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                  >
                    <ResilientImage
                      src={state.images.unit2br}
                      alt={t.apt2Title}
                      fallbackIcon="weekend"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="p-6 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-label-sm font-label">
                      <span className="text-light-on-surface-variant tabular-nums">
                        {t.badge4Units}
                      </span>
                      <span
                        className={`tabular-nums ${
                          avail2brCount > 0 ? 'text-success' : 'text-light-error'
                        }`}
                      >
                        {t.availLabel(avail2brCount)}
                      </span>
                    </div>

                    <header className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => navigate('detail', '2br')}
                        className="text-left font-title text-title-lg text-light-on-surface hover:text-light-primary transition-colors"
                      >
                        {t.apt2Title}
                      </button>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {t.apt2Meta}
                      </p>
                    </header>

                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {t.apt2Desc}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-label-sm font-label text-light-on-surface-variant pt-1">
                      <span>{t.am2Bed}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.amBalcony}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.amLiving}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.amElevator}</span>
                    </div>
                  </div>
                </div>

                <footer className="px-6 py-5 bg-light-surface-container-low/60 border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {formatRate(state.rates['2br'].nightly)}{' '}
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {t.perNight}
                      </span>
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {formatRate(state.rates['2br'].monthly)} {t.perMonth}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('detail', '2br')}
                      className="px-4 py-2.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-lg hover:bg-light-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      {t.btnViewDetail}
                    </button>
                    <button
                      type="button"
                      onClick={() => selectRoomForBooking('2br')}
                      className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      {t.btnBookRoom}
                    </button>
                  </div>
                </footer>
              </article>
            </div>
          </div>
        </section>

        {/* NATIF Café Spotlight: Tầng 1 + Tầng lửng */}
        <section id="cafe" className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden shadow-md bg-light-surface-container-low">
                <ResilientImage
                  src={state.images.cafeMezzanine}
                  alt="Không gian cà phê NATIF tại tầng 1 và tầng lửng"
                  fallbackIcon="local_cafe"
                  className="w-full h-[420px] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-6">
              <span
                className={`font-label text-label-lg ${
                  isDarkBg ? 'text-dark-secondary' : 'text-light-secondary'
                }`}
              >
                {t.cafeEyebrowPrefix} {state.cafe.hours}
              </span>
              <h2
                className={`font-headline text-headline-lg-mobile md:text-headline-lg text-balance ${
                  isDarkBg ? 'text-dark-on-surface' : 'text-light-on-surface'
                }`}
              >
                {t.cafeHeading}
              </h2>
              <p
                className={`font-body text-body-md max-w-prose text-pretty ${
                  isDarkBg ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
                }`}
              >
                {lang === 'vi' ? state.cafe.descriptionVi : state.cafe.descriptionEn}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-light-surface-container-low text-light-on-surface flex items-start gap-3">
                  <span
                    className="material-symbols-outlined text-light-secondary text-title-lg"
                    aria-hidden="true"
                  >
                    coffee
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-md text-light-on-surface">
                      {t.cafeItem1Title}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {t.cafeItem1Sub}
                    </span>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-light-surface-container-low text-light-on-surface flex items-start gap-3">
                  <span
                    className="material-symbols-outlined text-light-secondary text-title-lg"
                    aria-hidden="true"
                  >
                    work
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-md text-light-on-surface">
                      {t.cafeItem2Title}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {t.cafeItem2Sub}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-1 flex flex-col gap-4">
                <button
                  type="button"
                  onClick={() => setShowCafeMenu((prev) => !prev)}
                  className="self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-lg hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    restaurant_menu
                  </span>
                  <span>{showCafeMenu ? t.cafeMenuToggleHide : t.cafeMenuToggleShow}</span>
                </button>

                {showCafeMenu && (
                  <div className="rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 p-5 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant/40">
                      <span className="font-title text-title-md text-light-primary">
                        NATIF Café Menu
                      </span>
                      <span className="font-label text-label-sm text-light-secondary">
                        {lang === 'vi' ? state.cafe.residentOfferVi : state.cafe.residentOfferEn}
                      </span>
                    </div>
                    <div className="divide-y divide-light-outline-variant/30">
                      {state.menu.map((drink) => (
                        <div
                          key={drink.id}
                          className="py-2.5 flex items-center justify-between gap-4"
                        >
                          <div className="flex flex-col">
                            <span className="font-body text-body-md text-light-on-surface">
                              {drink.name}
                            </span>
                            <span className="font-label text-label-sm text-light-on-surface-variant">
                              {categoryLabel(drink.category)}
                              {drink.status === 'sold_out' ? ` · ${t.drinkSoldOut}` : ''}
                            </span>
                          </div>
                          <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                            {formatRate(drink.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Transparent Pricing & Building Overview */}
        <section id="bang-gia" className="bg-light-surface-container-low text-light-on-surface py-16">
          <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-lg text-light-primary">
                {t.priceEyebrow}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                {t.priceHeading}
              </h2>
            </div>

            <div className="bg-light-surface-container-lowest rounded-lg shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant/60 bg-light-surface-container-low/50">
                    <th className="px-6 py-4 font-label text-label-lg text-light-on-surface">
                      {t.thType}
                    </th>
                    <th className="px-6 py-4 font-label text-label-lg text-light-on-surface">
                      {t.thFloor}
                    </th>
                    <th className="px-6 py-4 font-label text-label-lg text-light-on-surface">
                      {t.thArea}
                    </th>
                    <th className="px-6 py-4 font-label text-label-lg text-light-on-surface">
                      {t.thNight}
                    </th>
                    <th className="px-6 py-4 font-label text-label-lg text-light-on-surface">
                      {t.thMonth}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40">
                  <tr
                    onClick={() => navigate('detail', '1br')}
                    className="cursor-pointer hover:bg-light-surface-container-low/40 transition-colors"
                  >
                    <td className="px-6 py-4 font-title text-title-md text-light-on-surface">
                      {t.tr1Name}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-light-on-surface-variant">
                      {t.tr1Loc}
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-primary tabular-nums">
                      30m²
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      {formatRate(state.rates['1br'].nightly)}
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      {formatRate(state.rates['1br'].monthly)}
                    </td>
                  </tr>
                  <tr
                    onClick={() => navigate('detail', '2br')}
                    className="cursor-pointer hover:bg-light-surface-container-low/40 transition-colors"
                  >
                    <td className="px-6 py-4 font-title text-title-md text-light-on-surface">
                      {t.tr2Name}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-light-on-surface-variant">
                      {t.tr2Loc}
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-primary tabular-nums">
                      50m²
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      {formatRate(state.rates['2br'].nightly)}
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      {formatRate(state.rates['2br'].monthly)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-title text-title-md text-light-on-surface">
                      {t.tr3Name}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-light-on-surface-variant">
                      {t.tr3Loc}
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-primary tabular-nums">
                      145m²
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-light-on-surface-variant">
                      {t.tr3Note1} ({state.cafe.hours})
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-light-primary">
                      {lang === 'vi' ? state.cafe.residentOfferVi : state.cafe.residentOfferEn}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Direct Booking & Quick Contact */}
        <section id="lien-he" className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Booking Form */}
            <div className="lg:col-span-7 bg-light-surface-container-lowest text-light-on-surface rounded-lg p-8 shadow-sm flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.formHeading}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t.formSub}
                </p>
              </div>

              <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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
                      setBookingSubmitted(false);
                    }}
                    placeholder={t.placeholderName}
                    className="w-full px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {t.lblPhone}
                  </span>
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-title-lg"
                    >
                      call
                    </span>
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setBookingSubmitted(false);
                      }}
                      placeholder={t.placeholderPhone}
                      className="w-full pl-11 pr-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {t.lblRoomType}
                  </span>
                  <select
                    value={bookingRoom}
                    onChange={(e) => setBookingRoom(e.target.value as UnitType)}
                    className="w-full px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  >
                    <option value="1br">{t.opt1br}</option>
                    <option value="2br">{t.opt2br}</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {t.lblDate}
                  </span>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <label className="sm:col-span-2 flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {t.lblNote}
                  </span>
                  <textarea
                    rows={3}
                    value={bookingNote}
                    onChange={(e) => setBookingNote(e.target.value)}
                    placeholder={t.placeholderNote}
                    className="w-full px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    {t.btnSubmit}
                  </button>
                  {bookingSubmitted && (
                    <span
                      role="status"
                      className="font-label text-label-sm text-success inline-flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        check_circle
                      </span>
                      {t.bookingSuccess}
                    </span>
                  )}
                </div>
              </form>
            </div>

            {/* Direct Contact Channels */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <a
                href="https://zalo.me"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-light-surface-container-low text-light-on-surface rounded-lg p-6 flex items-center justify-between gap-4 transition-colors duration-150 hover:bg-light-surface-variant"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-title text-title-lg text-light-on-surface">
                    {t.chZaloTitle}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {t.chZaloSub}
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-light-primary text-headline-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </a>

              <a
                href="https://wa.me/84912345678"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-light-surface-container-low text-light-on-surface rounded-lg p-6 flex items-center justify-between gap-4 transition-colors duration-150 hover:bg-light-surface-variant"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-title text-title-lg text-light-on-surface">
                    {t.chWaTitle}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {t.chWaSub}
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-light-primary text-headline-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </a>

              <div className="bg-light-surface-container-lowest text-light-on-surface rounded-lg p-6 shadow-sm flex flex-col gap-3">
                <div className="flex items-center gap-2 text-light-primary">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    pin_drop
                  </span>
                  <span className="font-title text-title-md">{t.addrTitle}</span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t.addrText}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
