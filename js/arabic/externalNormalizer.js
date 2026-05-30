const ExternalNormalizer = (() => {
  'use strict';

  const SOURCE_MAP = {
    'wuzzuf.net':      { source: 'wuzzuf',      sourceEmoji: '\uD83C\uDDF8\uD83C\uDDEC', label: 'Wuzzuf' },
    'bayt.com':        { source: 'bayt',         sourceEmoji: '\uD83C\uDF0D',             label: 'Bayt' },
    'gulftalent.com':  { source: 'gulftalent',   sourceEmoji: '\uD83D\uDCBC',             label: 'GulfTalent' },
    'forasna.com':     { source: 'forasna',      sourceEmoji: '\uD83D\uDFE2',             label: 'Forasna' },
    'naukrigulf.com':  { source: 'naukrigulf',   sourceEmoji: '\uD83D\uDFA3',             label: 'NaukriGulf' },
    'linkedin.com':    { source: 'linkedin',     sourceEmoji: '\uD83D\uDD35',             label: 'LinkedIn' },
    'indeed.com':      { source: 'indeed',       sourceEmoji: '\uD83D\uDFE0',             label: 'Indeed' },
  };

  function detectSource(item) {
    const link = (item.link || item.displayLink || '').toLowerCase();
    for (const [domain, info] of Object.entries(SOURCE_MAP)) {
      if (link.includes(domain)) return info;
    }
    return { source: 'arabic-job', sourceEmoji: '\uD83D\uDCCC', label: 'Job Site' };
  }

  function extractTitle(item) {
    return item.title || 'Untitled Position';
  }

  function extractSnippet(item) {
    const htmlSnippet = item.htmlSnippet || '';
    const snippet = item.snippet || '';
    const text = htmlSnippet.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    return text || snippet || '';
  }

  function detectCountryFromText(text) {
    if (!text) return '';
    const lower = text.toLowerCase();
    const countryMap = [
      { key: 'egypt',       patterns: ['egypt', 'مصر', 'cairo', 'القاهرة', 'misr', 'masr', 'الاسكندرية', 'giza'] },
      { key: 'saudi_arabia', patterns: ['saudi', 'ksa', 'السعودية', 'riyadh', 'الرياض', 'jeddah', 'جدة'] },
      { key: 'uae',          patterns: ['uae', 'dubai', 'دبي', 'abu dhabi', 'أبو ظبي', 'الامارات', 'الإمارات'] },
      { key: 'qatar',        patterns: ['qatar', 'قطر', 'doha', 'الدوحة'] },
      { key: 'kuwait',       patterns: ['kuwait', 'الكويت'] },
      { key: 'oman',         patterns: ['oman', 'عمان', 'muscat', 'مسقط'] },
      { key: 'bahrain',      patterns: ['bahrain', 'البحرين', 'manama'] },
      { key: 'jordan',       patterns: ['jordan', 'الأردن', 'amman', 'عمان'] },
      { key: 'morocco',      patterns: ['morocco', 'المغرب', 'casablanca', 'الدار البيضاء'] },
    ];
    for (const entry of countryMap) {
      for (const p of entry.patterns) {
        if (lower.includes(p)) return entry.key;
      }
    }
    return '';
  }

  function normalizeItem(item, queryLocation) {
    if (!item) return null;

    const sourceInfo = detectSource(item);
    const title = extractTitle(item);
    const snippet = extractSnippet(item);
    const searchText = `${title} ${snippet} ${queryLocation || ''}`;
    const country = detectCountryFromText(searchText);

    const locationParts = [];
    if (country) {
      locationParts.push(country.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()));
    }
    const location = locationParts.join(', ') || queryLocation || '';

    return {
      id: `cse-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      company: sourceInfo.label,
      location,
      country,
      city: '',
      source: sourceInfo.source,
      sourceIcon: '',
      sourceEmoji: sourceInfo.sourceEmoji,
      url: item.link || '',
      workType: '',
      type: 'external_listing',
      salary: null,
      description: snippet,
      logo: null,
      date: new Date().toISOString(),
      skills: [],
      remote: false,
      snippet,
    };
  }

  function normalizeBatch(items, queryLocation) {
    if (!Array.isArray(items)) return [];
    return items
      .map(item => normalizeItem(item, queryLocation))
      .filter(Boolean);
  }

  return {
    normalizeItem,
    normalizeBatch,
    detectSource,
    SOURCE_MAP,
  };

})();
