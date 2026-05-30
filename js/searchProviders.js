const SearchProviders = (() => {
  'use strict';

  const CATEGORIES = Object.freeze({
    AGGREGATOR: 'aggregator',
    DIRECT: 'direct',
    SEARCH_ENGINE: 'search_engine',
    REGIONAL: 'regional',
  });

  class BaseProvider {
    constructor(config) {
      this.name = config.name;
      this.label = config.label;
      this.category = config.category || CATEGORIES.AGGREGATOR;
      this._enabled = config.enabled !== false;
      this.description = config.description || '';
      this.version = config.version || '1.0';
    }

    get enabled() {
      return this._enabled;
    }

    set enabled(val) {
      this._enabled = !!val;
    }

    async fetch(params) {
      throw new Error(`${this.name}: fetch() not implemented`);
    }

    async normalize(data) {
      throw new Error(`${this.name}: normalize() not implemented`);
    }

    isAvailable() {
      return this.enabled;
    }

    getStatus() {
      if (!this.enabled) return 'disabled';
      return 'active';
    }
  }

  class ApiProvider extends BaseProvider {
    constructor(config) {
      super(config);
      this.fetcherFn = config.fetcherFn || null;
      this.normalizerFn = config.normalizerFn || null;
    }

    async fetch(params) {
      if (typeof this.fetcherFn !== 'function') {
        console.warn(`[SearchProviders:${this.name}] No fetcher function registered`);
        return [];
      }
      return this.fetcherFn(params);
    }

    async normalize(data) {
      if (typeof this.normalizerFn === 'function') {
        return this.normalizerFn(data);
      }
      return data;
    }
  }

  class FutureProvider extends BaseProvider {
    constructor(config) {
      super({ ...config, enabled: false });
      this.expectedVersion = config.expectedVersion || '2.0';
      this.notes = config.notes || '';
    }

    async fetch(params) {
      console.info(`[SearchProviders:${this.name}] Not yet implemented — ${this.notes}`);
      return [];
    }

    getStatus() {
      return 'future';
    }
  }

  const _registry = new Map();

  function register(provider) {
    if (!(provider instanceof BaseProvider)) {
      throw new Error('Provider must extend BaseProvider');
    }
    if (_registry.has(provider.name)) {
      console.warn(`[SearchProviders] Overwriting provider: ${provider.name}`);
    }
    _registry.set(provider.name, provider);
  }

  function get(name) {
    return _registry.get(name) || null;
  }

  function getAll() {
    return Array.from(_registry.values());
  }

  function getEnabled() {
    return getAll().filter(p => p.enabled);
  }

  function getByCategory(category) {
    return getAll().filter(p => p.category === category);
  }

  function getNames() {
    return getAll().map(p => p.name);
  }

  function enable(name) {
    const p = get(name);
    if (p) p.enabled = true;
  }

  function disable(name) {
    const p = get(name);
    if (p) p.enabled = false;
  }

  function isAvailable(name) {
    const p = get(name);
    return p ? p.isAvailable() : false;
  }

  function isRegistered(name) {
    return _registry.has(name);
  }

  function log(msg, data) {
    console.log(`[SearchProviders] ${msg}`, data || '');
  }

  function init() {
    _registry.clear();

    register(new ApiProvider({
      name: 'jsearch',
      label: 'JSearch',
      category: CATEGORIES.AGGREGATOR,
      description: 'RapidAPI JSearch — multi-source job aggregator',
      fetcherFn: () => {
        console.warn('[SearchProviders:jsearch] Use JobAPI.fetchJSearchJobs() directly');
        return [];
      },
    }));

    register(new ApiProvider({
      name: 'adzuna',
      label: 'Adzuna',
      category: CATEGORIES.AGGREGATOR,
      description: 'Adzuna — job search across Europe & Middle East',
      fetcherFn: () => {
        console.warn('[SearchProviders:adzuna] Use JobAPI.fetchAdzunaJobs() directly');
        return [];
      },
    }));

    register(new ApiProvider({
      name: 'remotive',
      label: 'Remotive',
      category: CATEGORIES.DIRECT,
      description: 'Remotive — remote-first job board',
      fetcherFn: () => {
        console.warn('[SearchProviders:remotive] Use JobAPI.fetchRemotiveJobs() directly');
        return [];
      },
    }));

    register(new FutureProvider({
      name: 'serpapi',
      label: 'SerpAPI',
      category: CATEGORIES.SEARCH_ENGINE,
      description: 'Google Search results via SerpAPI',
      notes: 'Alternative discovery layer — requires SerpAPI key',
    }));

    register(new FutureProvider({
      name: 'google_cse',
      label: 'Google Custom Search',
      category: CATEGORIES.SEARCH_ENGINE,
      description: 'Google CSE — Arabic job discovery (temporarily disabled)',
      notes: 'Arabic job discovery via googleCse.js — disabled, re-enable in config.js',
    }));

    register(new FutureProvider({
      name: 'regional_gulf',
      label: 'Gulf Regional',
      category: CATEGORIES.REGIONAL,
      description: 'Regional job sources for GCC countries',
      notes: 'Placeholder for future Gulf-specific job board APIs',
    }));

    register(new FutureProvider({
      name: 'regional_europe',
      label: 'Europe Regional',
      category: CATEGORIES.REGIONAL,
      description: 'Regional job sources for European markets',
      notes: 'Placeholder for future Europe-specific job board APIs',
    }));

    register(new FutureProvider({
      name: 'regional_asia',
      label: 'Asia Regional',
      category: CATEGORIES.REGIONAL,
      description: 'Regional job sources for Asian markets',
      notes: 'Placeholder for future Asia-specific job board APIs',
    }));

    register(new FutureProvider({
      name: 'regional_africa',
      label: 'Africa Regional',
      category: CATEGORIES.REGIONAL,
      description: 'Regional job sources for African markets',
      notes: 'Placeholder for future Africa-specific job board APIs',
    }));

    const active = getEnabled().length;
    const future = getAll().length - active;
    log(`Initialized — ${getAll().length} total, ${active} active, ${future} future/placeholder`);
  }

  return {
    init,
    register,
    get,
    getAll,
    getEnabled,
    getByCategory,
    getNames,
    enable,
    disable,
    isAvailable,
    isRegistered,
    CATEGORIES,
    BaseProvider,
    ApiProvider,
    FutureProvider,
  };
})();
