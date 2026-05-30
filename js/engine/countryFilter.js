const CountryFilterEngine = (() => {
  'use strict';

  function normalize(str) {
    return (str || '')
      .toLowerCase()
      .trim()
      .replace(/[،,;\-–—/\\()\[\]{}'"!@#$%^&*+=<>~`|_]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getAliases() {
    if (typeof COUNTRY_ALIASES !== 'undefined') return COUNTRY_ALIASES;
    return null;
  }

  function resolveCountryKey(input) {
    const norm = normalize(input);
    if (!norm) return null;

    const remoteWords = ['remote', 'anywhere', 'worldwide', 'global', '\u0639\u0646 \u0628\u0639\u062F', '\u0639\u0627\u0644\u0645\u064A'];
    for (const rw of remoteWords) {
      if (norm === rw) return 'remote';
    }

    const aliases = getAliases();
    if (!aliases) return norm;

    for (const [countryKey, aliasList] of Object.entries(aliases)) {
      for (const alias of aliasList) {
        const na = normalize(alias);
        if (!na || na.length < 2) continue;
        if (norm === na || norm.includes(na) || na.includes(norm)) {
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
      const resolved = resolveCountryKey(val);
      if (resolved && resolved !== 'remote') {
        job.countryNormalized = resolved;
        return resolved;
      }
    }

    job.countryNormalized = null;
    return null;
  }

  function getJobCountry(job) {
    return enrichJobCountry(job);
  }

  function matchesCountry(job, resolved, aliases) {
    const jobCountry = enrichJobCountry(job);

    if (!jobCountry) {
      const loc = normalize(job.location || '');
      if (loc && aliases && aliases[resolved]) {
        if (aliases[resolved].some(a => {
          const na = normalize(a);
          return na.length >= 2 && (loc.includes(na) || loc.includes(resolved));
        })) return true;
      }
      const city = normalize(job.city || '');
      if (city && aliases && aliases[resolved]) {
        if (aliases[resolved].some(a => {
          const na = normalize(a);
          return na.length >= 2 && (city.includes(na) || city === na);
        })) return true;
      }
      return true;
    }

    if (jobCountry === resolved) return true;

    const jcn = normalize(jobCountry);
    if (aliases && aliases[resolved]) {
      if (aliases[resolved].some(a => {
        const na = normalize(a);
        return na.length >= 2 && (jcn === na || jcn.includes(na) || na.includes(jcn));
      })) return true;
    }

    return false;
  }

  function strictFilter(jobs, targetCountry) {
    if (!Array.isArray(jobs)) return [];
    if (!targetCountry || !targetCountry.trim()) return jobs;

    const resolved = resolveCountryKey(targetCountry);
    if (!resolved) return jobs;

    if (resolved === 'remote') {
      return jobs.filter(j => j.remote === true || j.workType === 'remote');
    }

    const aliases = getAliases();

    return jobs.filter(job => matchesCountry(job, resolved, aliases));
  }

  function softFilter(jobs, targetCountry) {
    if (!Array.isArray(jobs)) return [];
    if (!targetCountry || !targetCountry.trim()) return jobs;

    if (typeof JobFilters !== 'undefined' && typeof JobFilters.filterByCountry === 'function') {
      return JobFilters.filterByCountry(jobs, targetCountry);
    }

    return strictFilter(jobs, targetCountry);
  }

  return {
    strictFilter,
    softFilter,
    resolveCountryKey,
    normalize,
  };

})();
