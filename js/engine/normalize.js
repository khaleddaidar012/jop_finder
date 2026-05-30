const NormalizeEngine = (() => {
  'use strict';

  const SOURCE_EMOJI = {
    jsearch: '\uD83D\uDD0E',
    adzuna: '\uD83D\uDFA3',
    remotive: '\uD83D\uDE80',
    remoteok: '\uD83C\uDF10',
    arbeitnow: '\uD83D\uDCBC',
    himalayas: '\u26F0\uFE0F',
    jooble: '\uD83D\uDCCB',
    usajobs: '\uD83C\uDDFA\uD83C\uDDF8',
    jobicy: '\u2744\uFE0F',
    reed: '\uD83D\uDCF0',
    wuzzuf: '\uD83C\uDDF8\uD83C\uDDEC',
    bayt: '\uD83C\uDF0D',
    gulftalent: '\uD83D\uDCBC',
    forasna: '\uD83D\uDFE2',
    naukrigulf: '\uD83D\uDFA3',
    linkedin: '\uD83D\uDD35',
    indeed: '\uD83D\uDFE0',
  };

  function getSourceEmoji(source) {
    return SOURCE_EMOJI[source] || '\uD83D\uDCCC';
  }

  function getSourceIconUrl(source) {
    if (typeof JobProcessor !== 'undefined') {
      return JobProcessor.getSourceIcon ? JobProcessor.getSourceIcon(source) : '';
    }
    const icons = {
      remotive: 'https://remotive.com/favicon.ico',
      remoteok: 'https://remoteok.com/favicon.ico',
      arbeitnow: 'https://arbeitnow.com/favicon.ico',
      himalayas: 'https://himalayas.app/favicon.ico',
      adzuna: 'https://www.adzuna.com/favicon.ico',
      jsearch: 'https://jsearch.p.rapidapi.com/favicon.ico',
      jooble: 'https://jooble.org/favicon.ico',
      usajobs: 'https://www.usajobs.gov/favicon.ico',
      jobicy: 'https://jobicy.com/favicon.ico',
      reed: 'https://www.reed.co.uk/favicon.ico',
    };
    return icons[source] || '';
  }

  function normalizeJob(raw) {
    if (!raw) return null;
    return {
      id: raw.id || `${raw.source || 'unk'}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      title: raw.title || 'Untitled Position',
      company: raw.company || 'Unknown Company',
      location: raw.location || 'Remote / Global',
      country: raw.country || '',
      city: raw.city || '',
      source: raw.source || 'unknown',
      sourceIcon: raw.sourceIcon || getSourceIconUrl(raw.source),
      sourceEmoji: getSourceEmoji(raw.source),
      url: raw.url || '',
      workType: raw.workType || '',
      type: raw.type || '',
      salary: raw.salary || null,
      description: raw.description || '',
      logo: raw.logo || null,
      date: raw.date || new Date().toISOString(),
      skills: Array.isArray(raw.skills) ? raw.skills : [],
      remote: raw.remote === true,
    };
  }

  function normalizeBatch(rawJobs) {
    if (!Array.isArray(rawJobs)) return [];
    return rawJobs.map(normalizeJob).filter(Boolean);
  }

  return {
    normalizeJob,
    normalizeBatch,
    getSourceEmoji,
    getSourceIconUrl,
    SOURCE_EMOJI,
  };

})();
