/* ============================================
   Smart Job Finder — API Quota Tracker
   ============================================ */

const QuotaTracker = (() => {
  'use strict';

  const STORAGE_KEY = 'sjf-quotas';

  /* ---------- Default limits per API ---------- */
  const DEFAULT_LIMITS = {
    remotive:   { limit: 100, enabled: true },
    remoteok:   { limit: 100, enabled: true },
    arbeitnow:  { limit: 50,  enabled: true },
    himalayas:  { limit: 50,  enabled: true },
    adzuna:     { limit: 100, enabled: true },
    jsearch:    { limit: 50,  enabled: true },
    jooble:     { limit: 100, enabled: true },
    usajobs:    { limit: 50,  enabled: false },
    jobicy:     { limit: 50,  enabled: true },
    reed:       { limit: 100, enabled: false },
  };

  /* ---------- Read / Write storage ---------- */
  function readStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* corrupted data, reset */ }
    return null;
  }

  function writeStore(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  /* ---------- Init defaults (called once) ---------- */
  function initDefaults() {
    const existing = readStore();
    if (existing) return existing;

    const store = {};
    for (const [name, cfg] of Object.entries(DEFAULT_LIMITS)) {
      store[name] = { used: 0, limit: cfg.limit, enabled: cfg.enabled };
    }
    writeStore(store);
    return store;
  }

  /* ---------- Get quota for one API ---------- */
  function getQuota(apiName) {
    const store = readStore();
    if (!store || !store[apiName]) return null;
    return { ...store[apiName] };
  }

  /* ---------- Increment usage count ---------- */
  function increaseQuota(apiName) {
    const store = readStore() || initDefaults();
    if (!store[apiName]) return;
    store[apiName].used = Math.min(store[apiName].used + 1, store[apiName].limit);
    writeStore(store);
    return { ...store[apiName] };
  }

  /* ---------- Get status color based on usage ---------- */
  function getApiStatus(apiName) {
    const quota = getQuota(apiName);
    if (!quota) return 'unknown';
    if (!quota.enabled) return 'disabled';
    const pct = (quota.used / quota.limit) * 100;
    if (pct >= 100) return 'critical';
    if (pct >= 80)  return 'warning';
    return 'active';
  }

  /* ---------- Get usage percentage ---------- */
  function getUsagePercent(apiName) {
    const quota = getQuota(apiName);
    if (!quota || !quota.limit) return 0;
    return Math.min(100, Math.round((quota.used / quota.limit) * 100));
  }

  /* ---------- Toggle enabled/disabled ---------- */
  function toggleApi(apiName) {
    const store = readStore() || initDefaults();
    if (!store[apiName]) return false;
    store[apiName].enabled = !store[apiName].enabled;
    writeStore(store);
    return store[apiName].enabled;
  }

  /* ---------- Reset all usage to zero ---------- */
  function resetQuota() {
    const store = readStore() || {};
    for (const name of Object.keys(store)) {
      store[name].used = 0;
      if (DEFAULT_LIMITS[name]) {
        store[name].limit = DEFAULT_LIMITS[name].limit;
      }
    }
    writeStore(store);
  }

  /* ---------- Get all quotas sorted by name ---------- */
  function getAllQuotas() {
    const store = readStore() || initDefaults();
    return Object.entries(store)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, data]) => ({
        name,
        ...data,
        status: getApiStatus(name),
        percent: getUsagePercent(name),
      }));
  }

  /* ---------- Check if API is enabled (respects quota limits) ---------- */
  function isApiAvailable(apiName) {
    const quota = getQuota(apiName);
    if (!quota) return false;
    if (!quota.enabled) return false;
    if (quota.used >= quota.limit) return false;
    return true;
  }

  /* ---------- Public API ---------- */
  return {
    initDefaults,
    getQuota,
    increaseQuota,
    getApiStatus,
    getUsagePercent,
    toggleApi,
    resetQuota,
    getAllQuotas,
    isApiAvailable,
  };

})();
