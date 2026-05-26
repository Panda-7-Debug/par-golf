// tokens.jsx — theme + accent definitions for Par.
// All screens read from getTheme(themeName, accentName).

const PAR_ACCENTS = {
  fairway: { name: 'Fairway',  hex: 'oklch(58% 0.11 150)', soft: 'oklch(58% 0.11 150 / 0.12)' },
  slate:   { name: 'Slate',    hex: 'oklch(58% 0.11 245)', soft: 'oklch(58% 0.11 245 / 0.12)' },
  stone:   { name: 'Stone',    hex: 'oklch(48% 0.02 60)',  soft: 'oklch(48% 0.02 60 / 0.14)'  },
  amber:   { name: 'Amber',    hex: 'oklch(66% 0.13 70)',  soft: 'oklch(66% 0.13 70 / 0.14)'  },
  crimson: { name: 'Crimson',  hex: 'oklch(58% 0.16 25)',  soft: 'oklch(58% 0.16 25 / 0.12)'  },
  violet:  { name: 'Violet',   hex: 'oklch(58% 0.13 295)', soft: 'oklch(58% 0.13 295 / 0.12)' },
};

const PAR_LIGHT = {
  bg:        '#FAFAF8',
  surface:   '#FFFFFF',
  surface2:  '#F3F2EE',
  text:      '#1A1A19',
  text2:     '#6F6E6B',
  text3:     '#A09F9C',
  hairline:  'rgba(0,0,0,0.07)',
  hairline2: 'rgba(0,0,0,0.04)',
  chip:      '#F3F2EE',
  danger:    'oklch(58% 0.18 25)',
  positive:  'oklch(55% 0.11 150)',
  scrim:     'rgba(0,0,0,0.4)',
  elev:      '0 1px 2px rgba(0,0,0,.035), 0 1px 0 rgba(0,0,0,.02)',
};

const PAR_DARK = {
  bg:        '#0E0E0D',
  surface:   '#191816',
  surface2:  '#221F1C',
  text:      '#F4F3F0',
  text2:     '#9A9893',
  text3:     '#65635F',
  hairline:  'rgba(255,255,255,0.07)',
  hairline2: 'rgba(255,255,255,0.04)',
  chip:      '#221F1C',
  danger:    'oklch(65% 0.18 25)',
  positive:  'oklch(70% 0.12 150)',
  scrim:     'rgba(0,0,0,0.6)',
  elev:      '0 1px 0 rgba(255,255,255,.02), 0 1px 2px rgba(0,0,0,.4)',
};

function getTheme(themeName = 'light', accentName = 'fairway') {
  const base = themeName === 'dark' ? PAR_DARK : PAR_LIGHT;
  const accent = PAR_ACCENTS[accentName] || PAR_ACCENTS.fairway;
  return { ...base, accent: accent.hex, accentSoft: accent.soft, accentName, themeName };
}

// Helper so the score + par totals always match the per-hole arrays.
const _sum = (a) => a.reduce((x, y) => x + y, 0);
function mkRound(id, venue, course, loc, date, holes, pars) {
  return { id, venue, course, loc, date, holes, pars,
    score: _sum(holes), par: _sum(pars) };
}

// Sample data — used across artboards and the live prototype.
// Rounds carry a `venue`: 'outside' (real course) or 'sim' (indoor sim).
const PAR_ROUNDS = [
  mkRound('r9',  'sim',     'Five Iron · Soho',    'New York, NY',  'May 24, 2026',
    [4,5,4,3,4,4,5,3,5, 4,5,4,4,4,5,5,3,4], [4,5,4,3,4,4,4,3,5, 4,5,4,3,4,5,4,3,4]),
  mkRound('r7',  'outside', 'Pebble Pines GC',     'Carmel, CA',    'May 22, 2026',
    [4,5,4,3,5,4,4,3,5, 4,5,5,3,4,5,4,3,5], [4,5,4,3,4,4,4,3,5, 4,5,4,3,4,5,4,3,4]),
  mkRound('r8',  'sim',     'GOLFTEC Bay Area',    'San Mateo, CA', 'May 14, 2026',
    [4,5,4,3,4,5,4,3,5, 5,5,5,3,4,5,4,3,5], [4,5,4,3,4,4,4,3,5, 4,5,4,3,4,5,4,3,4]),
  mkRound('r6',  'outside', 'Indian Creek',        'Boise, ID',     'May 8, 2026',
    [5,6,4,4,5,5,4,4,5, 5,4,6,4,5,5,4,4,6], [4,5,4,3,4,5,4,3,5, 4,4,5,3,4,5,4,3,5]),
  mkRound('r5',  'outside', 'Riverside Muni',      'Portland, OR',  'Apr 28, 2026',
    [4,5,4,3,5,4,4,3,4, 4,5,4,3,4,5,4,3,4], [4,5,4,3,4,4,4,3,4, 4,5,4,3,4,5,4,3,4]),
  mkRound('r10', 'sim',     'Five Iron · Soho',    'New York, NY',  'Apr 18, 2026',
    [4,5,5,3,4,4,4,4,5, 4,5,5,3,4,5,4,3,4], [4,5,4,3,4,4,4,3,5, 4,5,4,3,4,5,4,3,4]),
  mkRound('r4',  'outside', 'Pine Valley GC',      'Bend, OR',      'Apr 15, 2026',
    [5,5,4,4,4,5,4,4,5, 4,6,5,3,5,4,4,4,5], [4,5,4,3,4,4,4,3,5, 4,5,4,3,4,5,4,3,5]),
  mkRound('r3',  'outside', 'Pebble Pines GC',     'Carmel, CA',    'Apr 4, 2026',
    [4,5,5,4,5,4,5,3,5, 5,5,5,4,4,5,4,3,5], [4,5,4,3,4,4,4,3,5, 4,5,4,3,4,5,4,3,5]),
  mkRound('r2',  'outside', 'Indian Creek',        'Boise, ID',     'Mar 22, 2026',
    [5,6,5,4,5,5,4,4,5, 5,5,6,4,5,5,4,4,6], [4,5,4,3,4,5,4,3,5, 4,4,5,3,4,5,4,3,5]),
  mkRound('r1',  'outside', 'Riverside Muni',      'Portland, OR',  'Mar 8, 2026',
    [4,5,4,4,5,4,4,3,4, 5,5,4,3,4,5,4,4,5], [4,5,4,3,4,4,4,3,4, 4,5,4,3,4,5,4,3,4]),
];

// Club brands a casual player might recognize — used for the brand picker.
// User can add custom brands at the bottom of the chip list.
const PAR_BRANDS = [
  'Titleist', 'Callaway', 'TaylorMade', 'Ping', 'Mizuno',
  'Cleveland', 'Cobra', 'Srixon', 'PXG', 'Wilson',
  'Odyssey', 'Honma',
];

// Clubs now carry brand + loft (degrees) + optional shaft. Loft is null for the putter.
const PAR_CLUBS = [
  { id: 'c1',  name: 'Driver',   brand: 'TaylorMade', model: 'Qi10',         loft: 9.5,  yards: 245, shaft: 'Ventus Blue 6 S' },
  { id: 'c2',  name: '3 Wood',   brand: 'Callaway',   model: 'Paradym Ai',   loft: 15,   yards: 220, shaft: '' },
  { id: 'c3',  name: '4 Hybrid', brand: 'Ping',       model: 'G430',         loft: 22,   yards: 198, shaft: '' },
  { id: 'c4',  name: '5 Iron',   brand: 'Mizuno',     model: 'JPX 923',      loft: 24,   yards: 180, shaft: 'KBS Tour 120 S' },
  { id: 'c5',  name: '6 Iron',   brand: 'Mizuno',     model: 'JPX 923',      loft: 27,   yards: 170, shaft: 'KBS Tour 120 S' },
  { id: 'c6',  name: '7 Iron',   brand: 'Mizuno',     model: 'JPX 923',      loft: 31,   yards: 160, shaft: 'KBS Tour 120 S' },
  { id: 'c7',  name: '8 Iron',   brand: 'Mizuno',     model: 'JPX 923',      loft: 35,   yards: 148, shaft: 'KBS Tour 120 S' },
  { id: 'c8',  name: '9 Iron',   brand: 'Mizuno',     model: 'JPX 923',      loft: 40,   yards: 135, shaft: 'KBS Tour 120 S' },
  { id: 'c9',  name: 'PW',       brand: 'Mizuno',     model: 'T22',          loft: 46,   yards: 120, shaft: '' },
  { id: 'c10', name: 'GW',       brand: 'Cleveland',  model: 'RTX 6',        loft: 52,   yards: 105, shaft: '' },
  { id: 'c11', name: 'SW',       brand: 'Cleveland',  model: 'RTX 6',        loft: 56,   yards:  88, shaft: '' },
  { id: 'c12', name: 'LW',       brand: 'Cleveland',  model: 'RTX 6',        loft: 60,   yards:  68, shaft: '' },
  { id: 'c13', name: 'Putter',   brand: 'Odyssey',    model: 'White Hot OG', loft: null, yards: 0,   shaft: '' },
];

Object.assign(window, { PAR_ACCENTS, getTheme, PAR_ROUNDS, PAR_CLUBS, PAR_BRANDS });
