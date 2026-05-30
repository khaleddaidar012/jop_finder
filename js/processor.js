/* ============================================
   Smart Job Finder — Data Processing Engine
   ============================================ */

const JobProcessor = (() => {
  'use strict';

  /* ========================================
     Unified Schema (output shape)
     ========================================
     {
       id:          string,
       title:       string,
       company:     string,
       location:    string,
       country:     string,
       city:        string,
       source:      string,
       sourceIcon:  string,
       url:         string,
       workType:    string ('remote'|'hybrid'|'onsite'|''),
       type:        string,
       salary:      string | null,
       description: string,
       logo:        string | null,
       date:        string (ISO),
       skills:      string[],
       remote:      boolean,
     }
     ======================================== */

  /* ========================================
     Field-level default values
     ======================================== */
  const DEFAULTS = {
    title:       'Untitled Position',
    company:     'Unknown Company',
    location:    'Remote / Global',
    country:     '',
    city:        '',
    url:         '',
    source:      'unknown',
    sourceIcon:  '',
    workType:    '',
    type:        'general',
    salary:      null,
    description: '',
    logo:        null,
    date:        () => new Date().toISOString(),
    remote:      false,
    skills:      [],
  };

  /* ========================================
     Helpers
     ======================================== */
  const warn = (msg, data) =>
    console.warn(`[Processor] ${msg}`, data || '');

  function safeStr(val, fallback = '') {
    if (val === null || val === undefined) return fallback;
    const s = String(val).trim();
    return s || fallback;
  }

  function cleanHtml(str) {
    if (!str) return '';
    return str
      .replace(/<[^>]*>/g, ' ')
      .replace(/&[^;]+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 600);
  }

  function parseDate(raw) {
    if (!raw) return DEFAULTS.date();
    const d = new Date(raw);
    return isNaN(d.getTime()) ? DEFAULTS.date() : d.toISOString();
  }

  function toBool(val) {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'string') {
      return ['remote', 'yes', 'true', '1', 'fully'].includes(val.toLowerCase());
    }
    if (typeof val === 'number') return val === 1;
    return false;
  }

  function extractSalary(salaryRaw) {
    if (!salaryRaw) return null;
    const s = String(salaryRaw).trim();
    if (!s || s === '-' || s === '0') return null;
    return s;
  }

  function generateId(job) {
    const t = safeStr(job.title).toLowerCase().slice(0, 40).replace(/\s+/g, '-');
    const c = safeStr(job.company).toLowerCase().slice(0, 20).replace(/\s+/g, '-');
    const u = safeStr(job.url).slice(-20).replace(/[^a-z0-9]/gi, '');
    const src = job.source || 'unk';
    return `${src}--${t}--${c}--${u}`.replace(/[^a-z0-9\-]/gi, '').slice(0, 80);
  }

  function detectWorkType(location, type, title, description) {
    const loc = (location || '').toLowerCase();
    const typ = (type || '').toLowerCase();
    const tit = (title || '').toLowerCase();
    const desc = (description || '').toLowerCase();

    const remoteWords = ['remote', 'anywhere', 'virtual', 'telecommute', 'work from home', 'wfh', 'home office', 'distributed', 'fully remote', '100% remote'];
    const hybridWords = ['hybrid', 'partial remote', 'remote-friendly', 'flexible', 'mix of remote', 'some remote'];
    const onsiteWords = ['on-site', 'onsite', 'in-office', 'on premise', 'in office', 'office based', 'site based'];

    for (const kw of remoteWords) {
      if (loc.includes(kw) || typ.includes(kw) || tit.includes(kw) || desc.includes(kw)) return 'remote';
    }
    for (const kw of hybridWords) {
      if (loc.includes(kw) || typ.includes(kw) || tit.includes(kw) || desc.includes(kw)) return 'hybrid';
    }
    for (const kw of onsiteWords) {
      if (loc.includes(kw) || typ.includes(kw) || tit.includes(kw) || desc.includes(kw)) return 'onsite';
    }

    if (!loc || loc === 'remote' || loc === 'remote / global' || loc === 'worldwide' || loc === 'anywhere') return 'remote';
    return 'onsite';
  }

  const KNOWN_SKILLS = [
    'javascript', 'typescript', 'python', 'java', 'c#', 'c++', 'ruby', 'php', 'go', 'golang', 'rust', 'swift', 'kotlin',
    'react', 'angular', 'vue', 'svelte', 'node.js', 'node', 'express', 'django', 'flask', 'rails', 'spring', 'laravel',
    'html', 'css', 'scss', 'sass', 'tailwind', 'bootstrap', 'jquery',
    'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb', 'firebase',
    'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'k8s', 'terraform', 'ansible', 'jenkins', 'ci/cd',
    'git', 'github', 'gitlab', 'bitbucket',
    'rest', 'graphql', 'grpc', 'api', 'microservices',
    'machine learning', 'ml', 'deep learning', 'ai', 'data science', 'nlp', 'computer vision',
    'agile', 'scrum', 'jira', 'confluence',
    'figma', 'sketch', 'adobe xd', 'photoshop', 'illustrator',
    'redux', 'mobx', 'next.js', 'nextjs', 'nuxt.js', 'nuxtjs', 'gatsby', 'webpack', 'vite', 'babel', 'eslint',
    'jest', 'mocha', 'chai', 'cypress', 'playwright', 'testing library',
    'linux', 'unix', 'bash', 'powershell', 'shell', 'nginx', 'apache',
    'tableau', 'power bi', 'looker', 'pandas', 'numpy', 'r', 'matlab',
    'salesforce', 'sap', 'oracle', 'dynamics', 'sharepoint',
    'blockchain', 'solidity', 'web3', 'ethereum', 'smart contracts',
  ];

  function extractSkills(description, title) {
    if (!description && !title) return [];
    const text = ((description || '') + ' ' + (title || '')).toLowerCase();
    const found = new Set();
    for (const skill of KNOWN_SKILLS) {
      const regex = new RegExp('\\b' + skill.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/#/g, '\\#') + '\\b', 'i');
      if (regex.test(text)) found.add(skill);
    }
    return Array.from(found).slice(0, 6);
  }

  function parseLocation(location) {
    const loc = (location || '').trim();
    if (!loc || loc === 'Remote' || loc === 'Remote / Global' || loc === 'Worldwide' || loc === 'Anywhere') {
      return { country: '', city: '' };
    }

    const parts = loc.split(',').map(p => p.trim()).filter(Boolean);

    if (parts.length >= 2) {
      const city = parts[0];
      const countryOrState = parts[parts.length - 1];
      const knownCountries = ['usa', 'united states', 'canada', 'uk', 'united kingdom', 'germany', 'france', 'spain', 'italy',
        'netherlands', 'belgium', 'switzerland', 'sweden', 'norway', 'denmark', 'finland', 'australia', 'new zealand',
        'japan', 'china', 'india', 'brazil', 'mexico', 'argentina', 'chile', 'colombia', 'peru', 'south africa', 'egypt',
        'nigeria', 'kenya', 'morocco', 'tunisia', 'algeria', 'uae', 'united arab emirates', 'dubai', 'abu dhabi',
        'saudi arabia', 'qatar', 'kuwait', 'oman', 'bahrain', 'jordan', 'lebanon', 'iraq', 'syria', 'yemen', 'palestine',
        'turkey', 'iran', 'pakistan', 'bangladesh', 'sri lanka', 'nepal', 'singapore', 'malaysia', 'indonesia',
        'thailand', 'vietnam', 'philippines', 'south korea', 'taiwan', 'hong kong', 'russia', 'poland', 'czech republic',
        'austria', 'hungary', 'romania', 'ukraine', 'greece', 'portugal', 'ireland', 'luxembourg', 'israel',
      ];
      const stateCodes = ['al', 'ak', 'az', 'ar', 'ca', 'co', 'ct', 'de', 'fl', 'ga', 'hi', 'id', 'il', 'in', 'ia', 'ks',
        'ky', 'la', 'me', 'md', 'ma', 'mi', 'mn', 'ms', 'mo', 'mt', 'ne', 'nv', 'nh', 'nj', 'nm', 'ny', 'nc', 'nd', 'oh',
        'ok', 'or', 'pa', 'ri', 'sc', 'sd', 'tn', 'tx', 'ut', 'vt', 'va', 'wa', 'wv', 'wi', 'wy',
      ];
      const last = countryOrState.toLowerCase();
      const isCountry = knownCountries.some(c => last === c || last.includes(c) || c.includes(last));
      const isState = stateCodes.includes(last);
      if (isCountry && !isState) {
        return { country: countryOrState, city };
      }
      if (isState && parts.length >= 3) {
        return { country: parts[parts.length - 2], city };
      }
      return { country: countryOrState, city };
    }

    const single = loc.toLowerCase();
    const knownCities = ['dubai', 'cairo', 'riyadh', 'jeddah', 'doha', 'kuwait city', 'manama', 'muscat', 'amman', 'beirut',
      'istanbul', 'tel aviv', 'casablanca', 'tunis', 'algiers', 'rabat',
      'new york', 'london', 'paris', 'berlin', 'tokyo', 'sydney', 'toronto', 'san francisco', 'los angeles',
      'chicago', 'seattle', 'boston', 'miami', 'austin', 'denver', 'portland', 'atlanta', 'washington',
      'madrid', 'barcelona', 'rome', 'milan', 'amsterdam', 'berlin', 'munich', 'hong kong', 'singapore',
    ];
    if (knownCities.includes(single)) {
      return { country: '', city: loc };
    }
    return { country: loc, city: '' };
  }

  /* ========================================
     Per-API Raw Normalizers
     Each takes the raw API item and returns
     a partial object matching the unified schema
     ======================================== */

  const normalizers = {

    remotive(item) {
      return {
        title:       safeStr(item.title),
        company:     safeStr(item.company_name),
        location:    safeStr(item.candidate_required_location, 'Remote'),
        url:         safeStr(item.url),
        type:        safeStr(item.job_type),
        salary:      extractSalary(item.salary),
        logo:        safeStr(item.company_logo) || null,
        date:        parseDate(item.publication_date),
        description: cleanHtml(item.description),
      };
    },

    remoteok(item) {
      if (item === null || item === undefined || item.id === undefined) return null;
      const salary = [item.salary_min, item.salary_max]
        .filter(v => v != null && v !== '')
        .join(' - ');
      return {
        title:       safeStr(item.position),
        company:     safeStr(item.company),
        location:    safeStr(item.location, 'Remote'),
        url:         safeStr(item.url),
        type:        'full-time',
        salary:      salary || null,
        logo:        safeStr(item.company_logo) || null,
        date:        parseDate(item.date),
        description: cleanHtml(item.description),
      };
    },

    arbeitnow(item) {
      return {
        title:       safeStr(item.title),
        company:     safeStr(item.company_name),
        location:    safeStr(item.location, 'Remote'),
        url:         safeStr(item.url),
        type:        Array.isArray(item.job_types) ? item.job_types.join(', ') : safeStr(item.job_types),
        salary:      null,
        logo:        safeStr(item.company_logo) || null,
        date:        parseDate(item.created_at),
        description: cleanHtml(item.description),
      };
    },

    himalayas(item) {
      const company = item.company
        ? (typeof item.company === 'object' ? safeStr(item.company.name) : safeStr(item.company))
        : '';
      const salary = [item.salaryMin, item.salaryMax]
        .filter(v => v != null)
        .join(' - ') + (item.currency ? ` ${item.currency}` : '');
      return {
        title:       safeStr(item.title),
        company,
        location:    safeStr(item.location, 'Remote'),
        url:         safeStr(item.url),
        type:        safeStr(item.type),
        salary:      salary || null,
        logo:        safeStr(item.companyLogo || item.company?.logo) || null,
        date:        parseDate(item.createdAt),
        description: safeStr(item.description || item.department || ''),
      };
    },

    adzuna(item) {
      const loc = item.location
        ? (item.location.display_name || (Array.isArray(item.location.area) ? item.location.area.filter(Boolean).join(', ') : ''))
        : '';
      const salary = [item.salary_min, item.salary_max]
        .filter(v => v != null)
        .join(' - ');
      return {
        title:       safeStr(item.title),
        company:     safeStr(item.company?.display_name),
        location:    loc || 'Remote / Global',
        url:         safeStr(item.redirect_url),
        type:        safeStr(item.category?.label || item.contract_type),
        salary:      salary || null,
        logo:        null,
        date:        parseDate(item.created),
        description: cleanHtml(item.description),
      };
    },

    jsearch(item) {
      const loc = [item.job_city, item.job_state, item.job_country]
        .filter(Boolean).join(', ');
      const salary = [item.job_min_salary, item.job_max_salary]
        .filter(v => v != null)
        .join(' - ');
      return {
        title:       safeStr(item.job_title),
        company:     safeStr(item.employer_name),
        location:    loc || 'Remote / Global',
        url:         safeStr(item.job_apply_link),
        type:        safeStr(item.job_employment_type),
        salary:      salary || null,
        logo:        safeStr(item.employer_logo) || null,
        date:        parseDate(item.job_posted_at_datetime_utc),
        description: cleanHtml(item.job_description),
      };
    },

    jooble(item) {
      return {
        title:       safeStr(item.title),
        company:     safeStr(item.company),
        location:    safeStr(item.location, 'Remote / Global'),
        url:         safeStr(item.url),
        type:        safeStr(item.type),
        salary:      extractSalary(item.salary),
        logo:        null,
        date:        parseDate(item.updated),
        description: cleanHtml(item.snippet || item.desc || item.description),
      };
    },

    usajobs(item) {
      const desc = item.MatchedObjectDescriptor || {};
      const details = desc.UserArea?.Details || {};
      const locs = (desc.PositionLocation || []).map(l => l.LocationName || '').filter(Boolean);
      const sched = desc.PositionSchedule?.[0] || {};
      const rem = desc.PositionRemuneration?.[0] || {};
      const salary = [rem.MinimumRange, rem.MaximumRange]
        .filter(v => v != null)
        .join(' - ');
      return {
        title:       safeStr(desc.PositionTitle),
        company:     safeStr(desc.OrganizationName),
        location:    locs.join(', ') || safeStr(desc.PositionLocationDisplay) || 'Remote / Global',
        url:         safeStr(desc.ApplyURI?.[0] || desc.PositionURI),
        type:        safeStr(sched.Name || sched),
        salary:      salary || null,
        logo:        safeStr(details.Logo) || null,
        date:        parseDate(desc.PublicationStartDate),
        description: cleanHtml(details.JobSummary || desc.UserArea?.Details?.JobSummary || ''),
      };
    },

    jobicy(item) {
      return {
        title:       safeStr(item.title),
        company:     safeStr(item.company),
        location:    safeStr(item.location, 'Remote'),
        url:         safeStr(item.url),
        type:        safeStr(item.jobType),
        salary:      extractSalary(item.salary),
        logo:        safeStr(item.companyLogo) || null,
        date:        parseDate(item.pubDate),
        description: cleanHtml(item.description),
      };
    },

    reed(item) {
      const salary = [item.minimumSalary, item.maximumSalary]
        .filter(v => v != null)
        .join(' - ');
      return {
        title:       safeStr(item.jobTitle),
        company:     safeStr(item.employerName),
        location:    safeStr(item.locationName, 'Remote / Global'),
        url:         safeStr(item.jobUrl),
        type:        '',
        salary:      salary || null,
        logo:        null,
        date:        parseDate(item.datePosted),
        description: cleanHtml(item.jobDescription),
      };
    },

  };

  /* ========================================
     Normalizer Dispatcher
     ======================================== */
  function normalizeRawItem(raw, source) {
    const fn = normalizers[source];
    if (!fn) {
      warn(`No normalizer registered for source: "${source}"`);
      return null;
    }
    try {
      const partial = fn(raw);
      if (!partial) return null;
      return fillSchema(partial, source);
    } catch (err) {
      warn(`Normalizer error for "${source}"`, err.message);
      return null;
    }
  }

  /* ========================================
     Schema Filler + Cleaner
     ======================================== */
  function getSourceIcon(source) {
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

  function fillSchema(partial, source) {
    const locationStr = safeStr(partial.location, DEFAULTS.location);
    const parsedLoc = parseLocation(locationStr);
    const desc = safeStr(partial.description, DEFAULTS.description);
    const titleStr = safeStr(partial.title, DEFAULTS.title);
    const typeStr = safeStr(partial.type, DEFAULTS.type).toLowerCase();

    const filled = {
      id:          '',
      title:       titleStr,
      company:     safeStr(partial.company,     DEFAULTS.company),
      location:    locationStr,
      country:     parsedLoc.country,
      city:        parsedLoc.city,
      url:         safeStr(partial.url,         DEFAULTS.url),
      source:      source || DEFAULTS.source,
      sourceIcon:  getSourceIcon(source),
      workType:    '',
      type:        typeStr,
      salary:      partial.salary !== undefined && partial.salary !== null ? String(partial.salary) : DEFAULTS.salary,
      description: desc,
      logo:        partial.logo || DEFAULTS.logo,
      date:        parseDate(partial.date),
      remote:      false,
      skills:      [],
    };

    filled.workType = detectWorkType(filled.location, filled.type, filled.title, filled.description);
    filled.remote = filled.workType === 'remote';
    filled.skills = extractSkills(filled.description, filled.title);
    filled.id = generateId(filled);

    return filled;
  }

  /* ========================================
     Completeness Scoring
     Higher score = richer data
     ======================================== */
  function scoreJob(job) {
    let score = 0;

    if (job.title && job.title !== DEFAULTS.title)            score += 15;
    if (job.company && job.company !== DEFAULTS.company)      score += 12;
    if (job.location && job.location !== DEFAULTS.location)   score += 8;
    if (job.country || job.city)                              score += 5;
    if (job.url)                                              score += 10;
    if (job.description && job.description.length > 30)       score += 10;
    if (job.description && job.description.length > 100)      score += 5;
    if (job.salary)                                           score += 15;
    if (job.type && job.type !== DEFAULTS.type)               score += 8;
    if (job.logo)                                             score += 8;
    if (job.skills && job.skills.length)                      score += 5;
    if (job.date) {
      const age = Date.now() - new Date(job.date).getTime();
      if (age < 86400000) score += 10;
      else if (age < 604800000) score += 5;
      else if (age < 2592000000) score += 3;
    }
    if (job.remote)                                           score += 5;

    return score;
  }

  /* ========================================
     Deduplication (keep highest-scored version)
     ======================================== */
  function dedupKey(job) {
    const t = job.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
    const c = job.company.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
    const u = job.url.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40);
    return `${t}|${c}|${u}`;
  }

  function deduplicateJobs(jobs) {
    const map = new Map();

    for (const job of jobs) {
      if (!job) continue;
      const key = dedupKey(job);

      if (map.has(key)) {
        const existing = map.get(key);
        const existingScore = existing._score || scoreJob(existing);
        const currentScore = job._score || scoreJob(job);
        if (currentScore > existingScore) {
          job._score = currentScore;
          map.set(key, job);
        }
      } else {
        job._score = job._score || scoreJob(job);
        map.set(key, job);
      }
    }

    const unique = [];
    for (const job of map.values()) {
      const { _score, ...clean } = job;
      unique.push(clean);
    }

    return unique;
  }

  /* ========================================
     Sorting
     ======================================== */
  function sortJobs(jobs) {
    return jobs.slice().sort((a, b) => {
      const dateA = new Date(a.date || 0).getTime();
      const dateB = new Date(b.date || 0).getTime();
      if (dateA !== dateB) return dateB - dateA;
      return scoreJob(b) - scoreJob(a);
    });
  }

  /* ========================================
     Process All APIs
     Takes: { remotive: [...], remoteok: [...], ... }
     Returns: { jobs, metadata }
     ======================================== */
  function processAllJobs(apiResults) {
    const started = Date.now();

    if (!apiResults || typeof apiResults !== 'object') {
      return {
        jobs: [],
        metadata: {
          totalRaw: 0,
          totalCleaned: 0,
          sourcesUsed: [],
          sourcesBreakdown: {},
          processingTimeMs: 0,
          dedupRemoved: 0,
          errors: ['Invalid apiResults input'],
        },
      };
    }

    const rawCounts = {};
    let rawTotal = 0;
    const allNormalized = [];
    const errors = [];

    for (const [source, items] of Object.entries(apiResults)) {
      if (!Array.isArray(items) || items.length === 0) continue;

      rawCounts[source] = items.length;
      rawTotal += items.length;

      for (const item of items) {
        const normalized = normalizeRawItem(item, source);
        if (normalized) {
          allNormalized.push(normalized);
        }
      }

      if (allNormalized.length === 0 && items.length > 0) {
        errors.push(`"${source}": all ${items.length} items failed normalization`);
      }
    }

    const beforeDedup = allNormalized.length;

    const deduplicated = deduplicateJobs(allNormalized);

    const dedupRemoved = beforeDedup - deduplicated.length;

    const sorted = sortJobs(deduplicated);

    const breakdown = {};
    sorted.forEach(j => {
      breakdown[j.source] = (breakdown[j.source] || 0) + 1;
    });

    const processingTimeMs = Date.now() - started;

    return {
      jobs: sorted,
      metadata: {
        totalRaw: rawTotal,
        totalCleaned: sorted.length,
        sourcesUsed: Object.keys(breakdown).sort(),
        sourcesBreakdown: breakdown,
        rawCounts,
        processingTimeMs,
        dedupRemoved,
        normalizationFailed: rawTotal - beforeDedup,
        errors: errors.length ? errors : undefined,
        processedAt: new Date().toISOString(),
      },
    };
  }

  /* ========================================
     Search (future-ready)
     ======================================== */
  function searchJobs(jobs, query) {
    if (!query || !query.trim()) return jobs;
    const q = query.toLowerCase().trim();
    const terms = q.split(/\s+/).filter(Boolean);

    return jobs.filter(job => {
      const haystack = [
        job.title,
        job.company,
        job.description,
        job.location,
        job.type,
      ].join(' ').toLowerCase();

      return terms.every(term => haystack.includes(term));
    });
  }

  /* ========================================
     Filter (future-ready)
     ======================================== */
  function filterJobs(jobs, filters = {}) {
    let result = jobs;

    if (filters.remoteOnly) {
      result = result.filter(j => j.remote);
    }

    if (filters.jobType) {
      const t = filters.jobType.toLowerCase();
      result = result.filter(j => j.type.includes(t));
    }

    if (filters.datePosted) {
      const map = { '24h': 1, '3d': 3, '7d': 7, '30d': 30 };
      const days = map[filters.datePosted];
      if (days) {
        const cutoff = Date.now() - days * 86400000;
        result = result.filter(j => new Date(j.date).getTime() >= cutoff);
      }
    }

    if (filters.salary) {
      const min = Number(filters.salary);
      if (min) {
        result = result.filter(j => {
          if (!j.salary) return false;
          const nums = j.salary.replace(/[^0-9.]/g, ' ').trim().split(/\s+/).map(Number);
          return nums.some(n => n >= min);
        });
      }
    }

    return result;
  }

  /* ========================================
     Paginate (future-ready)
     ======================================== */
  function paginateJobs(jobs, page = 1, perPage = 30) {
    const total = jobs.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const p = Math.max(1, Math.min(page, totalPages));
    const start = (p - 1) * perPage;

    return {
      jobs: jobs.slice(start, start + perPage),
      pagination: {
        page: p,
        totalPages,
        totalResults: total,
        perPage,
        hasNext: p < totalPages,
        hasPrev: p > 1,
      },
    };
  }

  /* ========================================
     Public API
     ======================================== */
  return {
    processAllJobs,
    normalizeRawItem,
    scoreJob,
    deduplicateJobs,
    sortJobs,
    searchJobs,
    filterJobs,
    paginateJobs,
  };

})();
