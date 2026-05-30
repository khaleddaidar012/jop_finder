/* ============================================
   Smart Job Finder — External Search Integration
   LEGAL search-assist link generation only
   No scraping, no bots — pure search URLs
   ============================================ */

const ExternalSearch = (() => {
  'use strict';

  /* ========================================
     Recency Parameter Map
     ======================================== */

  const RECENCY_MAP = {
    '24h': { linkedin: 'r86400', indeed: 1, google: 'qdr:h' },
    '3d':  { linkedin: 'r259200', indeed: 3, google: 'qdr:d' },
    '7d':  { linkedin: 'r604800', indeed: 7, google: 'qdr:w' },
    '30d': { linkedin: 'r2592000', indeed: 30, google: 'qdr:m' },
  };

  /* ========================================
     Platform Definitions
     ======================================== */

  const PLATFORMS = [
    {
      id: 'linkedin',
      name: 'LinkedIn',
      color: '#0a66c2',
      hasDirect: true,
      url: ({ q, loc, params }) => {
        let u = 'https://www.linkedin.com/jobs/search/?keywords=' + q;
        if (loc) u += '&location=' + loc;
        if (params && params.linkedin) u += '&f_TPR=' + params.linkedin;
        return u;
      },
      googleSite: 'site:linkedin.com/jobs',
    },
    {
      id: 'wuzzuf',
      name: 'Wuzzuf',
      color: '#e11d48',
      hasDirect: true,
      url: ({ q, loc }) => {
        let u = 'https://wuzzuf.net/search/jobs/?q=' + q;
        if (loc) u += '&location=' + loc;
        return u;
      },
      googleSite: 'site:wuzzuf.net',
    },
    {
      id: 'indeed',
      name: 'Indeed',
      color: '#003a9c',
      hasDirect: true,
      url: ({ q, loc, params }) => {
        let u = 'https://www.indeed.com/jobs?q=' + q;
        if (loc) u += '&l=' + loc;
        if (params && params.indeed) u += '&fromage=' + params.indeed;
        return u;
      },
      googleSite: 'site:indeed.com',
    },
    {
      id: 'facebook',
      name: 'Facebook Jobs',
      color: '#1877f2',
      hasDirect: false,
      url: null,
      googleSite: 'site:facebook.com/jobs',
    },
    {
      id: 'bayt',
      name: 'Bayt',
      color: '#1565c0',
      hasDirect: true,
      url: ({ q }) => 'https://www.bayt.com/en/international/jobs/?keywords=' + q,
      googleSite: 'site:bayt.com',
    },
    {
      id: 'gulftalent',
      name: 'GulfTalent',
      color: '#e65100',
      hasDirect: true,
      url: ({ q }) => 'https://www.gulftalent.com/jobs?keyword=' + q,
      googleSite: 'site:gulftalent.com',
    },
  ];

  /* ========================================
     Platform Icon SVGs
     ======================================== */

  const ICONS = {
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',

    wuzzuf: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1 5.5h2v3h-2v-3zm0 4.5h2v5h-2v-5z"/></svg>',

    indeed: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.5 13.5h-9v-2h9v2zm0-4h-9v-2h9v2zm0-4h-9v-2h9v2z"/></svg>',

    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.445 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',

    bayt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L2 12h3v9h6v-6h2v6h6v-9h3L12 3zm0 2.84L17.16 11H16v8h-2v-6H10v6H8v-8H6.84L12 5.84z"/></svg>',

    gulftalent: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3zm0 2.84L17.16 11H16v6h-2v-5H10v5H8v-6H6.84L12 5.84z"/></svg>',
  };

  /* ========================================
     Build Search Query
     ======================================== */

  function buildSearchQuery(query, location, filters) {
    var q = (query || '').trim();
    var loc = (location || '').trim();

    var searchTerms = q;
    var searchLoc = loc;

    if (filters) {
      if (filters.workType === 'remote') {
        if (!/remote/i.test(searchTerms)) {
          searchTerms = (searchTerms + ' Remote').trim();
        }
      } else if (filters.workType === 'onsite') {
        if (!/on.?site|in.?office/i.test(searchTerms)) {
          searchTerms = (searchTerms + ' On-site').trim();
        }
      }
    }

    return { query: searchTerms, location: searchLoc };
  }

  /* ========================================
     Generate Platform Links
     ======================================== */

  function generatePlatformLinks(query, location, filters) {
    var built = buildSearchQuery(query, location, filters);
    var q = built.query;
    var loc = built.location;
    var recencyKey = (filters && filters.datePosted) || '';
    var recencyParams = RECENCY_MAP[recencyKey] || {};

    var encodedQ = encodeURIComponent(q);
    var encodedLoc = loc ? encodeURIComponent(loc) : '';
    var googleRecency = recencyParams.google || '';

    return PLATFORMS.map(function(platform) {
      var directUrl = platform.hasDirect && platform.url
        ? platform.url({ q: encodedQ, loc: encodedLoc, params: recencyParams })
        : null;

      var googleQuery = platform.googleSite;
      if (q) googleQuery += ' ' + q;
      if (loc) googleQuery += ' ' + loc;
      var googleUrl = 'https://www.google.com/search?q=' + encodeURIComponent(googleQuery);
      if (googleRecency) googleUrl += '&tbs=' + googleRecency;

      return {
        id: platform.id,
        name: platform.name,
        color: platform.color,
        icon: ICONS[platform.id] || '',
        directUrl: directUrl,
        googleUrl: googleUrl,
        hasDirect: platform.hasDirect,
      };
    });
  }

  /* ========================================
     Render "Search More Jobs" UI
     ======================================== */

  function render(containerSelector, query, location, filters) {
    var container = document.querySelector(containerSelector);
    if (!container) return;

    var links = generatePlatformLinks(query, location, filters);
    if (!links || !links.length) {
      container.hidden = true;
      return;
    }

    container.hidden = false;

    var grid = container.querySelector('.ext-search__grid');
    if (!grid) return;

    grid.innerHTML = '';

    var fragment = document.createDocumentFragment();

    links.forEach(function(link) {
      var card = document.createElement('div');
      card.className = 'ext-card';
      card.style.setProperty('--brand', link.color);
      card.style.setProperty('--brand-light', link.color + '1a');

      var iconHtml = link.icon || '<span class="ext-card__letter">' + link.name.charAt(0) + '</span>';

      var actionsHtml = '';
      if (link.hasDirect && link.directUrl) {
        actionsHtml += '<a class="ext-card__btn ext-card__btn--direct" href="' + link.directUrl + '" target="_blank" rel="noopener noreferrer">Search</a>';
      }
      actionsHtml += '<a class="ext-card__btn ext-card__btn--google" href="' + link.googleUrl + '" target="_blank" rel="noopener noreferrer">Google</a>';

      card.innerHTML =
        '<div class="ext-card__icon-wrap" style="background:' + link.color + '">' +
          iconHtml +
        '</div>' +
        '<div class="ext-card__info">' +
          '<span class="ext-card__name">' + link.name + '</span>' +
        '</div>' +
        '<div class="ext-card__actions">' +
          actionsHtml +
        '</div>';

      fragment.appendChild(card);
    });

    grid.appendChild(fragment);
  }

  /* ========================================
     Public API
     ======================================== */

  return {
    buildSearchQuery: buildSearchQuery,
    generatePlatformLinks: generatePlatformLinks,
    render: render,
  };

})();
