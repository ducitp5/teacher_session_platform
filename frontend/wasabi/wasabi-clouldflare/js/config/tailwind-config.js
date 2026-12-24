/**
 * WASABI Hospitality Group — Shared Tailwind Design Tokens (js/config/tailwind-config.js)
 * Agrie-inspired Japanese Editorial Palette tailored for Wasabi (Sushi · Echo Wine · Hibiki Karaoke).
 */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'wasabi-navy': '#030740',
        'wasabi-ink': '#16212C',
        'wasabi-primary': '#2F6B4F',
        'wasabi-primary-light': '#4A8C6A',
        'wasabi-sky': '#3B8D72',
        'wasabi-accent': '#C67D30',
        'wasabi-cream': '#FBF9F3',
        'wasabi-gray': '#F3F3F3',
        'wasabi-muted': '#64748B',
        'wasabi-border': '#E5E7EB',
        'wasabi-dark-bg': '#0F1512',
        'wasabi-dark-surface': '#17201C',
        'wasabi-dark-card': '#1E2A25',
        'wasabi-dark-text': '#EDF2EF',
        'wasabi-dark-muted': '#9EB3A8'
      },
      fontFamily: {
        'sans': ['"Noto Sans JP"', '"Open Sans"', 'system-ui', 'sans-serif'],
        'display': ['"Noto Sans JP"', '"Open Sans"', 'system-ui', 'sans-serif'],
        'mono': ['"JetBrains Mono"', 'monospace']
      },
      borderRadius: {
        'hero': '2.5rem',
        'card': '1.5rem',
        'pill': '9999px'
      },
      boxShadow: {
        'pill': '2px 2px 12px 0px rgba(22, 33, 44, 0.14)',
        'soft': '0 10px 35px -8px rgba(22, 33, 44, 0.08)',
        'badge': '0 16px 40px -10px rgba(22, 33, 44, 0.16)'
      }
    }
  }
};
