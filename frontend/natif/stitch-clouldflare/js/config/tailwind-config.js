/**
 * NATIF Residences — Shared Tailwind Design Tokens (js/config/tailwind-config.js)
 * Hanoi Jade Design System exported from Stitch.
 */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'accent': '#C67D30',
        'success': '#1B6B46',
        'light-primary': '#003633',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#164E4A',
        'light-on-primary-container': '#89BEB8',
        'light-secondary': '#8C4F00',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#FFAC5B',
        'light-on-secondary-container': '#744000',
        'light-tertiary': '#4C2513',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#673B27',
        'light-on-tertiary-container': '#E4A68C',
        'light-error': '#BA1A1A',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD6',
        'light-on-error-container': '#93000A',
        'light-background': '#F8FAF8',
        'light-on-background': '#191C1C',
        'light-surface': '#F8FAF8',
        'light-surface-dim': '#D9DAD9',
        'light-surface-bright': '#F8FAF8',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#F3F4F2',
        'light-surface-container': '#EDEEED',
        'light-surface-container-high': '#E7E8E7',
        'light-surface-container-highest': '#E1E3E1',
        'light-on-surface': '#191C1C',
        'light-surface-variant': '#DBE4E2',
        'light-on-surface-variant': '#404847',
        'light-outline': '#707977',
        'light-outline-variant': '#BFC8C6',
        'light-inverse-surface': '#2E3130',
        'light-inverse-on-surface': '#F0F1F0',
        'light-inverse-primary': '#9BD1CB',
        'dark-primary': '#9BD1CB',
        'dark-on-primary': '#003734',
        'dark-primary-container': '#164E4A',
        'dark-on-primary-container': '#89BEB8',
        'dark-secondary': '#FFB875',
        'dark-on-secondary': '#4B2800',
        'dark-secondary-container': '#905100',
        'dark-on-secondary-container': '#FFD4B0',
        'dark-tertiary': '#F8B89D',
        'dark-on-tertiary': '#4D2613',
        'dark-tertiary-container': '#673B27',
        'dark-on-tertiary-container': '#E4A68C',
        'dark-error': '#FFB4AB',
        'dark-on-error': '#690005',
        'dark-error-container': '#93000A',
        'dark-on-error-container': '#FFDAD6',
        'dark-background': '#111413',
        'dark-on-background': '#E1E3E1',
        'dark-surface': '#111413',
        'dark-surface-dim': '#111413',
        'dark-surface-bright': '#373A39',
        'dark-surface-container-lowest': '#0C0F0E',
        'dark-surface-container-low': '#191C1C',
        'dark-surface-container': '#1D2020',
        'dark-surface-container-high': '#282A2A',
        'dark-surface-container-highest': '#333535',
        'dark-on-surface': '#E1E3E1',
        'dark-surface-variant': '#404847',
        'dark-on-surface-variant': '#BFC8C6',
        'dark-outline': '#8A9391',
        'dark-outline-variant': '#404847',
        'dark-inverse-surface': '#E1E3E1',
        'dark-inverse-on-surface': '#2E3130',
        'dark-inverse-primary': '#336762'
      },
      borderRadius: {
        'sm': '0.25rem',
        'DEFAULT': '0.5rem',
        'md': '0.75rem',
        'lg': '1rem',
        'xl': '1.5rem',
        'full': '9999px'
      },
      spacing: {
        'gutter-xs': '0.25rem',
        'gutter-sm': '0.5rem',
        'gutter-md': '1rem',
        'gutter-lg': '1.5rem',
        'gutter-xl': '2rem',
        'section': '4rem',
        'page-margin': '1.5rem'
      },
      fontFamily: {
        'display': ['"Lora"', 'Georgia', 'serif'],
        'headline': ['"Lora"', 'Georgia', 'serif'],
        'title': ['"Inter"', 'system-ui', 'sans-serif'],
        'body': ['"Inter"', 'system-ui', 'sans-serif'],
        'label': ['"Inter"', 'system-ui', 'sans-serif'],
        'mono': ['"JetBrains Mono"', 'monospace']
      },
      fontSize: {
        'display-lg': ['2.65rem', { lineHeight: '1.16', letterSpacing: '-0.02rem', fontWeight: '600' }],
        'display-lg-mobile': ['1.85rem', { lineHeight: '1.18', letterSpacing: '-0.015rem', fontWeight: '600' }],
        'headline-lg': ['2.05rem', { lineHeight: '1.2', letterSpacing: '-0.015rem', fontWeight: '600' }],
        'headline-lg-mobile': ['1.5rem', { lineHeight: '1.22', letterSpacing: '0px', fontWeight: '600' }],
        'headline-md': ['1.6rem', { lineHeight: '1.25', letterSpacing: '0px', fontWeight: '600' }],
        'title-lg': ['1.3rem', { lineHeight: '1.28', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['1.125rem', { lineHeight: '1.3', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['1.15rem', { lineHeight: '1.42', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['1.0625rem', { lineHeight: '1.4', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['1.04rem', { lineHeight: '1.28', letterSpacing: '0.005rem', fontWeight: '600' }],
        'label-sm': ['0.94rem', { lineHeight: '1.25', letterSpacing: '0.008rem', fontWeight: '500' }],
        'mono-md': ['1.0625rem', { lineHeight: '1.28', letterSpacing: '0px', fontWeight: '500' }]
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '250ms',
        'surface-exit': '150ms'
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)'
      }
    }
  }
};
