const GoogleCSE = (() => {
  'use strict';

  const API_BASE = 'https://www.googleapis.com/customsearch/v1';
  const TIMEOUT_MS = 8000;

  function getConfig() {
    if (typeof ARABIC_CSE_CONFIG !== 'undefined') {
      return ARABIC_CSE_CONFIG;
    }
    return { apiKey: '', cx: '' };
  }

  function isConfigured() {
    const cfg = getConfig();
    return !!(cfg.apiKey && cfg.cx && cfg.enabled !== false);
  }

  function log(msg, data) {
    console.log(`[GoogleCSE] ${msg}`, data || '');
  }

  function warn(msg, err) {
    console.warn(`[GoogleCSE] ${msg}`, err?.message || err || '');
  }

  function buildUrl(query) {
    const cfg = getConfig();
    const params = new URLSearchParams({
      key: cfg.apiKey,
      cx: cfg.cx,
      q: query,
      num: 10,
    });
    return `${API_BASE}?${params.toString()}`;
  }

  function search(query) {
    if (!query || !query.trim()) {
      return Promise.resolve({ items: [], error: null });
    }

    if (!isConfigured()) {
      warn('Google CSE not configured. Set ARABIC_CSE_CONFIG.apiKey and cx in config.js');
      return Promise.resolve({ items: [], error: 'CSE not configured' });
    }

    const url = buildUrl(query.trim());
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), TIMEOUT_MS);

    log(`Fetching: ${query.slice(0, 100)}...`);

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
      .then(data => {
        const items = data.items || [];
        log(`Returned ${items.length} results`);
        return { items, error: null, searchInfo: data.searchInformation || null };
      })
      .catch(err => {
        clearTimeout(id);
        if (err.name === 'AbortError') {
          warn('Request timed out');
          return { items: [], error: 'timeout' };
        }
        warn(`Search failed: ${err.message}`);
        return { items: [], error: err.message };
      });
  }

  async function searchAllQueries(queries) {
    if (!queries || !queries.length) return { items: [], errors: [] };

    const promises = queries.map(q => search(q));
    const results = await Promise.allSettled(promises);

    const allItems = [];
    const errors = [];
    const seenUrls = new Set();

    for (const result of results) {
      if (result.status === 'fulfilled' && result.value.items) {
        for (const item of result.value.items) {
          if (!seenUrls.has(item.link)) {
            seenUrls.add(item.link);
            allItems.push(item);
          }
        }
      }
      if (result.status === 'rejected') {
        errors.push(result.reason?.message || 'unknown error');
      }
    }

    log(`Total unique items across queries: ${allItems.length}`);
    return { items: allItems, errors: errors.length ? errors : undefined };
  }

  return {
    search,
    searchAllQueries,
    isConfigured,
  };

})();
