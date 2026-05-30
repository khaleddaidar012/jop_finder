const ExternalGoogleCSE = (() => {
  'use strict';

  /* ============================================
     🔑 PLACEHOLDER — Replace with your own keys
     ============================================ */
  const API_KEY = 'AIzaSyDoyfunTnKGsCssKVoDhuvE8mnqLqTDdoM';
  const CX      = '4260f79e322e04782';
  const API_BASE = 'https://www.googleapis.com/customsearch/v1';
  const TIMEOUT_MS = 8000;

  /* ---------- Source Detection ---------- */
  const SOURCE_DOMAIN_MAP = {
    'wuzzuf.net':      { source: 'wuzzuf',      emoji: '\uD83C\uDDF8\uD83C\uDDEC', label: 'Wuzzuf' },
    'bayt.com':        { source: 'bayt',         emoji: '\uD83C\uDF0D',             label: 'Bayt' },
    'gulftalent.com':  { source: 'gulftalent',   emoji: '\uD83D\uDCBC',             label: 'GulfTalent' },
    'forasna.com':     { source: 'forasna',      emoji: '\uD83D\uDFE2',             label: 'Forasna' },
    'naukrigulf.com':  { source: 'naukrigulf',   emoji: '\uD83D\uDFA3',             label: 'NaukriGulf' },
    'linkedin.com':    { source: 'linkedin',     emoji: '\uD83D\uDD35',             label: 'LinkedIn' },
    'indeed.com':      { source: 'indeed',       emoji: '\uD83D\uDFE0',             label: 'Indeed' },
  };

  const FALLBACK_SOURCE = { source: 'external', emoji: '\uD83C\uDF10', label: 'External' };

  function detectSource(item) {
    const link = (item.link || item.displayLink || '').toLowerCase();
    for (const [domain, info] of Object.entries(SOURCE_DOMAIN_MAP)) {
      if (link.includes(domain)) return info;
    }
    return FALLBACK_SOURCE;
  }

  /* ---------- Helpers ---------- */
  function log(msg, data) {
    console.log(`[ExternalGoogleCSE] ${msg}`, data || '');
  }

  function warn(msg, err) {
    console.warn(`[ExternalGoogleCSE] ${msg}`, err?.message || err || '');
  }

  function isConfigured() {
    return API_KEY !== 'YOUR_GOOGLE_CSE_API_KEY' && CX !== 'YOUR_CSE_ENGINE_ID';
  }

  function fetchWithTimeout(url, timeoutMs) {
    const t = timeoutMs || TIMEOUT_MS;
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), t);
    return fetch(url, { signal: ctrl.signal })
      .then(res => {
        clearTimeout(id);
        if (!res.ok) {
          return res.json().then(err => {
            throw new Error(err?.error?.message || `HTTP ${res.status}`);
          });
        }
        return res.json();
      })
      .catch(err => {
        clearTimeout(id);
        throw err;
      });
  }

  /* ============================================
     fetchGoogleCSEJobs — Main entry point
     Returns: Array of { title, url, snippet, source, sourceEmoji, raw }
     ============================================ */
  async function fetchGoogleCSEJobs(query, options = {}) {
    if (!query || !query.trim()) {
      log('Empty query, skipping');
      return [];
    }

    if (!isConfigured()) {
      warn('Not configured — set API_KEY and CX in js/external/googleCse.js');
      return [];
    }

    const safeQuery = query.trim().slice(0, 200);
    const num = options.num || 10;
    const start = options.start || 1;

    const params = new URLSearchParams({
      key: API_KEY,
      cx: CX,
      q: safeQuery,
      num: Math.min(num, 10),
      start: start,
    });

    const url = `${API_BASE}?${params.toString()}`;
    log(`Fetching CSE results for "${safeQuery.slice(0, 80)}..."`);

    try {
      const data = await fetchWithTimeout(url);
      const items = data.items || [];
      log(`Received ${items.length} raw results`);

      return items.map(item => {
        const sourceInfo = detectSource(item);
        return {
          title: item.title || 'Untitled',
          url: item.link || '',
          snippet: (item.snippet || item.htmlSnippet || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
          source: sourceInfo.source,
          sourceEmoji: sourceInfo.emoji,
          sourceLabel: sourceInfo.label,
          raw: item,
          displayLink: item.displayLink || '',
          pagemap: item.pagemap || {},
        };
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        warn('Request timed out');
      } else {
        warn('Fetch failed', err);
      }
      return [];
    }
  }

  /* ============================================
     fetchGoogleCSEJobsAllPages — Fetch multiple pages
     ============================================ */
  async function fetchGoogleCSEJobsAllPages(query, options = {}) {
    const maxTotal = options.maxResults || 20;
    const perPage = Math.min(options.perPage || 10, 10);
    const pages = Math.ceil(maxTotal / perPage);

    const allResults = [];
    const seenUrls = new Set();

    for (let i = 0; i < pages; i++) {
      const start = i * perPage + 1;
      const results = await fetchGoogleCSEJobs(query, { ...options, num: perPage, start });
      if (!results.length) break;

      for (const r of results) {
        if (!seenUrls.has(r.url)) {
          seenUrls.add(r.url);
          allResults.push(r);
        }
      }

      if (results.length < perPage) break;
    }

    log(`Total unique CSE results: ${allResults.length}`);
    return allResults;
  }

  return {
    fetchGoogleCSEJobs,
    fetchGoogleCSEJobsAllPages,
    isConfigured,
    detectSource,
    SOURCE_DOMAIN_MAP,
  };
})();
