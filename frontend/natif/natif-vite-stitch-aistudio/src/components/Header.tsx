import React, { useState } from 'react';
import { useNatif } from '../context/NatifContext';
import { translations } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';

export function Header() {
  const { state, lang, setLang, route, navigate } = useNatif();
  const t = translations[lang];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleBookClick = () => {
    setMobileMenuOpen(false);
    if (route === 'detail') {
      document.getElementById('reserve-card')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('home', undefined, 'lien-he');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-3 shrink-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-md"
        >
          <ResilientImage
            src={state.images.logo}
            alt="NATIF Logo"
            fallbackIcon="apartment"
            className="w-10 h-10 rounded-md object-cover shrink-0"
          />
          <span className="font-display text-title-lg text-light-primary tracking-tight whitespace-nowrap shrink-0">
            NATIF
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        {route === 'home' ? (
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={() => navigate('home', undefined, 'can-ho')}
              className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-4"
            >
              {t.navApartments}
            </button>
            <button
              type="button"
              onClick={() => navigate('home', undefined, 'cafe')}
              className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-4"
            >
              {t.navCafe}
            </button>
            <button
              type="button"
              onClick={() => navigate('home', undefined, 'bang-gia')}
              className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-4"
            >
              {t.navPricing}
            </button>
            <button
              type="button"
              onClick={() => navigate('home', undefined, 'lien-he')}
              className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-4"
            >
              {t.navContact}
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-4"
            >
              {t.navAdmin}
            </button>
          </nav>
        ) : (
          <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span>{t.backHome}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-4"
            >
              {t.navAdmin}
            </button>
          </nav>
        )}

        {/* Zone 3: Language Switch + Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="inline-flex items-center rounded-lg bg-light-surface-container-low p-1"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLang('vi')}
              className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 ${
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
              className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors duration-150 whitespace-nowrap shrink-0 ${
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
            onClick={handleBookClick}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-150 hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0"
          >
            {t.navBook}
          </button>

          <button
            type="button"
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-light-outline-variant/50 bg-light-surface px-6 py-4 flex flex-col gap-3">
          {route === 'home' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('home', undefined, 'can-ho');
                }}
                className="text-left py-2 font-label text-label-lg text-light-on-surface"
              >
                {t.navApartments}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('home', undefined, 'cafe');
                }}
                className="text-left py-2 font-label text-label-lg text-light-on-surface"
              >
                {t.navCafe}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('home', undefined, 'bang-gia');
                }}
                className="text-left py-2 font-label text-label-lg text-light-on-surface"
              >
                {t.navPricing}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('home', undefined, 'lien-he');
                }}
                className="text-left py-2 font-label text-label-lg text-light-on-surface"
              >
                {t.navContact}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('home');
              }}
              className="text-left py-2 font-label text-label-lg text-light-primary inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              {t.backHome}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate('admin');
            }}
            className="text-left py-2 font-label text-label-lg text-light-on-surface-variant"
          >
            {t.navAdmin}
          </button>
          <button
            type="button"
            onClick={handleBookClick}
            className="mt-1 w-full inline-flex items-center justify-center px-5 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            {t.navBook}
          </button>
        </div>
      )}
    </header>
  );
}
