const DeduplicateEngine = (() => {
  'use strict';

  function normalize(str) {
    return (str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 60);
  }

  function getCompositeKey(job) {
    const title = normalize(job.title);
    const company = normalize(job.company);
    return `${title}||${company}`;
  }

  function deduplicate(jobs) {
    if (!Array.isArray(jobs)) return [];
    const seen = new Map();
    const results = [];

    for (const job of jobs) {
      if (!job) continue;
      const key = getCompositeKey(job);
      if (!seen.has(key)) {
        seen.set(key, job);
        results.push(job);
      }
    }

    return results;
  }

  function deduplicateWithScore(jobs) {
    if (!Array.isArray(jobs)) return [];
    const seen = new Map();

    function score(job) {
      let s = 0;
      if (job.title && job.title !== 'Untitled Position') s += 15;
      if (job.company && job.company !== 'Unknown Company') s += 12;
      if (job.location && job.location !== 'Remote / Global') s += 8;
      if (job.url) s += 10;
      if (job.description && job.description.length > 50) s += 10;
      if (job.salary) s += 15;
      if (job.skills && job.skills.length) s += 5;
      if (job.logo) s += 8;
      if (job.date) {
        const age = Date.now() - new Date(job.date).getTime();
        if (age < 86400000) s += 10;
        else if (age < 604800000) s += 5;
      }
      return s;
    }

    for (const job of jobs) {
      if (!job) continue;
      const key = getCompositeKey(job);
      if (seen.has(key)) {
        const existing = seen.get(key);
        if (score(job) > score(existing)) {
          seen.set(key, job);
        }
      } else {
        seen.set(key, job);
      }
    }

    return Array.from(seen.values());
  }

  return {
    deduplicate,
    deduplicateWithScore,
    getCompositeKey,
  };

})();
