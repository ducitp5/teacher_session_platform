/**
 * B-Tiger Buffet Pizza — Shared Tailwind Design Tokens (js/config/tailwind-config.js)
 * Ember Crimson & Warm Oven Cream Design System.
 */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'accent': '#E88A1A',
        'success': '#1B6B46',
        'light-primary': '#9E1B1B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#7A1212',
        'light-on-primary-container': '#FFDAD6',
        'light-secondary': '#C85A00',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#FFE0B8',
        'light-on-secondary-container': '#6E3100',
        'light-tertiary': '#3B2314',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#5C3822',
        'light-on-tertiary-container': '#F2C9AE',
        'light-error': '#BA1A1A',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD6',
        'light-on-error-container': '#93000A',
        'light-background': '#FFFBF7',
        'light-on-background': '#1E1916',
        'light-surface': '#FFFBF7',
        'light-surface-dim': '#E8DFD5',
        'light-surface-bright': '#FFFBF7',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#F9F3EC',
        'light-surface-container': '#F3EAE0',
        'light-surface-container-high': '#EDE2D6',
        'light-surface-container-highest': '#E6D8C9',
        'light-on-surface': '#1E1916',
        'light-surface-variant': '#EFE3D8',
        'light-on-surface-variant': '#574A42',
        'light-outline': '#8A7A70',
        'light-outline-variant': '#DACBC0',
        'light-inverse-surface': '#2C2520',
        'light-inverse-on-surface': '#F9F3EC',
        'light-inverse-primary': '#FFB4AB'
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
        'display-lg': ['2.65rem', { lineHeight: '1.16', letterSpacing: '-0.02rem', fontWeight: '700' }],
        'display-lg-mobile': ['1.85rem', { lineHeight: '1.18', letterSpacing: '-0.015rem', fontWeight: '700' }],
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
