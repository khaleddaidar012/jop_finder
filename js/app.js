/* ============================================
   Smart Job Finder — Application
   ============================================ */

const App = (() => {
  'use strict';

  const SEARCH_ASSIST = [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/jobs/search/?keywords=' },
    { name: 'Wuzzuf', url: 'https://wuzzuf.net/search/jobs/?q=' },
    { name: 'Bayt', url: 'https://www.bayt.com/en/international/jobs/?keywords=' },
    { name: 'GulfTalent', url: 'https://www.gulftalent.com/jobs?keyword=' },
  ];

  const GOOGLE_SMART_SEARCH = [
    { name: 'LinkedIn', site: 'site:linkedin.com/jobs' },
    { name: 'Wuzzuf', site: 'site:wuzzuf.net' },
    { name: 'Bayt', site: 'site:bayt.com' },
    { name: 'GulfTalent', site: 'site:gulftalent.com' },
  ];

  const LOW_JOB_THRESHOLD = 15;

  const i18n = {
    en: {
      appName: 'Smart Job Finder',
      searchPlaceholder: 'Job title, keyword, or company',
      locationPlaceholder: 'Location',
      quoteText: 'The future depends on what you do today.',
      quoteAuthor: '\u2014 Mahatma Gandhi',
      privacy: 'Privacy',
      terms: 'Terms',
      contact: 'Contact',
      externalSearchTitle: 'Still looking? Explore externally',
      externalSearchHint: 'View these platforms for additional listings.',
      searchAssistTitle: 'Explore externally',
      googleSmartTitle: 'Search via Google',
      lowJobFallback: 'Only found a few results.',
      lowJobFallbackHint: 'Expand your search on these major platforms for more opportunities.',
      exploreMore: 'Explore More Results',
      filterAllTypes: 'All Types',
      filterFullTime: 'Full-Time',
      filterPartTime: 'Part-Time',
      filterContract: 'Contract',
      filterRemote: 'Remote',
      filterInternship: 'Internship',
      filterAnyTime: 'Any Time',
      filter24h: 'Past 24h',
      filter3d: 'Past 3 Days',
      filter7d: 'Past Week',
      filter30d: 'Past Month',
      filterAnySalary: 'Any Salary',
      filter50k: '$50k+',
      filter75k: '$75k+',
      filter100k: '$100k+',
      filter150k: '$150k+',
      filterLocation: 'Filter by location...',
      filterAnyType: 'All Types',
      filterRemote2: 'Remote',
      filterHybrid: 'Hybrid',
      filterOnsite: 'On-site',
      clearFilters: 'Clear',
      sourcesLabel: 'Sources:',
      applyNow: 'Apply Now',
      jobsFound: 'jobs found',
      page: 'Page',
      of: 'of',
      prev: '\u2190 Prev',
      next: 'Next \u2192',
      searchForJobs: 'Search for jobs to get started',
      searchHint: 'Try a role like "Software Engineer" or "Product Manager"',
    },
    ar: {
      appName: '\u0628\u0627\u062D\u062B \u0627\u0644\u0648\u0638\u0627\u0626\u0641 \u0627\u0644\u0630\u0643\u064A',
      searchPlaceholder: '\u0627\u0644\u0645\u0633\u0645\u0649 \u0627\u0644\u0648\u0638\u064A\u0641\u064A\u060C \u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0641\u062A\u0627\u062D\u064A\u0629\u060C \u0623\u0648 \u0627\u0644\u0634\u0631\u0643\u0629',
      locationPlaceholder: '\u0627\u0644\u0645\u0648\u0642\u0639',
      quoteText: '\u0627\u0644\u0645\u0633\u062A\u0642\u0628\u0644 \u064A\u0639\u062A\u0645\u062F \u0639\u0644\u0649 \u0645\u0627 \u062A\u0641\u0639\u0644\u0647 \u0627\u0644\u064A\u0648\u0645.',
      quoteAuthor: '\u2014 \u0645\u0627\u0647\u0627\u062A\u0645\u0627 \u063A\u0627\u0646\u062F\u064A',
      privacy: '\u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629',
      terms: '\u0627\u0644\u0634\u0631\u0648\u0637',
      contact: '\u0627\u062A\u0635\u0644 \u0628\u0646\u0627',
      externalSearchTitle: '\u0645\u0627 \u0632\u0644\u062A \u062A\u0628\u062D\u062B\u061F \u0627\u0633\u062A\u0643\u0634\u0641 \u062E\u0627\u0631\u062C\u064A\u0627\u064B',
      externalSearchHint: '\u0627\u0637\u0644\u0639 \u0639\u0644\u0649 \u0647\u0630\u0647 \u0627\u0644\u0645\u0646\u0635\u0627\u062A \u0644\u0644\u062D\u0635\u0648\u0644 \u0639\u0644\u0649 \u0642\u0627\u0626\u0645\u0629 \u0625\u0636\u0627\u0641\u064A\u0629.',
      searchAssistTitle: '\u0627\u0633\u062A\u0643\u0634\u0641 \u062E\u0627\u0631\u062C\u064A\u0627\u064B',
      googleSmartTitle: '\u0628\u062D\u062B \u0639\u0628\u0631 \u062C\u0648\u062C\u0644',
      lowJobFallback: '\u062A\u0645 \u0627\u0644\u0639\u062B\u0648\u0631 \u0639\u0644\u0649 \u0646\u062A\u0627\u0626\u062C \u0642\u0644\u064A\u0644\u0629 \u0641\u0642\u0637.',
      lowJobFallbackHint: '\u0648\u0633\u0639 \u0628\u062D\u062B\u0643 \u0639\u0644\u0649 \u0647\u0630\u0647 \u0627\u0644\u0645\u0646\u0635\u0627\u062A \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0644\u0644\u0645\u0632\u064A\u062F \u0645\u0646 \u0627\u0644\u0641\u0631\u0635.',
      exploreMore: '\u0627\u0633\u062A\u0643\u0634\u0641 \u0627\u0644\u0645\u0632\u064A\u062F \u0645\u0646 \u0627\u0644\u0646\u062A\u0627\u0626\u062C',
      filterAllTypes: '\u062C\u0645\u064A\u0639 \u0627\u0644\u0623\u0646\u0648\u0627\u0639',
      filterFullTime: '\u062F\u0648\u0627\u0645 \u0643\u0627\u0645\u0644',
      filterPartTime: '\u062F\u0648\u0627\u0645 \u062C\u0632\u0626\u064A',
      filterContract: '\u0639\u0642\u062F',
      filterRemote: '\u0639\u0646 \u0628\u0639\u062F',
      filterInternship: '\u062A\u062F\u0631\u064A\u0628',
      filterAnyTime: '\u0623\u064A \u0648\u0642\u062A',
      filter24h: '\u0622\u062E\u0631 24 \u0633\u0627\u0639\u0629',
      filter3d: '\u0622\u062E\u0631 3 \u0623\u064A\u0627\u0645',
      filter7d: '\u0622\u062E\u0631 \u0623\u0633\u0628\u0648\u0639',
      filter30d: '\u0622\u062E\u0631 \u0634\u0647\u0631',
      filterAnySalary: '\u0623\u064A \u0631\u0627\u062A\u0628',
      filter50k: '\u0665\u0660\u0660\u0660\u0660 \u062F\u0648\u0644\u0627\u0631+',
      filter75k: '\u0667\u0665\u0660\u0660\u0660 \u062F\u0648\u0644\u0627\u0631+',
      filter100k: '\u0661\u0660\u0660\u0660\u0660\u0660 \u062F\u0648\u0644\u0627\u0631+',
      filter150k: '\u0661\u0665\u0660\u0660\u0660\u0660 \u062F\u0648\u0644\u0627\u0631+',
      filterLocation: '\u062A\u0635\u0641\u064A\u0629 \u0628\u0627\u0644\u0645\u0648\u0642\u0639...',
      filterAnyType: '\u062C\u0645\u064A\u0639 \u0627\u0644\u0623\u0646\u0648\u0627\u0639',
      filterRemote2: '\u0639\u0646 \u0628\u0639\u062F',
      filterHybrid: '\u0645\u062E\u062A\u0644\u0637',
      filterOnsite: '\u0641\u064A \u0627\u0644\u0645\u0643\u062A\u0628',
      clearFilters: '\u0645\u0633\u062D',
      sourcesLabel: '\u0627\u0644\u0645\u0635\u0627\u062F\u0631:',
      applyNow: '\u062A\u0642\u062F\u0645 \u0627\u0644\u0622\u0646',
      jobsFound: '\u0648\u0638\u064A\u0641\u0629 \u0645\u0648\u062C\u0648\u062F\u0629',
      page: '\u0627\u0644\u0635\u0641\u062D\u0629',
      of: '\u0645\u0646',
      prev: '\u2190 \u0627\u0644\u0633\u0627\u0628\u0642',
      next: '\u0627\u0644\u062A\u0627\u0644\u064A \u2192',
      searchForJobs: '\u0627\u0628\u062D\u062B \u0639\u0646 \u0648\u0638\u0627\u0626\u0641 \u0644\u0644\u0628\u062F\u0621',
      searchHint: '\u062C\u0631\u0628 \u0645\u0633\u0645\u0649 \u0648\u0638\u064A\u0641\u064A \u0645\u062B\u0644 "\u0645\u0647\u0646\u062F\u0633 \u0628\u0631\u0645\u062C\u064A\u0627\u062A" \u0623\u0648 "\u0645\u062F\u064A\u0631 \u0645\u0646\u062A\u062C"',
    },
  };

  const state = {
    query: '',
    location: '',
    filters: {
      jobType: '',
      datePosted: '',
      salary: '',
      remoteOnly: false,
      workType: '',
      sources: [],
      locationFilter: '',
    },
    selectedSources: [],
    allJobs: [],
    jobs: [],
    pagination: { page: 1, totalPages: 1, totalResults: 0, perPage: 30 },
    isLoading: false,
    firstBatchReceived: false,
    error: null,
    hasSearched: false,
  };

  let dedupSet = new Set();

  let debugCounts = { api: 0, merged: 0, rendered: 0 };

  const dom = {};

  function cacheDOM() {
    dom.html = document.documentElement;
    dom.headerSearch = document.getElementById('headerSearch');
    dom.headerQuery = document.getElementById('headerQuery');
    dom.headerLocation = document.getElementById('headerLocation');
    dom.jobsContainer = document.getElementById('jobsContainer');
    dom.jobsGrid = document.getElementById('jobsGrid');
    dom.jobsPlaceholder = document.getElementById('jobsPlaceholder');
    dom.jobCount = document.getElementById('jobCount');
    dom.filterJobType = document.getElementById('filterJobType');
    dom.filterDatePosted = document.getElementById('filterDatePosted');
    dom.filterSalary = document.getElementById('filterSalary');
    dom.filterRemote = document.getElementById('filterRemote');
    dom.filterWorkType = document.getElementById('filterWorkType');
    dom.filterLocationInput = document.getElementById('filterLocationInput');
    dom.filterSourcesTags = document.getElementById('filterSourcesTags');
    dom.clearFilters = document.getElementById('clearFilters');
    dom.pagination = document.getElementById('pagination');
    dom.prevPage = document.getElementById('prevPage');
    dom.nextPage = document.getElementById('nextPage');
    dom.pageInfo = document.getElementById('pageInfo');
    dom.themeToggle = document.getElementById('themeToggle');
    dom.langToggle = document.getElementById('langToggle');
    dom.currentYear = document.getElementById('currentYear');
    dom.extSearch = document.getElementById('extSearch');
    dom.extSearchGrid = document.getElementById('extSearchGrid');
    dom.fallbackContainer = document.getElementById('fallbackContainer');
  }

  function initTheme() {
    const saved = localStorage.getItem('sjf-theme') || 'light';
    dom.html.setAttribute('data-theme', saved);
  }

  function toggleTheme() {
    const cur = dom.html.getAttribute('data-theme');
    const next = cur === 'light' ? 'dark' : 'light';
    dom.html.setAttribute('data-theme', next);
    localStorage.setItem('sjf-theme', next);
    JobRenderer.refreshSourceBadges();
  }

  let currentLang = localStorage.getItem('sjf-lang') || 'en';

  function t(key) {
    return (i18n[currentLang] && i18n[currentLang][key]) || key;
  }

  function applyTranslation() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.innerHTML = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
  }

  function applyDirection() {
    dom.html.setAttribute('lang', currentLang);
    dom.html.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
  }

  function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    localStorage.setItem('sjf-lang', currentLang);
    applyDirection();
    applyTranslation();
  }

  function show(el) { if (el) el.hidden = false; }
  function hide(el) { if (el) el.hidden = true; }

  let placeholderHTML = '';

  function showPlaceholder(message) {
    hide(dom.jobsGrid);
    hide(dom.pagination);
    show(dom.jobsPlaceholder);
    if (dom.jobsPlaceholder) {
      dom.jobsPlaceholder.innerHTML = message
        ? `<p class="placeholder__text">${message}</p>`
        : placeholderHTML;
    }
  }

  function showGrid() {
    hide(dom.jobsPlaceholder);
    show(dom.jobsGrid);
    show(dom.pagination);
  }

  function updatePagination() {
    const { page, totalPages, totalResults } = state.pagination;
    if (dom.jobCount) dom.jobCount.textContent = totalResults || 0;
    if (dom.pageInfo) dom.pageInfo.textContent = `Page ${page} of ${totalPages || 1}`;
    if (dom.prevPage) dom.prevPage.disabled = page <= 1;
    if (dom.nextPage) dom.nextPage.disabled = page >= totalPages;
  }

  /* ---------- Progressive Helpers ---------- */
  function getFilterInput() {
    return {
      query: state.query,
      remoteOnly: state.filters.remoteOnly,
      sources: state.selectedSources,
      location: state.filters.locationFilter,
      type: state.filters.jobType,
      workType: state.filters.workType,
      datePosted: state.filters.datePosted,
      salary: state.filters.salary,
    };
  }

  function renderFullList() {
    if (!state.allJobs.length) {
      state.jobs = [];
      state.pagination = { ...state.pagination, page: 1, totalPages: 1, totalResults: 0 };
      renderJobs();
      renderSourceTags();
      renderExternalLinks();
      renderLowJobFallback();
      return;
    }
    const filtered = JobFilters.applyAllFilters(state.allJobs, getFilterInput());
    state.jobs = filtered;
    debugCounts.merged = state.allJobs.length;
    const activeLocation = state.filters.locationFilter || state.location;
    console.log(`[Pipeline:Final] API total=${debugCounts.api} | Merged (raw)=${debugCounts.merged} | After filters=${filtered.length} | In UI=${filtered.length} | Location=${activeLocation || '(none)'}`);
    state.pagination = { ...state.pagination, page: 1, totalPages: 1, totalResults: filtered.length };
    renderJobs();
    renderSourceTags();
    renderExternalLinks();
    renderLowJobFallback();
  }

  function appendJobsProgressive(newJobs) {
    if (!newJobs.length) return;
    const matched = JobFilters.applyAllFilters(newJobs, getFilterInput());
    if (!matched.length) {
      console.log(`[Pipeline:Progressive] Batch of ${newJobs.length} jobs — all ${newJobs.length} filtered out by client filters`);
      return;
    }
    state.error = null;
    const startIndex = state.jobs.length;
    state.jobs.push(...matched);
    state.pagination.totalResults = state.jobs.length;
    console.log(`[Pipeline:Progressive] ${matched.length}/${newJobs.length} passed filters (total in UI: ${state.jobs.length})`);
    JobRenderer.renderJobs(matched, dom.jobsGrid, { append: startIndex > 0, startIndex });
    updatePagination();
    renderSourceTags();
    renderExternalLinks();
    renderLowJobFallback();
  }

  /* ---------- Render ---------- */
  function renderJobs() {
    if (state.isLoading && !state.firstBatchReceived) {
      hide(dom.jobsPlaceholder);
      show(dom.jobsGrid);
      hide(dom.pagination);
      JobUX.showSkeleton(dom.jobsGrid, 8);
      return;
    }

    if (state.error) {
      console.log(`[Debug:Render] state.error blocked render — "${state.error}"`);
      hide(dom.jobsPlaceholder);
      show(dom.jobsGrid);
      hide(dom.pagination);
      JobUX.showError(dom.jobsGrid, state.error, () => fetchJobs());
      return;
    }

    if (!state.jobs.length) {
      if (state.hasSearched) {
        const activeLocation = state.filters.locationFilter || state.location;
        const intent = activeLocation ? JobFilters.extractGeoIntent(activeLocation) : null;
        const msg = JobFilters.noResultsMessage({
          query: state.query,
          location: activeLocation,
          sources: state.selectedSources,
          remoteOnly: state.filters.remoteOnly,
          workType: state.filters.workType,
        });
        let hint = '';
        if (activeLocation && !JobFilters.isRemoteQuery(activeLocation)) {
          if (intent && intent.country && intent.country !== 'remote') {
            hint = 'Try broadening your search or check if the location is spelled correctly';
          } else {
            hint = 'Try broadening your search or searching "Remote" for work-from-home positions';
          }
        }
        hide(dom.jobsPlaceholder);
        show(dom.jobsGrid);
        hide(dom.pagination);
        JobUX.showEmptyState(dom.jobsGrid, msg, hint);
      } else {
        showPlaceholder();
        hide(dom.pagination);
      }
      updatePagination();
      return;
    }

    hide(dom.jobsPlaceholder);
    show(dom.jobsGrid);
    if (state.isLoading) {
      hide(dom.pagination);
    } else {
      show(dom.pagination);
    }
    updatePagination();
    debugCounts.rendered = state.jobs.length;
    const rendered = JobRenderer.renderJobs(state.jobs, dom.jobsGrid, { startIndex: 0 });
    if (!state.isLoading) {
      console.log(`[Debug:Render] Rendered ${rendered} job cards in UI (total in state: ${state.jobs.length})`);
    }
  }

  /* ---------- External Search via ExternalSearch module ---------- */
  function renderExternalLinks() {
    if (!state.hasSearched) {
      if (dom.extSearch) dom.extSearch.hidden = true;
      return;
    }
    const activeLocation = state.filters.locationFilter || state.location;
    const expandedQuery = typeof QueryBuilder !== 'undefined'
      ? QueryBuilder.expand(state.query, activeLocation, state.filters)
      : null;
    const searchQuery = expandedQuery ? expandedQuery.primary : state.query;
    ExternalSearch.render('#extSearch', searchQuery, activeLocation, state.filters);
  }

  /* ---------- Low Job Count Fallback ---------- */
  function renderLowJobFallback() {
    if (!dom.fallbackContainer) return;
    const total = state.allJobs.length;
    if (total >= LOW_JOB_THRESHOLD || total === 0) {
      dom.fallbackContainer.hidden = true;
      return;
    }
    dom.fallbackContainer.hidden = false;
    const q = (state.query + ' ' + state.location).trim() || 'jobs';
    const query = encodeURIComponent(q);

    dom.fallbackContainer.innerHTML = `
      <div class="fallback">
        <div class="fallback__icon">
          <svg width="40" height="40" viewBox="0 0 80 80" fill="none" aria-hidden="true">
            <circle cx="40" cy="40" r="28" stroke="currentColor" stroke-width="3" opacity=".2"/>
            <path d="M30 35h20M40 25v20" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".4"/>
          </svg>
        </div>
        <p class="fallback__text" data-i18n="lowJobFallback">Only found a few results.</p>
        <p class="fallback__hint" data-i18n="lowJobFallbackHint">Expand your search on these major platforms for more opportunities.</p>
        <div class="fallback__actions">
          ${SEARCH_ASSIST.map(p => `<a class="fallback__btn" href="${p.url + query}" target="_blank" rel="noopener noreferrer">${p.name}</a>`).join('')}
          <a class="fallback__btn fallback__btn--google" href="https://www.google.com/search?q=${encodeURIComponent('jobs ' + q)}" target="_blank" rel="noopener noreferrer">Google</a>
        </div>
        <p class="fallback__cta" data-i18n="exploreMore">Explore More Results</p>
      </div>
    `;
  }

  /* ---------- Source Tags ---------- */
  function renderSourceTags() {
    if (!dom.filterSourcesTags) return;
    const available = JobFilters.getAvailableSources(state.allJobs);
    if (!available.length) { dom.filterSourcesTags.innerHTML = ''; return; }
    dom.filterSourcesTags.innerHTML = available.map(src => {
      const active = state.selectedSources.includes(src) ? ' is-active' : '';
      return `<button class="source-tag${active}" data-source="${src}">${src}</button>`;
    }).join('');
    dom.filterSourcesTags.querySelectorAll('.source-tag').forEach(btn => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.source;
        const idx = state.selectedSources.indexOf(src);
        if (idx > -1) state.selectedSources.splice(idx, 1);
        else state.selectedSources.push(src);
        applyFilters();
      });
    });
  }

  /* ---------- Client-side Filtering ---------- */
  function applyFilters() {
    if (!state.allJobs.length) {
      state.jobs = [];
      state.pagination = { ...state.pagination, page: 1, totalPages: 1, totalResults: 0 };
      renderJobs();
      renderSourceTags();
      renderExternalLinks();
      return;
    }

    let filtered = JobFilters.applyAllFilters(state.allJobs, getFilterInput());

    const activeLocation = state.filters.locationFilter || state.location;
    if (activeLocation && typeof JobFilters !== 'undefined') {
      const before = filtered.length;
      filtered = filtered.filter(j => JobFilters.hardCountryFirewall(j, activeLocation));
      const rejected = before - filtered.length;
      if (rejected > 0) console.log(`[CountryFirewall] Layer 3 rejected ${rejected} jobs for location "${activeLocation}"`);
    }

    if (state.isLoading) {
      state.jobs = filtered;
      state.pagination = { ...state.pagination, page: 1, totalPages: 1, totalResults: filtered.length };
    } else {
      const paginated = JobAPI.paginateJobs(filtered, state.pagination.page, state.pagination.perPage);
      state.jobs = paginated.jobs;
      state.pagination = { ...state.pagination, ...paginated.pagination };
    }

    renderJobs();
    renderSourceTags();
    renderExternalLinks();
    renderLowJobFallback();
  }

  /* ---------- Arabic External Job Discovery (Google CSE) ---------- */
  async function fetchArabicExternalJobs() {
    return;

    const query = state.query || '';
    const location = state.location || '';
    if (!query && !location) return;

    try {
      const queryResult = ArabicQueryBuilder.buildQuery(query, location);
      const primaryQuery = queryResult.primary;

      console.log('[ArabicDiscovery] Query:', primaryQuery.slice(0, 120));

      const result = await GoogleCSE.search(primaryQuery);
      if (!result || !result.items || !result.items.length) {
        console.log('[ArabicDiscovery] No results');
        return;
      }

      let jobs = ExternalNormalizer.normalizeBatch(result.items, location);
      if (!jobs.length) return;

      const country = state.filters.locationFilter || state.location || '';
      if (country && typeof CountryFilterEngine !== 'undefined') {
        jobs = CountryFilterEngine.strictFilter(jobs, country);
      }
      if (!jobs.length) return;

      console.log(`[ArabicDiscovery] Adding ${jobs.length} external jobs`);
      state.allJobs.push(...jobs);

      if (state.firstBatchReceived) {
        renderFullList();
      } else {
        state.hasSearched = true;
        state.firstBatchReceived = true;
        state.pagination.page = 1;
        renderFullList();
      }
    } catch (err) {
      console.warn('[ArabicDiscovery] Error:', err?.message || err);
    }
  }

  /* ---------- Fetch (Progressive) via Orchestrator ---------- */
  async function fetchJobs() {
    if (state.isLoading) return;
    state.isLoading = true;
    state.firstBatchReceived = false;
    state.error = null;
    state.allJobs = [];
    state.jobs = [];
    state.hasSearched = false;
    debugCounts = { api: 0, merged: 0, rendered: 0 };

    if (typeof LoadingBarController !== 'undefined') {
      LoadingBarController.start('Searching jobs...');
    }

    renderJobs();

    const expandedQuery = typeof QueryBuilder !== 'undefined'
      ? QueryBuilder.expand(state.query, state.location, state.filters)
      : null;
    const apiQuery = expandedQuery ? expandedQuery.primary : state.query;
    if (expandedQuery && expandedQuery.analysis) {
      console.log('[QueryBuilder] Analysis:', expandedQuery.analysis);
    }

    const searchParams = {
      query: apiQuery,
      location: state.location,
      country: state.filters.locationFilter || state.location || '',
      page: 1,
    };

    let hasAnySuccess = false;

    fetchArabicExternalJobs();

    try {
      if (typeof JobOrchestrator !== 'undefined') {
        await JobOrchestrator.search(searchParams, {
          onBatch(source, processedJobs) {
            if (!processedJobs || !processedJobs.length) return;
            hasAnySuccess = true;
            state.error = null;
            if (source) QuotaTracker.increaseQuota(source);
            debugCounts.api += processedJobs.length;
            console.log(`[Pipeline:API] ${source}: ${processedJobs.length} jobs (total raw: ${debugCounts.api})`);
            state.allJobs.push(...processedJobs);
            if (!state.firstBatchReceived) {
              state.firstBatchReceived = true;
              state.hasSearched = true;
              state.pagination.page = 1;
              renderFullList();
              if (typeof LoadingBarController !== 'undefined') LoadingBarController.update(30, 'Fetching more...');
            } else {
              appendJobsProgressive(processedJobs);
            }
          },
          onError(source, err) {
            console.warn(`[Orchestrator:${source}] Failed:`, err?.message || err);
          },
          onEnrichment(enrichedJobs) {
            if (!enrichedJobs || !enrichedJobs.length) return;
            if (typeof LoadingBarController !== 'undefined') LoadingBarController.update(70, 'AI analysis...');
            var idMap = {};
            for (var ei = 0; ei < enrichedJobs.length; ei++) {
              if (enrichedJobs[ei].id) idMap[enrichedJobs[ei].id] = enrichedJobs[ei];
            }
            var replaced = 0;
            for (var si = 0; si < state.allJobs.length; si++) {
              var job = state.allJobs[si];
              if (job && job.id && idMap[job.id]) {
                state.allJobs[si] = idMap[job.id];
                replaced++;
              }
            }
            if (replaced > 0) {
              console.log('[AI] Enriched ' + replaced + ' jobs in state, re-rendering');
              renderFullList();
              if (typeof LoadingBarController !== 'undefined') LoadingBarController.update(85, 'Ready');
            }
          },
          onComplete() {
            state.isLoading = false;
            if (!hasAnySuccess && state.allJobs.length === 0) {
              state.error = 'All job sources returned errors. Please try again.';
              state.hasSearched = true;
              renderJobs();
            } else if (state.firstBatchReceived) {
              renderFullList();
            } else {
              state.hasSearched = true;
              renderJobs();
            }
            renderLowJobFallback();
            renderExternalLinks();
            if (typeof LoadingBarController !== 'undefined') LoadingBarController.finish();
          },
        });
      } else {
        await JobAPI.fetchAllJobsProgressive(
          { query: apiQuery, location: state.location, page: 1 },
          {
            onBatch(source, jobs) {
              if (!jobs.length) return;
              const newJobs = [];
              for (const job of jobs) {
                const key = `${job.title}|${job.company}|${job.url}`.toLowerCase().replace(/[^a-z0-9|]/g, '');
                if (!dedupSet.has(key)) { dedupSet.add(key); newJobs.push(job); }
              }
              if (!newJobs.length) return;
              const activeLocation = state.filters.locationFilter || state.location;
              if (activeLocation && typeof JobFilters !== 'undefined') {
                const geoIntent = JobFilters.extractGeoIntent(activeLocation);
                if (geoIntent && geoIntent.country) {
                  const before = newJobs.length;
                  const filtered = newJobs.filter(j => JobFilters.hardCountryFirewall(j, activeLocation));
                  newJobs.length = 0;
                  newJobs.push(...filtered);
                  const rejected = before - filtered.length;
                  if (rejected > 0) console.log(`[CountryFirewall] Layer 1 rejected ${rejected} jobs for location "${activeLocation}"`);
                  if (!newJobs.length) return;
                }
              }
              hasAnySuccess = true;
              if (source) QuotaTracker.increaseQuota(source);
              state.allJobs.push(...newJobs);
              if (!state.firstBatchReceived) {
                state.firstBatchReceived = true;
                state.hasSearched = true;
                state.pagination.page = 1;
                renderFullList();
              } else { appendJobsProgressive(newJobs); }
            },
            onError(source, err) { console.warn(`[${source}] Failed:`, err?.message || err); },
            onComplete() {
              state.isLoading = false;
              if (!hasAnySuccess && state.allJobs.length === 0) {
                state.error = 'All job sources returned errors. Please try again.';
                state.hasSearched = true; renderJobs();
              } else if (state.firstBatchReceived) { renderFullList(); }
              else { state.hasSearched = true; renderJobs(); }
              renderLowJobFallback(); renderExternalLinks();
              if (typeof LoadingBarController !== 'undefined') LoadingBarController.finish();
            },
          }
        );
      }
    } catch (err) {
      state.isLoading = false;
      if (state.allJobs.length === 0) {
        state.error = err.message || 'Failed to fetch jobs';
        state.hasSearched = true;
        renderJobs();
      }
      if (typeof LoadingBarController !== 'undefined') LoadingBarController.finish();
    }
  }

  /* ---------- Handlers ---------- */
  function handleSearch(e) {
    e.preventDefault();
    state.query = dom.headerQuery ? dom.headerQuery.value.trim() : '';
    state.location = dom.headerLocation ? dom.headerLocation.value.trim() : '';
    state.selectedSources = [];
    state.hasSearched = false;
    collectFilterValues();
    fetchJobs();
  }

  function collectFilterValues() {
    state.filters.jobType = dom.filterJobType ? dom.filterJobType.value : '';
    state.filters.datePosted = dom.filterDatePosted ? dom.filterDatePosted.value : '';
    state.filters.salary = dom.filterSalary ? dom.filterSalary.value : '';
    state.filters.remoteOnly = dom.filterRemote ? dom.filterRemote.checked : false;
    state.filters.workType = dom.filterWorkType ? dom.filterWorkType.value : '';
    state.filters.locationFilter = dom.filterLocationInput ? dom.filterLocationInput.value.trim() : '';
  }

  function handleFilterChange() {
    collectFilterValues();
    if (!state.allJobs.length) return;
    state.pagination.page = 1;
    applyFilters();
  }

  function handleClearFilters() {
    if (dom.filterJobType) dom.filterJobType.value = '';
    if (dom.filterDatePosted) dom.filterDatePosted.value = '';
    if (dom.filterSalary) dom.filterSalary.value = '';
    if (dom.filterRemote) dom.filterRemote.checked = false;
    if (dom.filterWorkType) dom.filterWorkType.value = '';
    if (dom.filterLocationInput) dom.filterLocationInput.value = '';
    state.selectedSources = [];
    state.filters = { jobType: '', datePosted: '', salary: '', remoteOnly: false, workType: '', sources: [], locationFilter: '' };
    state.pagination.page = 1;
    if (state.allJobs.length) { applyFilters(); }
    else { state.jobs = []; renderJobs(); renderExternalLinks(); renderLowJobFallback(); }
  }

  function handlePrevPage() {
    if (state.pagination.page > 1) { state.pagination.page--; applyFilters(); }
  }

  function handleNextPage() {
    if (state.pagination.page < state.pagination.totalPages) { state.pagination.page++; applyFilters(); }
  }

  function setCurrentYear() {
    if (dom.currentYear) dom.currentYear.textContent = new Date().getFullYear();
  }

  function bindEvents() {
    if (dom.headerSearch) dom.headerSearch.addEventListener('submit', handleSearch);
    if (dom.filterJobType) dom.filterJobType.addEventListener('change', handleFilterChange);
    if (dom.filterDatePosted) dom.filterDatePosted.addEventListener('change', handleFilterChange);
    if (dom.filterSalary) dom.filterSalary.addEventListener('change', handleFilterChange);
    if (dom.filterRemote) dom.filterRemote.addEventListener('change', handleFilterChange);
    if (dom.filterWorkType) dom.filterWorkType.addEventListener('change', handleFilterChange);
    if (dom.filterLocationInput) dom.filterLocationInput.addEventListener('input', handleFilterChange);
    if (dom.clearFilters) dom.clearFilters.addEventListener('click', handleClearFilters);
    if (dom.prevPage) dom.prevPage.addEventListener('click', handlePrevPage);
    if (dom.nextPage) dom.nextPage.addEventListener('click', handleNextPage);
    if (dom.themeToggle) dom.themeToggle.addEventListener('click', toggleTheme);
    if (dom.langToggle) dom.langToggle.addEventListener('click', toggleLanguage);
  }

  function init() {
    cacheDOM();
    initTheme();
    currentLang = localStorage.getItem('sjf-lang') || 'en';
    applyDirection();
    applyTranslation();
    setCurrentYear();
    QuotaTracker.initDefaults();
    if (typeof SearchProviders !== 'undefined') SearchProviders.init();
    bindEvents();
    if (dom.jobsPlaceholder) placeholderHTML = dom.jobsPlaceholder.innerHTML;
    showPlaceholder();
    updatePagination();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
