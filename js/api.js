/* ============================================
   Smart Job Finder — Multi-API Integration
   ============================================ */

const JobAPI = (() => {
  'use strict';

  /* ========================================
     Normalized Job Schema
     ========================================
     {
       title:       string,
       company:     string,
       location:    string,
       country:     string,
       city:        string,
       url:         string,
       source:      string,
       sourceIcon:  string,
       type:        string,
       workType:    string ('remote'|'hybrid'|'onsite'|''),
       salary:      string,
       date:        string (ISO),
       logo:        string (URL),
       description: string,
       skills:      string[],
     }
     ======================================== */

  /* ========================================
     Helpers
     ======================================== */
  const log = (source, msg, data) =>
    console.log(`[JobAPI:${source}]`, msg, data || '');

  const warn = (source, msg, err) =>
    console.warn(`[JobAPI:${source}] ${msg}`, err?.message || err || '');

  function proxy(url) {
    return API_CONFIG.corsProxy
      ? `${API_CONFIG.corsProxy}${encodeURIComponent(url)}`
      : url;
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs) {
    const t = timeoutMs || API_CONFIG.timeout;
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), t);
    try {
      const res = await fetch(proxy(url), { ...options, signal: ctrl.signal, mode: 'cors' });
      clearTimeout(id);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      clearTimeout(id);
      if (err instanceof TypeError && err.message.includes('fetch')) {
        warn('network', `CORS or network error for ${url.slice(0, 80)}`, err);
      }
      throw err;
    }
  }

  function safeStr(val, fallback = '') {
    if (val === null || val === undefined) return fallback;
    const s = String(val).trim();
    return s || fallback;
  }

  function trimHtml(str) {
    if (!str) return '';
    return str
      .replace(/<[^>]*>/g, '')
      .replace(/&[^;]+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 500);
  }

  function isoDate(raw) {
    if (!raw) return new Date().toISOString();
    const d = new Date(raw);
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }

  function daysSince(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return Infinity;
    return (Date.now() - d.getTime()) / 86400000;
  }

  function dedupKey(job) {
    const t = safeStr(job.title).toLowerCase().slice(0, 50);
    const c = safeStr(job.company).toLowerCase().slice(0, 50);
    const u = safeStr(job.url).toLowerCase().slice(0, 120);
    return `${t}|${c}|${u}`;
  }

  function detectWorkType(location, type, title, description) {
    const loc = (location || '').toLowerCase();
    const typ = (type || '').toLowerCase();
    const tit = (title || '').toLowerCase();
    const desc = (description || '').toLowerCase();
    const remoteWords = ['remote','anywhere','virtual','telecommute','work from home','wfh','home office','distributed','fully remote','100% remote'];
    const hybridWords = ['hybrid','partial remote','remote-friendly','flexible','mix of remote','some remote'];
    const onsiteWords = ['on-site','onsite','in-office','on premise','in office','office based','site based'];
    for (const kw of remoteWords) { if (loc.includes(kw)||typ.includes(kw)||tit.includes(kw)||desc.includes(kw)) return 'remote'; }
    for (const kw of hybridWords) { if (loc.includes(kw)||typ.includes(kw)||tit.includes(kw)||desc.includes(kw)) return 'hybrid'; }
    for (const kw of onsiteWords) { if (loc.includes(kw)||typ.includes(kw)||tit.includes(kw)||desc.includes(kw)) return 'onsite'; }
    if (!loc||loc==='remote'||loc==='remote / global'||loc==='worldwide'||loc==='anywhere') return 'remote';
    return 'onsite';
  }

  const KNOWN_SKILLS = [
    'javascript','typescript','python','java','c#','c++','ruby','php','go','golang','rust','swift','kotlin',
    'react','angular','vue','svelte','node.js','node','express','django','flask','rails','spring','laravel',
    'html','css','scss','sass','tailwind','bootstrap','jquery',
    'sql','mysql','postgresql','mongodb','redis','elasticsearch','dynamodb','firebase',
    'aws','azure','gcp','google cloud','docker','kubernetes','k8s','terraform','ansible','jenkins','ci/cd',
    'git','github','gitlab','bitbucket',
    'rest','graphql','grpc','api','microservices',
    'machine learning','ml','deep learning','ai','data science','nlp','computer vision',
    'agile','scrum','jira','confluence',
    'figma','sketch','adobe xd','photoshop','illustrator',
    'redux','mobx','next.js','nextjs','nuxt.js','nuxtjs','gatsby','webpack','vite','babel','eslint',
    'jest','mocha','chai','cypress','playwright','testing library',
    'linux','unix','bash','powershell','shell','nginx','apache',
    'tableau','power bi','looker','pandas','numpy','r','matlab',
    'salesforce','sap','oracle','dynamics','sharepoint',
    'blockchain','solidity','web3','ethereum','smart contracts',
  ];

  function extractSkills(description, title) {
    if (!description && !title) return [];
    const text = ((description||'')+' '+(title||'')).toLowerCase();
    const found = new Set();
    for (const skill of KNOWN_SKILLS) {
      const regex = new RegExp('\\b'+skill.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/#/g,'\\#')+'\\b','i');
      if (regex.test(text)) found.add(skill);
    }
    return Array.from(found).slice(0,6);
  }

  function getSourceIcon(source) {
    const icons = {
      remotive:'https://remotive.com/favicon.ico',remoteok:'https://remoteok.com/favicon.ico',
      arbeitnow:'https://arbeitnow.com/favicon.ico',himalayas:'https://himalayas.app/favicon.ico',
      adzuna:'https://www.adzuna.com/favicon.ico',jsearch:'https://jsearch.p.rapidapi.com/favicon.ico',
      jooble:'https://jooble.org/favicon.ico',usajobs:'https://www.usajobs.gov/favicon.ico',
      jobicy:'https://jobicy.com/favicon.ico',reed:'https://www.reed.co.uk/favicon.ico',
    };
    return icons[source]||'';
  }

  function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff/86400000);
    const hours = Math.floor(diff/3600000);
    const minutes = Math.floor(diff/60000);
    if (days > 30) return `${Math.floor(days/30)}mo ago`;
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'just now';
  }

  function parseLocation(location) {
    const loc = (location||'').trim();
    if (!loc) return {country:'',city:''};

    const REMOTE_PREFIXES = ['remote','remote / global','worldwide','anywhere','global','work from home','virtual','telecommute','fully remote','100% remote'];

    const locLower = loc.toLowerCase();

    const isRemote = REMOTE_PREFIXES.some(p => locLower === p || locLower.startsWith(p + ',') || locLower.startsWith(p + '-'));

    const knownCountries = ['usa','united states','canada','uk','united kingdom','germany','france','spain','italy',
      'netherlands','belgium','switzerland','sweden','norway','denmark','finland','australia','new zealand',
      'japan','china','india','brazil','mexico','argentina','chile','colombia','peru','south africa','egypt',
      'nigeria','kenya','morocco','tunisia','algeria','uae','united arab emirates','dubai','saudi arabia',
      'saudi','qatar','kuwait','oman','bahrain','jordan','lebanon','turkey','iran','pakistan','bangladesh','singapore',
      'malaysia','indonesia','thailand','vietnam','philippines','south korea','taiwan','hong kong','russia',
      'poland','czech republic','austria','hungary','romania','ukraine','greece','portugal','ireland','israel',
    ];

    const knownCities = ['dubai','cairo','riyadh','jeddah','doha','kuwait city','manama','muscat','amman','beirut',
      'istanbul','tel aviv','casablanca','tunis','algiers','rabat',
      'new york','london','paris','berlin','tokyo','sydney','toronto','san francisco','los angeles',
      'chicago','seattle','boston','miami','austin','denver','portland','atlanta','washington',
      'madrid','barcelona','rome','milan','amsterdam','munich','hong kong','singapore'];

    const stateCodes = ['al','ak','az','ar','ca','co','ct','de','fl','ga','hi','id','il','in','ia','ks',
      'ky','la','me','md','ma','mi','mn','ms','mo','mt','ne','nv','nh','nj','nm','ny','nc','nd','oh',
      'ok','or','pa','ri','sc','sd','tn','tx','ut','vt','va','wa','wv','wi','wy'];

    function isKnownCountry(name) {
      const n = name.toLowerCase();
      return knownCountries.some(c => n === c || n.includes(c) || c.includes(n));
    }

    function isKnownCity(name) {
      return knownCities.includes(name.toLowerCase());
    }

    const parts = loc.split(/[,\-–—/]+/).map(p => p.trim()).filter(Boolean);

    if (parts.length >= 2) {
      const cleaned = isRemote ? parts.slice(1) : parts;
      if (!cleaned.length) return {country:'',city:''};
      const city = cleaned[0];
      const last = cleaned[cleaned.length - 1];
      const isCountry = isKnownCountry(last);
      const isState = stateCodes.includes(last.toLowerCase());
      if (isCountry && !isState) return {country:last,city};
      if (isState && cleaned.length >= 3) return {country:cleaned[cleaned.length-2],city};
      if (cleaned.length >= 2 && isKnownCountry(city)) return {country:city,city:''};
      if (cleaned.length >= 2 && isKnownCity(last)) return {country:'',city:last};
      if (cleaned.length >= 2) return {country:last.includes(' ') ? last : '', city:city};
      return {country:last,city:''};
    }

    const single = locLower;
    if (knownCities.includes(single)) return {country:'',city:loc};
    if (isKnownCountry(single)) return {country:loc,city:''};
    return {country:loc,city:''};
  }

  function detectJobCountry(location) {
    if (typeof COUNTRY_ALIASES === 'undefined') return '';
    const loc = (location || '').trim().toLowerCase();
    if (!loc) return '';

    const REMOTE_WORDS = ['remote','anywhere','worldwide','global','virtual','work from home','wfh','home office','telecommute','fully remote','100% remote','distributed','عن بعد','عن بُعد','عالمي','أي مكان'];

    const normLoc = loc
      .replace(/[،,;\-–—/\\()\[\]{}'"!@#$%^&*+=<>~`|_]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (REMOTE_WORDS.some(kw => normLoc === kw)) return 'remote';

    const aliases = COUNTRY_ALIASES;
    const scores = {};

    for (const [key, aliasList] of Object.entries(aliases)) {
      if (key === 'remote') continue;
      for (const alias of aliasList) {
        const na = alias.toLowerCase().trim();
        if (!na || na.length < 2) continue;

        if (normLoc === na) { scores[key] = (scores[key] || 0) + 100; continue; }

        const strippedWords = normLoc.split(/\s+/).filter(w => !REMOTE_WORDS.includes(w));
        const stripped = strippedWords.join(' ');
        if (stripped && stripped !== normLoc && stripped === na) { scores[key] = (scores[key] || 0) + 80; continue; }

        if (normLoc.includes(na) && na.length >= 3) { scores[key] = (scores[key] || 0) + 50; continue; }
        if (stripped.includes(na) && na.length >= 3) { scores[key] = (scores[key] || 0) + 40; continue; }
      }
    }

    if (typeof CITY_MAP !== 'undefined') {
      const words = normLoc.split(/\s+/).filter(w => w.length >= 2);
      for (const word of words) {
        const cleanWord = word.replace(/[،,;\-–—/\\()\[\]{}'"!@#$%^&*+=<>~`|_]/g, '').trim();
        if (cleanWord.length >= 2) {
          const countries = CITY_MAP.getCountriesForCity(cleanWord);
          if (countries) {
            for (const c of countries) {
              scores[c] = (scores[c] || 0) + 30;
            }
          }
        }
      }
    }

    if (!Object.keys(scores).length) return '';
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    return sorted[0][1] >= 30 ? sorted[0][0] : '';
  }

  function enhanceJob(job) {
    if (!job) return job;
    const countryCity = parseLocation(job.location);
    job.normalizedLocation = (job.location || '')
      .trim()
      .toLowerCase()
      .replace(/[،,;\-–—/\\()\[\]{}'"!@#$%^&*+=<>~`|_]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    job.country = job.country || countryCity.country;
    job.city = job.city || countryCity.city;
    job.detectedCountry = detectJobCountry(job.location);
    job.workType = job.workType || detectWorkType(job.location, job.type, job.title, job.description);
    job.remote = job.workType === 'remote';
    job.isRemote = job.remote;
    job.skills = job.skills || extractSkills(job.description, job.title);
    job.sourceIcon = job.sourceIcon || getSourceIcon(job.source);
    return job;
  }

  /* ========================================
     Normalizers (one per API)
     ======================================== */
  function normalizeRemotive(job) {
    return {
      title:       safeStr(job.title),
      company:     safeStr(job.company_name),
      location:    safeStr(job.candidate_required_location, 'Remote'),
      url:         safeStr(job.url),
      source:      'remotive',
      type:        safeStr(job.job_type),
      salary:      safeStr(job.salary),
      date:        isoDate(job.publication_date),
      logo:        safeStr(job.company_logo),
      description: trimHtml(job.description),
    };
  }

  function normalizeRemoteOK(job) {
    if (job.id === undefined || job.id === null) return null;
    return {
      title:       safeStr(job.position),
      company:     safeStr(job.company),
      location:    safeStr(job.location, 'Remote'),
      url:         safeStr(job.url),
      source:      'remoteok',
      type:        'full-time',
      salary:      [job.salary_min, job.salary_max]
                    .filter(v => v != null).join('-'),
      date:        isoDate(job.date),
      logo:        safeStr(job.company_logo),
      description: trimHtml(job.description),
    };
  }

  function normalizeArbeitnow(job) {
    return {
      title:       safeStr(job.title),
      company:     safeStr(job.company_name),
      location:    safeStr(job.location, 'Remote'),
      url:         safeStr(job.url),
      source:      'arbeitnow',
      type:        Array.isArray(job.job_types) ? job.job_types.join(', ') : '',
      salary:      '',
      date:        isoDate(job.created_at),
      logo:        safeStr(job.company_logo),
      description: trimHtml(job.description),
    };
  }

  function normalizeHimalayas(job) {
    const company = job.company
      ? (typeof job.company === 'object' ? job.company.name : job.company)
      : '';
    const salary = [job.salaryMin, job.salaryMax]
      .filter(v => v != null)
      .join('-') + (job.currency ? ` ${job.currency}` : '');
    return {
      title:       safeStr(job.title),
      company:     safeStr(company),
      location:    safeStr(job.location, 'Remote'),
      url:         safeStr(job.url),
      source:      'himalayas',
      type:        safeStr(job.type),
      salary,
      date:        isoDate(job.createdAt),
      logo:        safeStr(job.companyLogo || job.company?.logo),
      description: safeStr(job.department || job.description || ''),
    };
  }

  function normalizeAdzuna(job) {
    return {
      title:       safeStr(job.title),
      company:     safeStr(job.company?.display_name),
      location:    safeStr(job.location?.display_name || job.location?.area?.[0]),
      url:         safeStr(job.redirect_url),
      source:      'adzuna',
      type:        safeStr(job.category?.label || job.contract_type),
      salary:      [job.salary_min, job.salary_max]
                    .filter(v => v != null).join('-'),
      date:        isoDate(job.created),
      logo:        '',
      description: trimHtml(job.description),
    };
  }

  function normalizeJSearch(job) {
    return {
      title:       safeStr(job.job_title),
      company:     safeStr(job.employer_name),
      location:    [job.job_city, job.job_state, job.job_country]
                    .filter(Boolean).join(', '),
      url:         safeStr(job.job_apply_link),
      source:      'jsearch',
      type:        safeStr(job.job_employment_type),
      salary:      [job.job_min_salary, job.job_max_salary]
                    .filter(v => v != null).join('-'),
      date:        isoDate(job.job_posted_at_datetime_utc),
      logo:        safeStr(job.employer_logo),
      description: trimHtml(job.job_description),
    };
  }

  function normalizeJooble(job) {
    return {
      title:       safeStr(job.title),
      company:     safeStr(job.company),
      location:    safeStr(job.location),
      url:         safeStr(job.url),
      source:      'jooble',
      type:        safeStr(job.type),
      salary:      safeStr(job.salary),
      date:        isoDate(job.updated),
      logo:        '',
      description: trimHtml(job.snippet || job.desc),
    };
  }

  function normalizeUSAJobs(job) {
    const desc = job.MatchedObjectDescriptor || {};
    const details = desc.UserArea?.Details || {};
    const locs = desc.PositionLocation || [];
    const loc = locs.map(l => l.LocationName || '').filter(Boolean).join(', ');
    const sched = desc.PositionSchedule?.[0] || {};
    const salary = desc.PositionRemuneration?.[0] || {};
    return {
      title:       safeStr(desc.PositionTitle),
      company:     safeStr(desc.OrganizationName),
      location:    loc || safeStr(desc.PositionLocationDisplay),
      url:         safeStr(desc.ApplyURI?.[0] || desc.PositionURI),
      source:      'usajobs',
      type:        safeStr(sched.Name || sched),
      salary:      [salary.MinimumRange, salary.MaximumRange]
                    .filter(v => v != null).join('-'),
      date:        isoDate(desc.PublicationStartDate),
      logo:        safeStr(details.Logo),
      description: safeStr(desc.UserArea?.Details?.JobSummary || ''),
    };
  }

  function normalizeJobicy(job) {
    return {
      title:       safeStr(job.title),
      company:     safeStr(job.company),
      location:    safeStr(job.location, 'Remote'),
      url:         safeStr(job.url),
      source:      'jobicy',
      type:        safeStr(job.jobType),
      salary:      safeStr(job.salary),
      date:        isoDate(job.pubDate),
      logo:        safeStr(job.companyLogo),
      description: trimHtml(job.description),
    };
  }

  function normalizeReed(job) {
    return {
      title:       safeStr(job.jobTitle),
      company:     safeStr(job.employerName),
      location:    safeStr(job.locationName),
      url:         safeStr(job.jobUrl),
      source:      'reed',
      type:        '',
      salary:      [job.minimumSalary, job.maximumSalary]
                    .filter(v => v != null).join('-'),
      date:        isoDate(job.datePosted),
      logo:        '',
      description: trimHtml(job.jobDescription),
    };
  }

  /* ========================================
     Individual API Fetchers
     ======================================== */

  /* ---- Remotive ---- */
  async function fetchRemotiveJobs(params = {}) {
    let url = API_CONFIG.endpoints.remotive;
    const q = params.query ? params.query.trim() : '';
    if (q) url += `?search=${encodeURIComponent(q)}`;
    const json = await fetchWithTimeout(url);
    const list = Array.isArray(json) ? json : json.jobs || [];
    return list.map(normalizeRemotive).filter(Boolean).map(enhanceJob);
  }

  /* ---- RemoteOK ---- */
  async function fetchRemoteOKJobs() {
    const json = await fetchWithTimeout(API_CONFIG.endpoints.remoteok, {
      headers: { Accept: 'application/json' },
    });
    const list = Array.isArray(json) ? json.slice(1) : []; // index 0 is metadata
    return list.map(normalizeRemoteOK).filter(Boolean).map(enhanceJob);
  }

  /* ---- Arbeitnow ---- */
  async function fetchArbeitnowJobs(params = {}) {
    let url = API_CONFIG.endpoints.arbeitnow;
    const q = params.query ? params.query.trim() : '';
    const queryParts = [];
    if (q) queryParts.push(`search=${encodeURIComponent(q)}`);
    if (params.page) queryParts.push(`page=${params.page}`);
    if (queryParts.length) url += `?${queryParts.join('&')}`;
    const json = await fetchWithTimeout(url);
    const list = json.data || [];
    return list.map(normalizeArbeitnow).filter(Boolean).map(enhanceJob);
  }

  /* ---- Himalayas ---- */
  async function fetchHimalayasJobs(params = {}) {
    let url = API_CONFIG.endpoints.himalayas;
    const q = params.query ? params.query.trim() : '';
    if (q) url += `?query=${encodeURIComponent(q)}`;
    const json = await fetchWithTimeout(url);
    const list = json.jobs || [];
    return list.map(normalizeHimalayas).filter(Boolean).map(enhanceJob);
  }

  /* ---- Adzuna ---- */
  async function fetchAdzunaJobs(params = {}) {
    const { adzunaAppId, adzunaAppKey } = API_CONFIG.keys;
    let url = API_CONFIG.endpoints.adzuna;
    url += `?app_id=${adzunaAppId}&app_key=${adzunaAppKey}`;
    const q = params.query ? params.query.trim() : '';
    if (q) url += `&what=${encodeURIComponent(q)}`;
    if (params.location) url += `&where=${encodeURIComponent(params.location)}`;
    const json = await fetchWithTimeout(url);
    const list = json.results || [];
    return list.map(normalizeAdzuna).filter(Boolean).map(enhanceJob);
  }

  /* ---- JSearch ---- */
  async function fetchJSearchJobs(params = {}) {
    const q = params.query ? params.query.trim() : 'developer';
    const loc = params.location ? params.location.trim() : '';
    const query = loc ? `${q} in ${loc}` : q;
    const url = `${API_CONFIG.endpoints.jsearch}?query=${encodeURIComponent(query)}&num_pages=1`;
    const json = await fetchWithTimeout(url, {
      headers: {
        'X-RapidAPI-Key': API_CONFIG.keys.jsearch,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
      },
    });
    const list = json.data || [];
    return list.map(normalizeJSearch).filter(Boolean).map(enhanceJob);
  }

  /* ---- Jooble ---- */
  async function fetchJoobleJobs(params = {}) {
    const apiKey = API_CONFIG.keys.jooble;
    const url = `${API_CONFIG.endpoints.jooble}/${apiKey}`;
    const body = {
      keywords: params.query || '',
      location: params.location || '',
    };
    const json = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const list = json.jobs || [];
    return list.map(normalizeJooble).filter(Boolean).map(enhanceJob);
  }

  /* ---- USAJobs ---- */
  async function fetchUSAJobsJobs(params = {}) {
    const apiKey = API_CONFIG.keys.usajobs;
    const email = 'user@example.com';
    let url = API_CONFIG.endpoints.usajobs;
    const q = params.query ? params.query.trim() : '';
    const loc = params.location ? params.location.trim() : '';
    const queryParts = [];
    if (q) queryParts.push(`Keyword=${encodeURIComponent(q)}`);
    if (loc) queryParts.push(`LocationName=${encodeURIComponent(loc)}`);
    if (queryParts.length) url += `?${queryParts.join('&')}`;
    const json = await fetchWithTimeout(url, {
      headers: {
        'User-Agent': email,
        'Authorization-Key': apiKey,
        'Host': 'data.usajobs.gov',
      },
    });
    const items = json?.SearchResult?.SearchResultItems || [];
    return items.map(i => normalizeUSAJobs(i)).filter(Boolean).map(enhanceJob);
  }

  /* ---- Jobicy ---- */
  async function fetchJobicyJobs(params = {}) {
    const url = `${API_CONFIG.endpoints.jobicy}?count=20`;
    const json = await fetchWithTimeout(url);
    const list = json.jobs || [];
    return list.map(normalizeJobicy).filter(Boolean).map(enhanceJob);
  }

  /* ---- Reed ---- */
  async function fetchReedJobs(params = {}) {
    const apiKey = API_CONFIG.keys.reed;
    let url = API_CONFIG.endpoints.reed;
    const q = params.query ? params.query.trim() : '';
    const loc = params.location ? params.location.trim() : '';
    const queryParts = [];
    if (q) queryParts.push(`keywords=${encodeURIComponent(q)}`);
    if (loc) queryParts.push(`location=${encodeURIComponent(loc)}`);
    if (queryParts.length) url += `?${queryParts.join('&')}`;
    const cred = btoa(`${apiKey}:`);
    const json = await fetchWithTimeout(url, {
      headers: { Authorization: `Basic ${cred}` },
    });
    const list = json.results || [];
    return list.map(normalizeReed).filter(Boolean).map(enhanceJob);
  }

  /* ========================================
     Master Fetch — Progressive (stream-like)
     Fires all APIs independently.
     Calls onBatch(source, jobs) per API as each resolves.
     Calls onComplete(meta) when every API has settled.
     ======================================== */
  async function fetchAllJobsProgressive(params = {}, callbacks = {}) {
    const { onBatch, onError, onComplete } = callbacks;
    const meta = { totalAttempted: 0, totalSucceeded: 0, failedSources: [], sources: {} };

    const fetcherList = [
      { name: 'remotive',  fn: () => fetchRemotiveJobs(params) },
      { name: 'remoteok',  fn: () => fetchRemoteOKJobs() },
      { name: 'arbeitnow', fn: () => fetchArbeitnowJobs(params) },
      { name: 'himalayas', fn: () => fetchHimalayasJobs(params) },
      { name: 'adzuna',    fn: () => fetchAdzunaJobs(params) },
      { name: 'jsearch',   fn: () => fetchJSearchJobs(params) },
      { name: 'jooble',    fn: () => fetchJoobleJobs(params) },
      { name: 'usajobs',   fn: () => fetchUSAJobsJobs(params) },
      { name: 'jobicy',    fn: () => fetchJobicyJobs(params) },
      { name: 'reed',      fn: () => fetchReedJobs(params) },
    ];

    const promises = [];

    for (const { name, fn } of fetcherList) {
      if (!API_CONFIG.enabled[name]) continue;

      if (typeof QuotaTracker !== 'undefined' && !QuotaTracker.isApiAvailable(name)) {
        log(name, 'Skipped — quota exhausted or disabled');
        meta.sources[name] = { status: 'skipped', count: 0 };
        continue;
      }

      meta.totalAttempted++;
      meta.sources[name] = { status: 'pending', count: 0 };

      const promise = fn()
        .then(jobs => {
          meta.sources[name] = { status: 'ok', count: jobs.length };
          meta.totalSucceeded++;
          log(name, `Returned ${jobs.length} jobs`);

          if (jobs.length > 0 && typeof onBatch === 'function') {
            onBatch(name, jobs);
          }
          return { name, source: meta.sources[name] };
        })
        .catch(err => {
          meta.sources[name] = { status: 'error', count: 0, error: err.message };
          meta.failedSources.push(name);
          warn(name, 'Failed', err);

          if (typeof onError === 'function') {
            onError(name, err);
          }
          return { name, source: meta.sources[name] };
        });

      promises.push(promise);
    }

    log('master', `Firing ${promises.length} API requests concurrently...`);

    await Promise.allSettled(promises);

    const summary = {};
    if (typeof onComplete === 'function') {
      onComplete(meta);
    }

    log('master', 'All APIs settled', meta);

    return { meta, summary };
  }

  /* ========================================
     Legacy fetchAllJobs — kept for backward compat
     ======================================== */
  async function fetchAllJobs(params = {}) {
    const allJobs = [];
    const meta = { totalAttempted: 0, totalSucceeded: 0, sources: {} };

    await fetchAllJobsProgressive(params, {
      onBatch(name, jobs) {
        allJobs.push(...jobs);
      },
      onComplete(m) {
        Object.assign(meta, m);
      },
    });

    const unique = deduplicateJobs(allJobs);
    const sorted = sortByDate(unique);

    const summary = {};
    sorted.forEach(j => { summary[j.source] = (summary[j.source] || 0) + 1; });

    return { jobs: sorted, meta, summary };
  }

  /* ========================================
     Deduplication
     ======================================== */
  function deduplicateJobs(jobs) {
    const seen = new Set();
    const result = [];
    for (const job of jobs) {
      if (!job) continue;
      const key = dedupKey(job);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(job);
      }
    }
    return result;
  }

  /* ========================================
     Sorting
     ======================================== */
  function sortByDate(jobs) {
    return jobs.slice().sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }

  /* ========================================
     Search
     ======================================== */
  function searchJobs(jobs, query) {
    if (!query || !query.trim()) return jobs;
    const q = query.toLowerCase().trim();
    return jobs.filter(j => {
      return (
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.type.toLowerCase().includes(q)
      );
    });
  }

  /* ========================================
     Filters
     ======================================== */
  function filterJobs(jobs, filters = {}) {
    let result = jobs;

    if (filters.jobType) {
      const t = filters.jobType.toLowerCase();
      result = result.filter(j => {
        return j.type ? j.type.toLowerCase().includes(t) : false;
      });
    }

    if (filters.datePosted) {
      const now = Date.now();
      const map = { '24h': 1, '3d': 3, '7d': 7, '30d': 30 };
      const days = map[filters.datePosted];
      if (days) {
        const cutoff = now - days * 86400000;
        result = result.filter(j => new Date(j.date).getTime() >= cutoff);
      }
    }

    if (filters.salary) {
      const minSalary = Number(filters.salary);
      if (minSalary) {
        result = result.filter(j => {
          if (!j.salary) return false;
          const nums = j.salary.replace(/[^0-9.]/g, ' ').trim().split(/\s+/).map(Number);
          return nums.some(n => n >= minSalary);
        });
      }
    }

    if (filters.remoteOnly) {
      const keywords = ['remote', 'anywhere', 'home', 'virtual', 'telecommute'];
      result = result.filter(j => {
        const loc = j.location.toLowerCase();
        return keywords.some(k => loc.includes(k)) || j.type.toLowerCase().includes('remote');
      });
    }

    return result;
  }

  /* ========================================
     Pagination
     ======================================== */
  function paginateJobs(jobs, page = 1, perPage) {
    const limit = perPage || API_CONFIG.perPage;
    const total = jobs.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const p = Math.max(1, Math.min(page, totalPages));
    const start = (p - 1) * limit;
    const items = jobs.slice(start, start + limit);
    return {
      jobs: items,
      pagination: {
        page: p,
        totalPages,
        totalResults: total,
        perPage: limit,
        hasNext: p < totalPages,
        hasPrev: p > 1,
      },
    };
  }

  /* ========================================
     Source Summary
     ======================================== */
  function getSourceStats(jobs) {
    const stats = {};
    jobs.forEach(j => {
      stats[j.source] = (stats[j.source] || 0) + 1;
    });
    return Object.entries(stats)
      .sort((a, b) => b[1] - a[1])
      .map(([source, count]) => ({ source, count }));
  }

  /* ========================================
     Public API
     ======================================== */
  return {
    fetchAllJobs,
    fetchAllJobsProgressive,
    searchJobs,
    filterJobs,
    paginateJobs,
    getSourceStats,
  };

})();
