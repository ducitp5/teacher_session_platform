/**
 * Site Configuration & Data Store
 * Edit DEFAULT_SITE_DATA directly or manage via admin.html (saved in localStorage).
 */
const STORAGE_KEY = 'hibiki_bar_site_data';

const DEFAULT_SITE_DATA = {
  info: {
    name: 'The Amber Room',
    tagline: 'Cocktails, vinyl & late nights',
    intro:
      'A candlelit neighbourhood bar pouring classic cocktails, local beers and natural wines until the small hours.',
    announcement: '',
    aboutTitle: 'A room made for lingering',
    about:
      'Low lights, a long walnut bar and a crate of records behind the counter. We mix the classics with care, keep a short list of seasonal signatures, and pour beer from small breweries down the road.\n\nPull up a stool, bring a friend, stay for one more.',
    coverImage: './img/cover.png',
    aboutImage: './img/cocktail.png',
    address: '12 Lantern Street',
    city: 'Old Town',
    phone: '+1 555 0142',
    email: 'hello@example.com',
    mapUrl: '',
    instagram: '',
    facebook: '',
    reservationNote: 'Walk-ins always welcome. For groups of 6 or more, give us a call.',
    hours: [
      { day: 'Monday', open: '', close: '', closed: true },
      { day: 'Tuesday', open: '17:00', close: '00:00', closed: false },
      { day: 'Wednesday', open: '17:00', close: '00:00', closed: false },
      { day: 'Thursday', open: '17:00', close: '01:00', closed: false },
      { day: 'Friday', open: '16:00', close: '02:00', closed: false },
      { day: 'Saturday', open: '16:00', close: '02:00', closed: false },
      { day: 'Sunday', open: '15:00', close: '23:00', closed: false }
    ]
  },
  menu: [
    {
      id: 1,
      category: 'Cocktails',
      name: 'Smoked Old Fashioned',
      description: 'Bourbon, demerara, angostura & orange bitters, cherrywood smoke',
      price: '$14',
      featured: true,
      sortOrder: 1
    },
    {
      id: 2,
      category: 'Cocktails',
      name: 'Amber Room Negroni',
      description: 'London dry gin, sweet vermouth, Campari, house orange twist',
      price: '$13',
      featured: true,
      sortOrder: 2
    },
    {
      id: 3,
      category: 'Cocktails',
      name: 'Yuzu Whiskey Highball',
      description: 'Japanese blended whisky, fresh yuzu, chilled soda',
      price: '$15',
      featured: false,
      sortOrder: 3
    },
    {
      id: 4,
      category: 'Wine',
      name: 'Trebbiano Pet-Nat',
      description: 'Crisp, unfiltered natural sparkling white from Abruzzo',
      price: '$12',
      featured: false,
      sortOrder: 1
    },
    {
      id: 5,
      category: 'Beer',
      name: 'Lantern Street Pilsner',
      description: 'Unfiltered local craft pilsner on draft (5.0% ABV)',
      price: '$8',
      featured: false,
      sortOrder: 1
    },
    {
      id: 6,
      category: 'Bites',
      name: 'Marinated Nocellara Olives',
      description: 'Warm citrus peel, rosemary & crushed chili',
      price: '$7',
      featured: false,
      sortOrder: 1
    }
  ],
  events: [
    {
      id: 1,
      title: 'Late Night Vinyl Sessions',
      date: '2026-11-20',
      time: 'From 21:00',
      description: 'Deep soul, jazz-funk and rare grooves spun strictly on 45s all night long.',
      imageKey: './img/crowd.png'
    },
    {
      id: 2,
      title: 'Japanese Whisky Tasting',
      date: '2026-11-27',
      time: '19:30 – 21:30',
      description: 'A guided flight of four rare single malts and blends paired with small bites.',
      imageKey: './img/detail.png'
    }
  ],
  photos: [
    { id: 1, imageKey: './img/crowd.png', caption: 'Friday nights', sortOrder: 0 },
    { id: 2, imageKey: './img/detail.png', caption: 'The house negroni', sortOrder: 1 },
    { id: 3, imageKey: './img/cocktail.png', caption: 'Stirred, never rushed', sortOrder: 2 }
  ]
};

/**
 * Load site data from localStorage or fallback to DEFAULT_SITE_DATA
 */
function loadSiteData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Could not read from localStorage, using default data.', err);
  }
  return structuredClone(DEFAULT_SITE_DATA);
}

/**
 * Save site data to localStorage
 */
function saveSiteData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Could not save to localStorage.', err);
    return false;
  }
}

/**
 * Reset site data to defaults
 */
function resetSiteData() {
  localStorage.removeItem(STORAGE_KEY);
  return structuredClone(DEFAULT_SITE_DATA);
}

