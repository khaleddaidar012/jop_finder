/* ============================================
   Smart Job Finder — Search & Filter Engine
   Professional Multi-Stage Geo-Filtering System
   ============================================ */

const JobFilters = (() => {
  'use strict';

  /* ========================================
     STAGE 0: Normalization Utility
     ======================================== */

  function normalizeLocation(loc) {
    if (loc === null || loc === undefined) return '';
    return String(loc)
      .trim()
      .toLowerCase()
      .replace(/[،,;\-–—/\\()\[\]{}'"!@#$%^&*+=<>~`|_]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ========================================
     STAGE 1: Remote Detection
     ======================================== */

  const REMOTE_KEY = 'remote';
  const REMOTE_KEYWORDS = ['remote', 'worldwide', 'global', 'anywhere', 'virtual'];

  function isRemoteQuery(query) {
    const q = normalizeLocation(query);
    return REMOTE_KEYWORDS.some(kw => q === kw);
  }

  function isExclusivelyRemote(locationText) {
    const norm = normalizeLocation(locationText);
    if (!norm) return true;
    if (REMOTE_KEYWORDS.some(kw => norm === kw)) return true;
    if (REMOTE_KEYWORDS.some(kw => norm.startsWith(kw) && !norm.replace(kw, '').trim())) return true;
    return false;
  }

  /* ========================================
     STAGE 2: Country Aliases Access
     ======================================== */

  function getAliases() {
    if (typeof COUNTRY_ALIASES !== 'undefined') return COUNTRY_ALIASES;
    return getFallbackAliases();
  }

  function getCityMap() {
    if (typeof CITY_MAP !== 'undefined') return CITY_MAP;
    return null;
  }

  function getFallbackAliases() {
    return {
      remote: ['remote', 'anywhere', 'worldwide', 'global'],
      egypt: ['egypt', 'مصر', 'misr', 'cairo', 'القاهرة'],
      saudi_arabia: ['saudi arabia', 'saudi', 'ksa', 'السعودية', 'riyadh', 'الرياض'],
      uae: ['uae', 'united arab emirates', 'emirates', 'الامارات', 'dubai', 'دبي'],
    };
  }

  /* ========================================
     STAGE 3: Country Detection from Text
     
     Determines which country a given text
     string belongs to by scanning aliases
     and city→country mappings.
     Returns: countryKey | null
     ======================================== */

  function detectCountryFromText(text, aliasTable) {
    const norm = normalizeLocation(text);
    if (!norm) return null;

    const aliases = aliasTable || getAliases();
    const scores = {};

    function isExactWordMatch(word, target) {
      if (word === target) return true;
      return false;
    }

    for (const [countryKey, aliasList] of Object.entries(aliases)) {
      if (countryKey === REMOTE_KEY) continue;
      for (const alias of aliasList) {
        const na = normalizeLocation(alias);
        if (!na || na.length < 2) continue;

        if (norm === na) { scores[countryKey] = (scores[countryKey] || 0) + 1000; continue; }

        const qWords = norm.split(/\s+/).filter(w => w.length >= 2);

        if (na.length < 4) {
          for (const word of qWords) {
            if (word === na) { scores[countryKey] = (scores[countryKey] || 0) + 80; break; }
          }
          continue;
        }

        if (norm.includes(na)) { scores[countryKey] = (scores[countryKey] || 0) + 100; continue; }
        if (na.includes(norm) && norm.length >= 3) { scores[countryKey] = (scores[countryKey] || 0) + 10; continue; }

        const aWords = na.split(/\s+/).filter(w => w.length >= 3);
        for (const nw of qWords) {
          for (const aw of aWords) {
            if (nw === aw) scores[countryKey] = (scores[countryKey] || 0) + 5;
          }
        }
      }
    }

    const cityMap = getCityMap();
    if (cityMap) {
      const normWords = norm.split(/\s+/).filter(w => w.length >= 2);
      for (const word of normWords) {
        const countries = cityMap.getCountriesForCity(word);
        if (countries) {
          for (const c of countries) {
            scores[c] = (scores[c] || 0) + 8;
          }
        }
      }
    }

    if (!Object.keys(scores).length) return null;
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    if (sorted[0][1] < 5) return null;
    return sorted[0][0];
  }

  function detectCountryFromLocation(locationText) {
    if (!locationText || !locationText.trim()) return null;
    const clean = locationText.trim();
    const norm = normalizeLocation(clean);

    if (isExclusivelyRemote(clean)) return REMOTE_KEY;

    const aliases = getAliases();
    let detected = detectCountryFromText(clean, aliases);

    if (!detected) {
      const stripped = norm
        .split(/\s+/)
        .filter(word => !REMOTE_KEYWORDS.some(kw => word === kw))
        .join(' ');
      if (stripped && stripped !== norm) {
        detected = detectCountryFromText(stripped, aliases);
      }
    }

    return detected;
  }

  /* ========================================
     STAGE 4: Extract Geo Intent from Query
     
     Parses a user query to extract both the
     intended country and (optionally) city.
     Returns: { country, city } | null
     ======================================== */

  function extractGeoIntent(query) {
    const raw = (query || '').trim();
    const q = normalizeLocation(raw);
    if (!q) return null;

    console.log('[GeoIntent] Input:', { raw, normalized: q });

    if (isRemoteQuery(raw)) {
      console.log('[GeoIntent] Detected: remote');
      return { country: REMOTE_KEY, city: null };
    }

    const aliases = getAliases();
    const countryKey = detectCountryFromText(raw, aliases);

    if (!countryKey) {
      const remoteWords = REMOTE_KEYWORDS.filter(kw => q.includes(kw));
      if (remoteWords.length > 0 && remoteWords.length === 1 && q === remoteWords[0]) {
        console.log('[GeoIntent] Detected: remote (fallback)');
        return { country: REMOTE_KEY, city: null };
      }
      console.log('[GeoIntent] No country detected');
      return null;
    }

    let detectedCity = null;
    const cityMap = getCityMap();
    if (cityMap && countryKey !== REMOTE_KEY) {
      const countryAliases = aliases[countryKey] || [];
      const qWords = q.split(/\s+/).filter(w => w.length >= 2);
      for (const word of qWords) {
        const normWord = normalizeLocation(word);
        if (!normWord || normWord.length < 2) continue;
        const countries = cityMap.getCountriesForCity(normWord);
        if (countries && countries.includes(countryKey)) {
          detectedCity = normWord;
          break;
        }
      }
    }

    const result = { country: countryKey, city: detectedCity };
    console.log('[GeoIntent] Detected:', result);
    return result;
  }

  /* ========================================
     STAGE 5: Strict Country Filter
     
     Returns only jobs whose detected country
     matches the target country.
     Rejects unrelated countries and pure
     remote jobs (unless target is remote).
     ======================================== */

  function normalizeCountry(input) {
    if (!input) return null;
    const text = normalizeLocation(String(input));
    if (!text || text.length < 2) return null;

    const aliases = getAliases();
    for (const [countryKey, aliasList] of Object.entries(aliases)) {
      if (countryKey === REMOTE_KEY) continue;
      for (const alias of aliasList) {
        const na = normalizeLocation(alias);
        if (!na || na.length < 2) continue;
        if (text === na || text.includes(na) || na.includes(text)) {
          return countryKey;
        }
      }
    }
    return null;
  }

  function enrichJobCountry(job) {
    if (job.countryNormalized) return job.countryNormalized;

    const candidates = [
      job.detectedCountry,
      job.country,
      job.location,
      job.city,
      job.description || job.snippet,
    ];

    for (const val of candidates) {
      if (!val) continue;
      const resolved = normalizeCountry(val);
      if (resolved) {
        job.countryNormalized = resolved;
        return resolved;
      }
    }

    job.countryNormalized = null;
    return null;
  }

  function filterByCountry(jobs, countryQuery) {
    if (!countryQuery || !countryQuery.trim()) return jobs;

    const rawQuery = countryQuery.trim();

    if (isRemoteQuery(rawQuery)) {
      const result = jobs.filter(j => {
        if (j.remote === true) return true;
        if (j.isRemote === true) return true;
        if (j.workType === 'remote') return true;
        const loc = normalizeLocation(j.location || '');
        return isExclusivelyRemote(loc);
      });
      return result;
    }

    const intent = extractGeoIntent(rawQuery);

    if (!intent || !intent.country) {
      return jobs;
    }

    if (intent.country === REMOTE_KEY) {
      const result = jobs.filter(j => {
        if (j.remote === true) return true;
        if (j.isRemote === true) return true;
        if (j.workType === 'remote') return true;
        const loc = normalizeLocation(j.location || '');
        return isExclusivelyRemote(loc);
      });
      return result;
    }

    const aliases = getAliases();
    const countryAliases = aliases[intent.country];
    if (!countryAliases || !countryAliases.length) {
      return jobs;
    }

    const matched = jobs.filter(job => {
      const jobCountry = enrichJobCountry(job);

      if (jobCountry === intent.country) {
        if (!intent.city) return true;
        const loc = normalizeLocation(job.location || '');
        const city = normalizeLocation(job.city || '');
        return loc.includes(intent.city) || city.includes(intent.city);
      }

      if (jobCountry === REMOTE_KEY || isExclusivelyRemote(job.location || '')) {
        if (!job.country && !job.countryNormalized) return true;
        if (countryAliases.some(a => normalizeLocation(a) === normalizeLocation(job.country || ''))) return true;
        return false;
      }

      if (!jobCountry) {
        const loc = normalizeLocation(job.location || '');
        if (loc && countryAliases.some(a => {
          const na = normalizeLocation(a);
          return na.length >= 2 && (loc.includes(na) || loc.includes(intent.country));
        })) return true;
        const city = normalizeLocation(job.city || '');
        if (city && countryAliases.some(a => {
          const na = normalizeLocation(a);
          return na.length >= 2 && (city.includes(na) || city === na);
        })) return true;
        return true;
      }

      if (jobCountry && jobCountry !== intent.country) {
        const jcn = normalizeLocation(jobCountry);
        if (countryAliases.some(a => {
          const na = normalizeLocation(a);
          return na.length >= 2 && (jcn === na || jcn.includes(na) || na.includes(jcn));
        })) return true;
        return false;
      }

      return false;
    });

    return matched;
  }

  /* ========================================
     Hard Country Firewall
     
     Final safety net: rejects any job whose
     detected country doesn't match the target.
     Used by the aggregator (app.js) and
     rendering layer for double-validation.
     ======================================== */

  function hardCountryFirewall(job, targetCountry) {
    if (!targetCountry || !targetCountry.trim()) return true;

    const t = normalizeLocation(targetCountry.trim());

    if (isRemoteQuery(t)) {
      return job.remote === true || job.isRemote === true || job.workType === 'remote';
    }

    const intent = extractGeoIntent(t);
    if (!intent || !intent.country) return true;

    if (intent.country === REMOTE_KEY) {
      return job.remote === true || job.isRemote === true || job.workType === 'remote';
    }

    const jobCountry = enrichJobCountry(job);

    if (!jobCountry) {
      const loc = normalizeLocation(job.location || '');
      const aliases = getAliases();
      const countryAliases = aliases[intent.country];
      if (loc && countryAliases) {
        if (countryAliases.some(a => {
          const na = normalizeLocation(a);
          return na.length >= 2 && (loc.includes(na) || loc.includes(intent.country));
        })) return true;
      }
      const city = normalizeLocation(job.city || '');
      if (city && countryAliases) {
        if (countryAliases.some(a => {
          const na = normalizeLocation(a);
          return na.length >= 2 && (city.includes(na) || city === na);
        })) return true;
      }
      return true;
    }

    if (jobCountry === intent.country) return true;

    const jcn = normalizeLocation(jobCountry);
    const aliases = getAliases();
    const countryAliases = aliases[intent.country];
    if (countryAliases) {
      if (countryAliases.some(a => {
        const na = normalizeLocation(a);
        return na.length >= 2 && (jcn === na || jcn.includes(na) || na.includes(jcn));
      })) return true;
    }

    return false;
  }

  /* ========================================
     Individual Filter Functions
     ======================================== */

  const COMPOUND_MAP = (() => {
    const map = {
      'fullstack': ['full stack'], 'fulltime': ['full time'], 'parttime': ['part time'],
      'frontend': ['front end', 'front-end'], 'backend': ['back end', 'back-end'],
      'devops': ['dev ops', 'dev-ops'], 'nodejs': ['node js', 'node.js'],
      'typescript': ['type script', 'type-script'], 'javascript': ['java script'],
      'webdev': ['web dev'], 'webdeveloper': ['web developer'],
      'reactjs': ['react js', 'react.js'], 'vuejs': ['vue js', 'vue.js'],
      'angularjs': ['angular js', 'angular.js'], 'fullstackjs': ['full stack js'],
      'freelance': ['free lance'], 'lifestyle': ['life style'],
      'database': ['data base'], 'machinelearning': ['machine learning'],
      'deeplearning': ['deep learning'], 'aiengineer': ['ai engineer'],
      'mlops': ['ml ops'], 'dataengineering': ['data engineering'],
      'softwareengineer': ['software engineer'], 'datascientist': ['data scientist'],
      'productmanager': ['product manager'], 'projectmanager': ['project manager'],
      'uidesigner': ['ui designer'], 'uxdesigner': ['ux designer'],
      'graphicdesigner': ['graphic designer'], 'contentwriter': ['content writer'],
      'csharp': ['c sharp', 'c#'], 'cpp': ['c plus plus', 'c++'],
    };
    const reverse = {};
    for (const [compound, variants] of Object.entries(map)) {
      for (const v of variants) {
        const key = v.replace(/[^a-z0-9]/g, '');
        if (!reverse[key]) reverse[key] = [];
        if (!reverse[key].includes(compound)) reverse[key].push(compound);
      }
    }
    return { forward: map, reverse };
  })();

  function expandSearchTerms(terms) {
    const expanded = [];
    for (const t of terms) {
      expanded.push(t);
      const fwd = COMPOUND_MAP.forward[t];
      if (fwd) { for (const v of fwd) expanded.push(v); }
      const rev = COMPOUND_MAP.reverse[t];
      if (rev) { for (const v of rev) expanded.push(v); }
    }
    return expanded;
  }

  function filterBySearch(jobs, query) {
    if (!query || !query.trim()) return jobs;
    const q = normalizeLocation(query);
    const rawTerms = q.split(/\s+/).filter(Boolean);
    if (!rawTerms.length) return jobs;
    const terms = expandSearchTerms(rawTerms);
    return jobs.filter(job => {
      const title = normalizeLocation(job.title);
      const company = normalizeLocation(job.company);
      const description = normalizeLocation(job.description || job.snippet || '');
      const location = normalizeLocation(job.location || '');
      return terms.some(term =>
        title.includes(term) ||
        company.includes(term) ||
        description.includes(term) ||
        location.includes(term)
      );
    });
  }

  function filterByRemote(jobs, remoteOnly) {
    if (!remoteOnly) return jobs;
    return jobs.filter(job => job.remote === true || job.isRemote === true);
  }

  function filterBySource(jobs, sources) {
    if (!sources || !sources.length) return jobs;
    const set = new Set(sources.map(s => s.toLowerCase().trim()));
    return jobs.filter(job => set.has((job.source || '').toLowerCase()));
  }

  function filterByLocation(jobs, location) {
    return filterByCountry(jobs, location);
  }

  function filterByType(jobs, type) {
    if (!type || !type.trim()) return jobs;
    const t = normalizeLocation(type);
    return jobs.filter(job => normalizeLocation(job.type).includes(t));
  }

  function filterByWorkType(jobs, workType) {
    if (!workType || !workType.trim()) return jobs;
    return jobs.filter(job => (job.workType || '') === workType.toLowerCase().trim());
  }

  function filterByDate(jobs, datePosted) {
    if (!datePosted) return jobs;
    const map = { '24h': 1, '3d': 3, '7d': 7, '30d': 30 };
    const days = map[datePosted];
    if (!days) return jobs;
    const cutoff = Date.now() - days * 86400000;
    return jobs.filter(job => new Date(job.date || 0).getTime() >= cutoff);
  }

  function filterBySalary(jobs, salary) {
    if (!salary) return jobs;
    const min = Number(salary);
    if (!min) return jobs;
    return jobs.filter(job => {
      if (!job.salary) return false;
      const nums = job.salary.replace(/[^0-9.]/g, ' ').trim().split(/\s+/).map(Number);
      return nums.some(n => n >= min);
    });
  }

  /* ========================================
     Combined Filter (AND logic)
     ======================================== */

  function applyAllFilters(jobs, filters = {}) {
    if (!Array.isArray(jobs)) return [];
    let result = jobs;
    var stages = ['search','remote','source','location','type','workType','date','salary'];
    var fns = [filterBySearch, filterByRemote, filterBySource, filterByLocation, filterByType, filterByWorkType, filterByDate, filterBySalary];
    var fkeys = ['query','remoteOnly','sources','location','type','workType','datePosted','salary'];
    for (var si = 0; si < stages.length; si++) {
      var before = result.length;
      result = fns[si](result, filters[fkeys[si]]);
      var after = result.length;
      if (after !== before) {
        console.log('[FilterDebug] ' + stages[si] + ': ' + before + ' → ' + after + ' (filter=' + JSON.stringify(filters[fkeys[si]]) + ')');
      }
    }
    return result;
  }

  /* ========================================
     Utilities
     ======================================== */

  function getAvailableSources(jobs) {
    const set = new Set();
    jobs.forEach(j => { if (j.source) set.add(j.source); });
    return Array.from(set).sort();
  }

  function getSourceCounts(jobs) {
    const counts = {};
    jobs.forEach(j => {
      const src = j.source || 'unknown';
      counts[src] = (counts[src] || 0) + 1;
    });
    return counts;
  }

  function getCountryDisplayName(countryKey) {
    const names = {
      remote: 'Remote', egypt: 'Egypt', saudi_arabia: 'Saudi Arabia', uae: 'UAE',
      qatar: 'Qatar', kuwait: 'Kuwait', oman: 'Oman', bahrain: 'Bahrain',
      jordan: 'Jordan', lebanon: 'Lebanon', iraq: 'Iraq', turkey: 'Turkey',
      morocco: 'Morocco', tunisia: 'Tunisia', algeria: 'Algeria', sudan: 'Sudan',
      libya: 'Libya', yemen: 'Yemen', palestine: 'Palestine', syria: 'Syria',
      usa: 'USA', canada: 'Canada', uk: 'UK', germany: 'Germany',
      france: 'France', italy: 'Italy', spain: 'Spain', netherlands: 'Netherlands',
      switzerland: 'Switzerland', sweden: 'Sweden', norway: 'Norway', denmark: 'Denmark',
      finland: 'Finland', ireland: 'Ireland', austria: 'Austria', belgium: 'Belgium',
      poland: 'Poland', czech_republic: 'Czech Republic', portugal: 'Portugal',
      greece: 'Greece', hungary: 'Hungary', romania: 'Romania', ukraine: 'Ukraine',
      russia: 'Russia', india: 'India', china: 'China', japan: 'Japan',
      south_korea: 'South Korea', singapore: 'Singapore', malaysia: 'Malaysia',
      indonesia: 'Indonesia', thailand: 'Thailand', vietnam: 'Vietnam',
      philippines: 'Philippines', pakistan: 'Pakistan', bangladesh: 'Bangladesh',
      australia: 'Australia', new_zealand: 'New Zealand', south_africa: 'South Africa',
      nigeria: 'Nigeria', kenya: 'Kenya', brazil: 'Brazil', mexico: 'Mexico',
      argentina: 'Argentina', colombia: 'Colombia', chile: 'Chile',
    };
    return names[countryKey] || countryKey.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function noResultsMessage(filters) {
    const parts = [];
    if (filters.query) parts.push(`"${filters.query}"`);
    if (filters.location) parts.push(`in "${filters.location}"`);
    if (filters.workType) parts.push(`(${filters.workType})`);
    if (filters.sources && filters.sources.length) {
      if (filters.sources.length === 1) parts.push(`from ${filters.sources[0]}`);
      else parts.push(`from ${filters.sources.length} sources`);
    }
    if (filters.remoteOnly) parts.push('(remote only)');

    const intent = filters.location ? extractGeoIntent(filters.location) : null;
    let message;

    if (intent && intent.country && intent.country !== REMOTE_KEY) {
      const displayName = getCountryDisplayName(intent.country);
      message = `No jobs found for ${displayName}`;
      if (filters.query) message = `No jobs found for "${filters.query}" in ${displayName}`;
    } else if (parts.length) {
      message = `No jobs found for ${parts.join(' ')}`;
    } else {
      message = 'No jobs match the current filters';
    }

    if (intent && intent.country && intent.country !== REMOTE_KEY) {
      message += ' Try broadening your search or searching "Remote" for positions.';
    } else if (filters.location && !isRemoteQuery(filters.location)) {
      message += ' Try searching "Remote" or a specific country name.';
    }

    return message;
  }

  /* ========================================
     Public API
     ======================================== */

  return {
    filterBySearch,
    filterByRemote,
    filterBySource,
    filterByCountry,
    filterByLocation,
    filterByType,
    filterByWorkType,
    filterByDate,
    filterBySalary,
    applyAllFilters,
    hardCountryFirewall,
    getAvailableSources,
    getSourceCounts,
    noResultsMessage,
    normalizeLocation,
    isRemoteQuery,
    detectCountryFromLocation,
    detectCountryFromText,
    extractGeoIntent,
    getCountryDisplayName,
  };

})();
