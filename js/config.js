/* ============================================
   Smart Job Finder — API Configuration
   ============================================ */

const API_CONFIG = Object.freeze({

  /* ---------- API Keys (placeholders) ---------- */
  keys: {
    adzunaAppId:     '7ee562bc',
    adzunaAppKey:    'aebf856eed2ac24429126a222a96ea6c',
    jsearch:         '189da08189ed6956df6439033a4159e860870b23',
    jooble:          '00b11bb9-59cc-4ad3-b2fe-7fe14764f3ec',
    usajobs:         'IhoPS3GAoksYwAclSQH0AakIUkBBVyhrn08A85v0PoM',
    reed:            '58bdca29-cf97-476f-b32a-b8f8eacf3e2f',
  },

  /* ---------- CORS Proxy (set to '' if not needed) ---------- */
  corsProxy: '',

  /* ---------- API Base URLs ---------- */
  endpoints: {
    remotive:   'https://remotive.com/api/remote-jobs',
    remoteok:   'https://remoteok.com/api',
    arbeitnow:  'https://arbeitnow.com/api/job-board-api',
    himalayas:  'https://himalayas.app/jobs/api',
    adzuna:     'https://api.adzuna.com/v1/api/jobs/gb/search/1',
    jsearch:    'https://jsearch.p.rapidapi.com/search',
    jooble:     'https://jooble.org/api',
    usajobs:    'https://data.usajobs.gov/api/search',
    jobicy:     'https://jobicy.com/api/v2/remote-jobs',
    reed:       'https://www.reed.co.uk/api/1.0/search',
  },

  /* ---------- Enable / Disable APIs ---------- */
  enabled: {
    remotive:   true,
    remoteok:   true,
    arbeitnow:  true,
    himalayas:  true,
    adzuna:     true,
    jsearch:    true,
    jooble:     true,
    usajobs:    false,
    jobicy:     true,
    reed:       false,
  },

  /* ---------- Request Timeout (ms) ---------- */
  timeout: 8000,

  /* ---------- Results Per Page ---------- */
  perPage: 30,
});

/* ============================================
   Google Custom Search Engine (CSE) Config
   Arabic Job Discovery Layer
   ============================================ */
const ARABIC_CSE_CONFIG = Object.freeze({
  apiKey: 'AIzaSyDoyfunTnKGsCssKVoDhuvE8mnqLqTDdoM',
  cx: '4260f79e322e04782',
  enabled: false,
  timeout: 8000,
  maxResults: 10,
});

/* ============================================
   Search Provider Registry
   Defines all current and future providers.
   Each entry: { category, enabled, notes }
   ============================================ */
const PROVIDER_REGISTRY = Object.freeze({
  categories: Object.freeze({
    AGGREGATOR:    'aggregator',
    DIRECT:        'direct',
    SEARCH_ENGINE: 'search_engine',
    REGIONAL:      'regional',
  }),

  /* ---- Current Active Providers ---- */
  jsearch:    { category: 'aggregator',    enabled: true,  notes: 'RapidAPI JSearch' },
  adzuna:     { category: 'aggregator',    enabled: true,  notes: 'Adzuna API' },
  remotive:   { category: 'direct',        enabled: true,  notes: 'Remotive remote jobs' },
  remoteok:   { category: 'direct',        enabled: true,  notes: 'RemoteOK' },
  arbeitnow:  { category: 'direct',        enabled: true,  notes: 'Arbeitnow' },
  himalayas:  { category: 'direct',        enabled: true,  notes: 'Himalayas' },
  jooble:     { category: 'aggregator',    enabled: true,  notes: 'Jooble' },
  jobicy:     { category: 'direct',        enabled: true,  notes: 'Jobicy' },
  usajobs:    { category: 'direct',        enabled: false, notes: 'USAJobs.gov' },
  reed:       { category: 'aggregator',    enabled: false, notes: 'Reed UK' },

  /* ---- Future Discovery Providers (disabled until integrated) ---- */
  serpapi:        { category: 'search_engine', enabled: false, notes: 'Google Search via SerpAPI' },
  google_cse:     { category: 'search_engine', enabled: false, notes: 'Google CSE (Arabic jobs)' },
  regional_gulf:  { category: 'regional',      enabled: false, notes: 'Gulf countries job boards' },
  regional_europe:{ category: 'regional',      enabled: false, notes: 'European job boards' },
  regional_asia:  { category: 'regional',      enabled: false, notes: 'Asian job boards' },
  regional_africa:{ category: 'regional',      enabled: false, notes: 'African job boards' },
});
