const JobRenderer = (() => {
  'use strict';

  const SOURCE_COLORS = {
    remotive:  { bg: '#eef2ff', text: '#4f46e5' },
    remoteok:  { bg: '#ecfdf5', text: '#059669' },
    arbeitnow: { bg: '#fef3c7', text: '#d97706' },
    himalayas: { bg: '#fce7f3', text: '#db2777' },
    adzuna:    { bg: '#dbeafe', text: '#2563eb' },
    jsearch:   { bg: '#f0fdfa', text: '#0d9488' },
    jooble:    { bg: '#fff7ed', text: '#ea580c' },
    usajobs:   { bg: '#f0fdf4', text: '#16a34a' },
    jobicy:    { bg: '#ede9fe', text: '#7c3aed' },
    reed:      { bg: '#fef2f2', text: '#dc2626' },
    wuzzuf:    { bg: '#ffe4e6', text: '#e11d48' },
    bayt:      { bg: '#dbeafe', text: '#1565c0' },
    gulftalent:{ bg: '#ffedd5', text: '#e65100' },
    forasna:   { bg: '#dcfce7', text: '#16a34a' },
    naukrigulf:{ bg: '#f3e8ff', text: '#7c3aed' },
    linkedin:  { bg: '#e0f2fe', text: '#0a66c2' },
    indeed:    { bg: '#e0f2fe', text: '#003a9c' },
  };

  const DARK_SOURCE_COLORS = {
    remotive:  { bg: 'rgba(79,70,229,.15)', text: '#a5b4fc' },
    remoteok:  { bg: 'rgba(5,150,105,.15)', text: '#6ee7b7' },
    arbeitnow: { bg: 'rgba(217,119,6,.15)', text: '#fcd34d' },
    himalayas: { bg: 'rgba(219,39,119,.15)', text: '#f9a8d4' },
    adzuna:    { bg: 'rgba(37,99,235,.15)', text: '#93c5fd' },
    jsearch:   { bg: 'rgba(13,148,136,.15)', text: '#5eead4' },
    jooble:    { bg: 'rgba(234,88,12,.15)', text: '#fdba74' },
    usajobs:   { bg: 'rgba(22,163,74,.15)', text: '#86efac' },
    jobicy:    { bg: 'rgba(124,58,237,.15)', text: '#c4b5fd' },
    reed:      { bg: 'rgba(220,38,38,.15)', text: '#fca5a5' },
    wuzzuf:    { bg: 'rgba(225,29,72,.15)',  text: '#fda4af' },
    bayt:      { bg: 'rgba(21,101,192,.15)', text: '#93c5fd' },
    gulftalent:{ bg: 'rgba(230,81,0,.15)',   text: '#fdba74' },
    forasna:   { bg: 'rgba(22,163,74,.15)',  text: '#86efac' },
    naukrigulf:{ bg: 'rgba(124,58,237,.15)', text: '#c4b5fd' },
    linkedin:  { bg: 'rgba(10,102,194,.15)', text: '#93c5fd' },
    indeed:    { bg: 'rgba(0,58,156,.15)',   text: '#93c5fd' },
  };

  const WORK_TYPE_COLORS = {
    remote: { bg: 'rgba(34,197,94,.12)', text: '#16a34a', label: 'Remote' },
    hybrid: { bg: 'rgba(251,191,36,.12)', text: '#d97706', label: 'Hybrid' },
    onsite: { bg: 'rgba(99,102,241,.12)', text: '#6366f1', label: 'On-site' },
  };

  function getSourceStyle(source) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const map = isDark ? DARK_SOURCE_COLORS : SOURCE_COLORS;
    return map[source] || { bg: 'var(--surface-hover)', text: 'var(--text-secondary)' };
  }

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000);
    if (days > 30) return `${Math.floor(days / 30)}mo ago`;
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'just now';
  }

  function formatSalary(salary) {
    if (!salary || salary === '-' || salary === 'null' || salary === 'undefined') return '';
    const s = String(salary).trim();
    const hasCurrency = /[£€$]/.test(s);
    if (hasCurrency) return s;
    const nums = s.replace(/[^0-9.]/g, ' ').trim().split(/\s+/).map(Number).filter(n => !isNaN(n) && n > 0);
    if (nums.length === 0) return s;
    if (nums.length === 1) return `$${Number(nums[0]).toLocaleString()}`;
    return `$${Number(nums[0]).toLocaleString()} - $${Number(nums[1]).toLocaleString()}`;
  }

  function createJobCard(job, index = 0) {
    const card = document.createElement('a');
    card.href = job.url || '#';
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.className = 'job-card';
    card.style.animationDelay = `${(index || 0) * 0.04}s`;
    card.setAttribute('data-job-id', job.id || '');

    const sourceStyle = getSourceStyle(job.source);
    const wtConfig = WORK_TYPE_COLORS[job.workType] || null;
    const salary = formatSalary(job.salary);
    const posted = timeAgo(job.date);
    const skills = Array.isArray(job.skills) ? job.skills : [];
    const tags = Array.isArray(job.tags) ? job.tags : [];
    const relevance = job.relevanceScore;
    const clarity = job.clarity;

    card.innerHTML = `
      <div class="job-card__body">
        <div class="job-card__top">
          <div class="job-card__head">
            <h3 class="job-card__title">${escapeHtml(job.title)}</h3>
            <div class="job-card__company-row">
              ${job.logo ? `<img class="job-card__company-logo" src="${escapeHtml(job.logo)}" alt="" loading="lazy" onerror="this.style.display='none'">` : ''}
              <span class="job-card__company">${escapeHtml(job.company || 'Unknown Company')}</span>
            </div>
          </div>
          <div class="job-card__badges">
            ${relevance ? `<span class="job-card__relevance" title="Relevance score: ${relevance}/10">${relevance}</span>` : ''}
            ${job.sourceEmoji ? `<span class="job-card__source-emoji" title="${escapeHtml(job.source)}">${job.sourceEmoji}</span>` : (job.sourceIcon ? `<img class="job-card__source-icon" src="${escapeHtml(job.sourceIcon)}" alt="${escapeHtml(job.source)}" loading="lazy" onerror="this.style.display='none'" title="${escapeHtml(job.source)}">` : '')}
            <span class="job-card__source-badge" style="background:${sourceStyle.bg};color:${sourceStyle.text}">${escapeHtml(job.source)}</span>
          </div>
        </div>
        <div class="job-card__meta">
          <span class="job-card__location">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            ${escapeHtml(job.location || 'Remote / Global')}
          </span>
          ${wtConfig ? `<span class="job-card__wt-badge" style="background:${wtConfig.bg};color:${wtConfig.text}">${wtConfig.label}</span>` : ''}
          ${clarity ? `<span class="job-card__clarity job-card__clarity--${clarity}">${escapeHtml(clarity)}</span>` : ''}
          ${salary ? `<span class="job-card__salary"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>${escapeHtml(salary)}</span>` : ''}
          ${posted ? `<span class="job-card__date"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>${escapeHtml(posted)}</span>` : ''}
        </div>
        ${tags.length ? `<div class="job-card__tags">${tags.map(t => `<span class="job-card__tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
        ${job.snippet ? `<p class="job-card__snippet">${escapeHtml(job.snippet)}</p>` : ''}
        ${skills.length ? `<div class="job-card__skills">${skills.map(s => `<span class="job-card__skill-tag">${escapeHtml(s)}</span>`).join('')}</div>` : ''}
      </div>
      <div class="job-card__footer">
        <span class="job-card__apply">Apply Now</span>
      </div>
    `;

    return card;
  }

  function clearContainer(container) {
    if (!container) return;
    container.innerHTML = '';
  }

  function renderJobs(jobs, container, options = {}) {
    if (!container) return 0;
    if (!options.append) clearContainer(container);
    if (!jobs || !jobs.length) {
      renderEmptyState(container, options.emptyMessage);
      return 0;
    }
    const fragment = document.createDocumentFragment();
    const startIdx = options.startIndex || 0;
    jobs.forEach((job, i) => {
      const card = createJobCard(job, startIdx + i);
      if (typeof options.onCardClick === 'function') {
        card.addEventListener('click', (e) => {
          if (!card.getAttribute('href') || card.getAttribute('href') === '#') {
            e.preventDefault();
            options.onCardClick(job, i, card);
          }
        });
      }
      fragment.appendChild(card);
    });
    container.appendChild(fragment);
    return jobs.length;
  }

  function renderEmptyState(container, message) {
    if (!container) return;
    clearContainer(container);
    const msg = message || 'No jobs found matching your filters.';
    const el = document.createElement('div');
    el.className = 'jobs__empty';
    el.innerHTML = `
      <div class="jobs__empty-icon">
        <svg width="48" height="48" viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect x="18" y="28" width="44" height="34" rx="4" stroke="currentColor" stroke-width="3" opacity=".35"/>
          <path d="M30 28v-5a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v5" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".35"/>
          <line x1="32" y1="43" x2="48" y2="43" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".35"/>
          <line x1="32" y1="51" x2="44" y2="51" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".25"/>
        </svg>
      </div>
      <p class="jobs__empty-text">${escapeHtml(msg)}</p>
      <p class="jobs__empty-hint">Try adjusting your search or clearing filters.</p>
    `;
    container.appendChild(el);
  }

  function renderLoading(container) {
    if (!container) return;
    clearContainer(container);
    const el = document.createElement('div');
    el.className = 'jobs__loading';
    el.innerHTML = `
      <div class="spinner"></div>
      <p class="jobs__loading-text">Searching&hellip;</p>
    `;
    container.appendChild(el);
  }

  function refreshSourceBadges() {
    document.querySelectorAll('.job-card__source-badge').forEach(badge => {
      const source = badge.textContent.trim().toLowerCase();
      const style = getSourceStyle(source);
      badge.style.background = style.bg;
      badge.style.color = style.text;
    });
  }

  return {
    createJobCard,
    renderJobs,
    renderEmptyState,
    renderLoading,
    clearContainer,
    refreshSourceBadges,
  };

})();
