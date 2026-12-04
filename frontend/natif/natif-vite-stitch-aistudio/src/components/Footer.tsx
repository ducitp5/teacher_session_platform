import React from 'react';
import { useNatif } from '../context/NatifContext';
import { translations } from '../i18n/translations';

export function Footer() {
  const { lang, navigate } = useNatif();
  const t = translations[lang];

  return (
    <footer className="bg-light-primary text-light-on-primary py-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-display text-title-lg">NATIF Café &amp; Residences</span>
          <span className="font-body text-body-md text-light-on-primary-container">
            {t.footerAddr}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="font-label text-label-sm text-light-on-primary-container hover:text-light-on-primary underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.footerAdminLink}
          </button>
          <span className="font-label text-label-sm text-light-on-primary-container">
            © 2026 NATIF Hàng Bún. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
