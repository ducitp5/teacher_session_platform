import React, { useState } from 'react';
import { useNatif } from '../context/NatifContext';
import { STITCH_IMAGES } from '../data/initialData';
import { translations } from '../i18n/translations';
import {
  DrinkAvailability,
  DrinkCategory,
  GalleryImages,
  UnitStatus,
} from '../types/natif';
import { ResilientImage } from '../components/ResilientImage';

type AdminTab = 'rooms' | 'cafe' | 'gallery' | 'inquiries';

const COLOR_PRESETS = [
  { hex: '#F8FAF8', labelVi: 'Giấy dó', labelEn: 'Do Paper', fullVi: 'Giấy dó (Mặc định)', fullEn: 'Do Paper (Default)' },
  { hex: '#F3F4F2', labelVi: 'Xám ấm', labelEn: 'Warm Gray', fullVi: 'Xám ấm nhẹ', fullEn: 'Soft Warm Gray' },
  { hex: '#DBE4E2', labelVi: 'Ngọc bích nhạt', labelEn: 'Soft Jade', fullVi: 'Ngọc bích nhạt', fullEn: 'Soft Jade' },
  { hex: '#111413', labelVi: 'Nền tối', labelEn: 'Deep Slate', fullVi: 'Tối sang trọng', fullEn: 'Deep Slate Dark' },
];

export function AdminPage() {
  const {
    state,
    lang,
    setLang,
    navigate,
    updateRates,
    updateUnitStatus,
    updateUnitNote,
    updateCafeSettings,
    updateMenuItem,
    addMenuItem,
    removeMenuItem,
    updateImage,
    updateBackground,
    updateInquiryStatus,
    resetAllToDefaults,
    saveChanges,
    avail1brCount,
    avail2brCount,
    totalAvailCount,
    newInquiriesCount,
  } = useNatif();

  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<AdminTab>('rooms');
  const [showSaveBanner, setShowSaveBanner] = useState(false);

  const handlePublish = () => {
    saveChanges();
    setShowSaveBanner(true);
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoad: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result);
        setShowSaveBanner(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoChange = (
    key: keyof GalleryImages,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    handleFileUpload(e, (dataUrl) => updateImage(key, dataUrl));
  };

  const bgPreviewStyle: React.CSSProperties =
    state.background.mode === 'image'
      ? {
          backgroundImage: `url("${state.background.imageUrl}")`,
        }
      : {
          backgroundImage: 'none',
          backgroundColor: state.background.colorHex,
        };

  const bgPreviewText =
    state.background.mode === 'image'
      ? `${lang === 'vi' ? 'Ảnh nền:' : 'Backdrop:'} ${
          lang === 'vi' ? state.background.imageLabelVi : state.background.imageLabelEn
        }`
      : `${lang === 'vi' ? 'Màu nền:' : 'Color:'} ${
          lang === 'vi' ? state.background.colorLabelVi : state.background.colorLabelEn
        } (${state.background.colorHex.toUpperCase()})`;

  const formatShortDate = (isoDate: string) => {
    if (!isoDate.includes('-')) return isoDate;
    const [y, m, d] = isoDate.split('-');
    return `${d}/${m}/${y}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-low text-light-on-surface">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <ResilientImage
              src={state.images.logo}
              alt="NATIF Logo"
              fallbackIcon="apartment"
              className="w-10 h-10 rounded-md object-cover shrink-0"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-title text-title-md text-light-primary whitespace-nowrap">
                  {t.adminBrand}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  · {t.adminBadge}
                </span>
              </div>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.adminSub}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex items-center rounded-lg bg-light-surface-container-low p-1"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLang('vi')}
                className={`px-3 py-1 rounded-md font-label text-label-sm transition-colors duration-150 ${
                  lang === 'vi'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                VN
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-md font-label text-label-sm transition-colors duration-150 ${
                  lang === 'en'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-lg hover:bg-light-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                open_in_new
              </span>
              <span>{t.viewSite}</span>
            </button>

            <button
              type="button"
              onClick={handlePublish}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {t.btnPublish}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Save Toast Banner */}
        {showSaveBanner && (
          <div
            role="status"
            className="rounded-lg bg-light-primary text-light-on-primary px-5 py-3.5 flex items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-label-lg">{t.saveMsg}</span>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setShowSaveBanner(false)}
              className="text-light-on-primary/80 hover:text-light-on-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        {/* KPI Summary Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          <article className="h-full bg-light-surface-container-lowest rounded-lg p-5 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.kpiTotal}
              </span>
              <span
                className="material-symbols-outlined text-light-primary text-title-lg"
                aria-hidden="true"
              >
                apartment
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {state.units.length}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {t.kpiTotalSub}
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest rounded-lg p-5 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.kpiAvail}
              </span>
              <span
                className="material-symbols-outlined text-success text-title-lg"
                aria-hidden="true"
              >
                door_open
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                {totalAvailCount}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {lang === 'vi'
                  ? `${avail1brCount} căn 1PN • ${avail2brCount} căn 2PN`
                  : `${avail1brCount}×1BR • ${avail2brCount}×2BR`}
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest rounded-lg p-5 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.kpiInq}
              </span>
              <span
                className="material-symbols-outlined text-light-secondary text-title-lg"
                aria-hidden="true"
              >
                mark_chat_unread
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-headline-md text-light-secondary tabular-nums">
                {newInquiriesCount}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.kpiInqSub}
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest rounded-lg p-5 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t.kpiCafe}
              </span>
              <span
                className="material-symbols-outlined text-light-secondary text-title-lg"
                aria-hidden="true"
              >
                local_cafe
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-title-lg text-light-primary">
                {t.kpiCafeOpen}
              </span>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {state.cafe.hours}
              </span>
            </div>
          </article>
        </section>

        {/* Tab Navigation */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant/60 pb-3"
          role="tablist"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rooms'}
              onClick={() => setActiveTab('rooms')}
              className={`px-4 py-2 rounded-md font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activeTab === 'rooms'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-variant'
              }`}
            >
              {t.tabRooms} ({state.units.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cafe'}
              onClick={() => setActiveTab('cafe')}
              className={`px-4 py-2 rounded-md font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activeTab === 'cafe'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-variant'
              }`}
            >
              {t.tabCafe}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'gallery'}
              onClick={() => setActiveTab('gallery')}
              className={`px-4 py-2 rounded-md font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activeTab === 'gallery'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-variant'
              }`}
            >
              {t.tabGallery}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'inquiries'}
              onClick={() => setActiveTab('inquiries')}
              className={`px-4 py-2 rounded-md font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
                activeTab === 'inquiries'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-variant'
              }`}
            >
              {t.tabInquiries} ({state.inquiries.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              resetAllToDefaults();
              setShowSaveBanner(true);
            }}
            className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            {t.btnReset}
          </button>
        </div>

        {/* TAB 1: Rooms & Pricing */}
        {activeTab === 'rooms' && (
          <section className="flex flex-col gap-6">
            {/* Rate Editor Card */}
            <div className="bg-light-surface-container-lowest rounded-lg p-6 shadow-sm flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  {t.rateTitle}
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.rateHint}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 rounded-lg bg-light-surface-container-low flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface">
                      {t.r1Title}
                    </span>
                    <span className="font-label text-label-sm text-light-primary">
                      {t.unit1Count}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t.lblNightRate}
                      </span>
                      <input
                        type="text"
                        value={state.rates['1br'].nightly}
                        onChange={(e) =>
                          updateRates('1br', {
                            ...state.rates['1br'],
                            nightly: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t.lblMonthRate}
                      </span>
                      <input
                        type="text"
                        value={state.rates['1br'].monthly}
                        onChange={(e) =>
                          updateRates('1br', {
                            ...state.rates['1br'],
                            monthly: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </label>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-light-surface-container-low flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface">
                      {t.r2Title}
                    </span>
                    <span className="font-label text-label-sm text-light-primary">
                      {t.unit2Count}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t.lblNightRate}
                      </span>
                      <input
                        type="text"
                        value={state.rates['2br'].nightly}
                        onChange={(e) =>
                          updateRates('2br', {
                            ...state.rates['2br'],
                            nightly: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t.lblMonthRate}
                      </span>
                      <input
                        type="text"
                        value={state.rates['2br'].monthly}
                        onChange={(e) =>
                          updateRates('2br', {
                            ...state.rates['2br'],
                            monthly: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* 12 Units Status Table */}
            <div className="bg-light-surface-container-lowest rounded-lg shadow-sm overflow-x-auto">
              <div className="px-6 py-4 border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  {t.unitListTitle}
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.unitListHint}
                </span>
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low/60 border-b border-light-outline-variant/60">
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colRoom}
                    </th>
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colFloor}
                    </th>
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colSpec}
                    </th>
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colGuest}
                    </th>
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colStatus}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40">
                  {state.units.map((unit) => (
                    <tr key={unit.id} className="hover:bg-light-surface-container-low/30">
                      <td className="px-6 py-3.5 font-mono text-mono-md text-light-primary tabular-nums">
                        {unit.code}
                      </td>
                      <td className="px-6 py-3.5 font-body text-body-md text-light-on-surface-variant tabular-nums">
                        {t.floorPrefix} {unit.floor}
                      </td>
                      <td className="px-6 py-3.5 font-body text-body-md text-light-on-surface">
                        {unit.type === '1br'
                          ? lang === 'vi'
                            ? '1 Phòng ngủ • 30m²'
                            : '1-Bedroom • 30m²'
                          : lang === 'vi'
                            ? '2 Phòng ngủ • 50m²'
                            : '2-Bedroom • 50m²'}
                      </td>
                      <td className="px-6 py-3.5">
                        <input
                          type="text"
                          value={lang === 'vi' ? unit.noteVi : unit.noteEn}
                          onChange={(e) => updateUnitNote(unit.id, e.target.value)}
                          className="w-full min-w-[200px] px-3 py-1.5 rounded-md bg-light-surface-container-low border border-transparent hover:border-light-outline-variant focus:border-light-primary focus:bg-light-surface-container-lowest font-body text-body-md text-light-on-surface-variant focus:text-light-on-surface focus:outline-none"
                        />
                      </td>
                      <td className="px-6 py-3.5">
                        <select
                          value={unit.status}
                          onChange={(e) =>
                            updateUnitStatus(unit.id, e.target.value as UnitStatus)
                          }
                          className={`px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                            unit.status === 'avail'
                              ? 'text-light-primary font-semibold'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          <option value="avail">{t.statusAvail}</option>
                          <option value="occupied">{t.statusOccupied}</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: NATIF Café Settings & Menu */}
        {activeTab === 'cafe' && (
          <section className="flex flex-col gap-6">
            <div className="bg-light-surface-container-lowest rounded-lg p-6 shadow-sm flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  {t.cafeAdminTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t.cafeAdminSub}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {t.lblCafeHours}
                  </span>
                  <input
                    type="text"
                    value={state.cafe.hours}
                    onChange={(e) =>
                      updateCafeSettings({ ...state.cafe, hours: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {t.lblCafeOffer}
                  </span>
                  <input
                    type="text"
                    value={
                      lang === 'vi'
                        ? state.cafe.residentOfferVi
                        : state.cafe.residentOfferEn
                    }
                    onChange={(e) =>
                      updateCafeSettings({
                        ...state.cafe,
                        ...(lang === 'vi'
                          ? { residentOfferVi: e.target.value }
                          : { residentOfferEn: e.target.value }),
                      })
                    }
                    className="w-full px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </label>

                <label className="md:col-span-2 flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {t.lblCafeDesc}
                  </span>
                  <textarea
                    rows={3}
                    value={
                      lang === 'vi' ? state.cafe.descriptionVi : state.cafe.descriptionEn
                    }
                    onChange={(e) =>
                      updateCafeSettings({
                        ...state.cafe,
                        ...(lang === 'vi'
                          ? { descriptionVi: e.target.value }
                          : { descriptionEn: e.target.value }),
                      })
                    }
                    className="w-full px-4 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </label>
              </div>
            </div>

            {/* Drink Menu Editor */}
            <div className="bg-light-surface-container-lowest rounded-lg shadow-sm overflow-x-auto">
              <div className="px-6 py-4 border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    {t.menuTitle}
                  </h3>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {t.menuSub}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={addMenuItem}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-90 transition-opacity duration-150 whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add
                  </span>
                  <span>{t.btnAddDrink}</span>
                </button>
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low/60 border-b border-light-outline-variant/60">
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colDrinkName}
                    </th>
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colDrinkCat}
                    </th>
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colDrinkPrice}
                    </th>
                    <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                      {t.colDrinkStatus}
                    </th>
                    <th className="px-4 py-3.5 w-12" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40">
                  {state.menu.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-3">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) =>
                            updateMenuItem(item.id, { name: e.target.value })
                          }
                          className="w-full min-w-[180px] px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                        />
                      </td>
                      <td className="px-6 py-3">
                        <select
                          value={item.category}
                          onChange={(e) =>
                            updateMenuItem(item.id, {
                              category: e.target.value as DrinkCategory,
                            })
                          }
                          className="px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                        >
                          <option value="coffee">{t.catCoffee}</option>
                          <option value="tea">{t.catTea}</option>
                          <option value="pastry">{t.catPastry}</option>
                        </select>
                      </td>
                      <td className="px-6 py-3">
                        <input
                          type="text"
                          value={item.price}
                          onChange={(e) =>
                            updateMenuItem(item.id, { price: e.target.value })
                          }
                          className="w-32 px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-primary tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                        />
                      </td>
                      <td className="px-6 py-3">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateMenuItem(item.id, {
                              status: e.target.value as DrinkAvailability,
                            })
                          }
                          className="px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                        >
                          <option value="available">{t.drinkAvail}</option>
                          <option value="sold_out">{t.drinkSoldOut}</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => removeMenuItem(item.id)}
                          className="p-1.5 rounded-md text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/30 transition-colors"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: Photo Gallery & Background Customizer */}
        {activeTab === 'gallery' && (
          <section className="flex flex-col gap-6">
            {/* Background Color / Image Customizer */}
            <div className="bg-light-surface-container-lowest rounded-lg p-6 shadow-sm flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    {t.bgTitle}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t.bgSub}
                  </p>
                </div>

                <div
                  className="inline-flex items-center gap-2 bg-light-surface-container-low p-1 rounded-lg self-start"
                  role="group"
                  aria-label="Background mode"
                >
                  <button
                    type="button"
                    onClick={() => updateBackground({ mode: 'color' })}
                    className={`px-3.5 py-1.5 rounded-md font-label text-label-sm transition-colors duration-150 whitespace-nowrap ${
                      state.background.mode === 'color'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {t.bgModeColor}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBackground({ mode: 'image' })}
                    className={`px-3.5 py-1.5 rounded-md font-label text-label-sm transition-colors duration-150 whitespace-nowrap ${
                      state.background.mode === 'image'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {t.bgModeImage}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 flex flex-col gap-5">
                  {state.background.mode === 'color' ? (
                    <div className="flex flex-col gap-3">
                      <span className="font-label text-label-lg text-light-on-surface">
                        {t.bgColorPrompt}
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        {COLOR_PRESETS.map((preset) => (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() => {
                              updateBackground({
                                mode: 'color',
                                colorHex: preset.hex,
                                colorLabelVi: preset.fullVi,
                                colorLabelEn: preset.fullEn,
                              });
                              setShowSaveBanner(true);
                            }}
                            style={{ backgroundColor: preset.hex }}
                            className={`px-3.5 py-2 rounded-md border font-label text-label-sm transition-colors ${
                              preset.hex === '#111413'
                                ? 'text-dark-on-surface'
                                : 'text-light-on-surface'
                            } ${
                              state.background.colorHex.toUpperCase() === preset.hex
                                ? 'border-light-primary ring-2 ring-light-primary/25'
                                : 'border-light-outline-variant hover:border-light-primary'
                            }`}
                          >
                            {lang === 'vi' ? preset.labelVi : preset.labelEn}
                          </button>
                        ))}
                        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant cursor-pointer">
                          <input
                            type="color"
                            value={state.background.colorHex}
                            onChange={(e) => {
                              updateBackground({
                                mode: 'color',
                                colorHex: e.target.value.toUpperCase(),
                                colorLabelVi: 'Màu tùy chọn',
                                colorLabelEn: 'Custom Color',
                              });
                              setShowSaveBanner(true);
                            }}
                            className="w-6 h-6 rounded-sm border-0 bg-transparent cursor-pointer"
                          />
                          <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                            {state.background.colorHex.toUpperCase()}
                          </span>
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <span className="font-label text-label-lg text-light-on-surface">
                        {t.bgImagePrompt}
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            updateBackground({
                              mode: 'image',
                              imageUrl: state.images.heroFacade || STITCH_IMAGES.heroFacade,
                              imageLabelVi: 'Mặt tiền Hàng Bún',
                              imageLabelEn: 'Hang Bun Facade',
                            });
                            setShowSaveBanner(true);
                          }}
                          className="px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary"
                        >
                          {lang === 'vi' ? 'Mặt tiền Hàng Bún' : 'Hang Bun Facade'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateBackground({
                              mode: 'image',
                              imageUrl:
                                state.images.cafeMezzanine || STITCH_IMAGES.cafeMezzanine,
                              imageLabelVi: 'Không gian NATIF Café',
                              imageLabelEn: 'NATIF Café Interior',
                            });
                            setShowSaveBanner(true);
                          }}
                          className="px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary"
                        >
                          {lang === 'vi' ? 'Không gian NATIF Café' : 'NATIF Café Interior'}
                        </button>
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer hover:bg-light-primary-container">
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            upload
                          </span>
                          <span>{t.bgUploadBtn}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e, (dataUrl) =>
                                updateBackground({
                                  mode: 'image',
                                  imageUrl: dataUrl,
                                  imageLabelVi: 'Ảnh tải lên',
                                  imageLabelEn: 'Uploaded Image',
                                })
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Preview Box */}
                <div className="lg:col-span-5">
                  <div
                    style={bgPreviewStyle}
                    className="rounded-lg border border-light-outline-variant p-5 h-36 flex flex-col justify-between bg-cover bg-center"
                  >
                    <span className="inline-flex self-start px-2.5 py-1 rounded-md bg-light-surface-container-lowest/90 text-light-primary font-label text-label-sm">
                      {t.bgPreviewBadge}
                    </span>
                    <span className="inline-flex self-start px-3 py-1 rounded-md bg-light-surface-container-lowest/90 text-light-on-surface font-title text-title-md">
                      {bgPreviewText}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest rounded-lg p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  {t.galTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t.galSub}
                </p>
              </div>
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  upload
                </span>
                <span>{t.btnUpload}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handlePhotoChange('unit1br', e)}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {(
                [
                  {
                    key: 'unit1br' as const,
                    titleVi: 'Căn hộ 1 Phòng ngủ — 30m²',
                    titleEn: '1-Bedroom Residence — 30m²',
                    subVi: 'Áp dụng cho 8 căn (Tầng 3–6)',
                    subEn: 'Applies to 8 units (Floors 3–6)',
                    tagVi: 'Ảnh đại diện chính',
                    tagEn: 'Primary Unit Photo',
                    icon: 'king_bed',
                  },
                  {
                    key: 'unit2br' as const,
                    titleVi: 'Căn hộ 2 Phòng ngủ — 50m²',
                    titleEn: '2-Bedroom Residence — 50m²',
                    subVi: 'Áp dụng cho 4 căn (Tầng 3–6)',
                    subEn: 'Applies to 4 units (Floors 3–6)',
                    tagVi: 'Ảnh đại diện chính',
                    tagEn: 'Primary Unit Photo',
                    icon: 'weekend',
                  },
                  {
                    key: 'cafeMezzanine' as const,
                    titleVi: 'NATIF Café — Tầng 1 & Lửng',
                    titleEn: 'NATIF Café — Ground & Mezzanine',
                    subVi: 'Khu vực quầy pha chế & tầng lửng',
                    subEn: 'Espresso bar & quiet mezzanine',
                    tagVi: 'Ảnh mục Café',
                    tagEn: 'Café Feature Photo',
                    icon: 'local_cafe',
                  },
                  {
                    key: 'heroFacade' as const,
                    titleVi: 'Mặt tiền Số 3 Hàng Bún',
                    titleEn: 'No. 3 Hang Bun Facade',
                    subVi: 'Ảnh bìa trang chủ (Hero)',
                    subEn: 'Homepage Hero Cover',
                    tagVi: 'Ảnh bìa đầu trang',
                    tagEn: 'Homepage Hero Photo',
                    icon: 'apartment',
                  },
                ] as const
              ).map((card) => (
                <article
                  key={card.key}
                  className="h-full bg-light-surface-container-lowest rounded-lg overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <ResilientImage
                      src={state.images[card.key]}
                      alt={lang === 'vi' ? card.titleVi : card.titleEn}
                      fallbackIcon={card.icon}
                      className="w-full h-56 object-cover"
                    />
                    <div className="p-5 flex flex-col gap-1">
                      <span className="font-title text-title-md text-light-on-surface">
                        {lang === 'vi' ? card.titleVi : card.titleEn}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {lang === 'vi' ? card.subVi : card.subEn}
                      </span>
                    </div>
                  </div>
                  <footer className="px-5 py-4 bg-light-surface-container-low/60 border-t border-light-outline-variant/40 flex items-center justify-between gap-3">
                    <span className="font-label text-label-sm text-light-primary">
                      {lang === 'vi' ? card.tagVi : card.tagEn}
                    </span>
                    <label className="px-3.5 py-1.5 rounded-md bg-light-surface-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-high cursor-pointer whitespace-nowrap shrink-0">
                      <span>{t.btnChangePhoto}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoChange(card.key, e)}
                      />
                    </label>
                  </footer>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: Booking Inquiries */}
        {activeTab === 'inquiries' && (
          <section className="bg-light-surface-container-lowest rounded-lg shadow-sm overflow-x-auto">
            <div className="px-6 py-4 border-b border-light-outline-variant/60">
              <h2 className="font-title text-title-lg text-light-on-surface">
                {t.inqTitle}
              </h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low/60 border-b border-light-outline-variant/60">
                  <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                    {t.inqCustomer}
                  </th>
                  <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                    {t.inqContact}
                  </th>
                  <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                    {t.inqRoom}
                  </th>
                  <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                    {t.inqDate}
                  </th>
                  <th className="px-6 py-3.5 font-label text-label-lg text-light-on-surface">
                    {t.inqAction}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {state.inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-light-surface-container-low/30">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-light-on-surface">
                          {inq.customerName}
                        </span>
                        {inq.note && (
                          <span className="font-label text-label-sm text-light-on-surface-variant">
                            {inq.note}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-primary tabular-nums">
                      {inq.phone}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-light-on-surface">
                      {inq.unitType === '1br'
                        ? lang === 'vi'
                          ? '1 Phòng ngủ (30m²)'
                          : '1-Bedroom (30m²)'
                        : lang === 'vi'
                          ? '2 Phòng ngủ (50m²)'
                          : '2-Bedroom (50m²)'}
                    </td>
                    <td className="px-6 py-4 font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      {formatShortDate(inq.checkInDate)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            updateInquiryStatus(inq.id, 'confirmed');
                            setShowSaveBanner(true);
                          }}
                          className={`px-3.5 py-1.5 rounded-md font-label text-label-sm transition-colors whitespace-nowrap shrink-0 ${
                            inq.status === 'confirmed'
                              ? 'bg-light-surface-variant text-light-primary'
                              : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                          }`}
                        >
                          {inq.status === 'confirmed' ? t.inqConfirmed : t.inqConfirm}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateInquiryStatus(inq.id, 'contacted');
                            setShowSaveBanner(true);
                          }}
                          className={`px-3.5 py-1.5 rounded-md font-label text-label-sm transition-opacity whitespace-nowrap shrink-0 ${
                            inq.status === 'contacted'
                              ? 'bg-light-surface-container-low text-light-on-surface-variant'
                              : 'bg-light-secondary text-light-on-secondary hover:opacity-90'
                          }`}
                        >
                          {inq.status === 'contacted' ? t.inqContacted : t.inqWhatsApp}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}
