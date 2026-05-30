const ExternalRenderer = (() => {
  'use strict';

  const SOURCE_BADGE_CONFIG = {
    wuzzuf:      { emoji: '\uD83C\uDDF8\uD83C\uDDEC', label: 'Wuzzuf',     color: '#e11d48' },
    bayt:        { emoji: '\uD83C\uDF0D',             label: 'Bayt',       color: '#1565c0' },
    gulftalent:  { emoji: '\uD83D\uDCBC',             label: 'GulfTalent', color: '#e65100' },
    forasna:     { emoji: '\uD83D\uDFE2',             label: 'Forasna',    color: '#16a34a' },
    naukrigulf:  { emoji: '\uD83D\uDFA3',             label: 'NaukriGulf', color: '#7c3aed' },
    linkedin:    { emoji: '\uD83D\uDD35',             label: 'LinkedIn',   color: '#0a66c2' },
    indeed:      { emoji: '\uD83D\uDFE0',             label: 'Indeed',     color: '#003a9c' },
  };

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function truncate(str, maxLen) {
    if (!str) return '';
    if (str.length <= maxLen) return str;
    return str.slice(0, maxLen) + '...';
  }

  function createCard(job, index) {
    const card = document.createElement('a');
    card.href = job.url || '#';
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.className = 'job-card';
    card.style.animationDelay = `${(index || 0) * 0.04}s`;
    card.setAttribute('data-job-id', job.id || '');

    const srcConfig = SOURCE_BADGE_CONFIG[job.source] || { emoji: '\uD83D\uDCCC', label: 'Job', color: '#64748b' };
    const snippet = truncate(job.snippet || job.description || '', 200);

    card.innerHTML = `
      <div class="job-card__body">
        <div class="job-card__top">
          <div class="job-card__head">
            <h3 class="job-card__title">${escapeHtml(job.title)}</h3>
            <div class="job-card__company-row">
              <span class="job-card__company">${escapeHtml(job.company)}</span>
            </div>
          </div>
          <div class="job-card__badges">
            <span class="job-card__source-emoji" title="${srcConfig.label}">${srcConfig.emoji}</span>
            <span class="job-card__source-badge" style="background:${srcConfig.color}18;color:${srcConfig.color}">${srcConfig.label}</span>
          </div>
        </div>
        ${snippet ? `<p class="job-card__snippet">${escapeHtml(snippet)}</p>` : ''}
        ${job.location ? `<div class="job-card__meta"><span class="job-card__location"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>${escapeHtml(job.location)}</span></div>` : ''}
      </div>
      <div class="job-card__footer">
        <span class="job-card__apply">View on ${srcConfig.label}</span>
      </div>
    `;

    return card;
  }

  function render(jobs, container, options = {}) {
    if (!container) return;
    const append = options.append || false;
    const startIndex = options.startIndex || 0;

    if (!append) container.innerHTML = '';
    if (!jobs || !jobs.length) return;

    const fragment = document.createDocumentFragment();
    jobs.forEach((job, i) => {
      const card = createCard(job, startIndex + i);
      fragment.appendChild(card);
    });
    container.appendChild(fragment);
  }

  function renderChunked(jobs, container, options = {}) {
    if (!container) return;
    const chunkSize = 10;
    const startIndex = options.startIndex || 0;

    if (!options.append) container.innerHTML = '';
    if (!jobs || !jobs.length) return;

    let i = 0;
    function processChunk() {
      const fragment = document.createDocumentFragment();
      const end = Math.min(i + chunkSize, jobs.length);
      for (; i < end; i++) {
        fragment.appendChild(createCard(jobs[i], startIndex + i));
      }
      container.appendChild(fragment);
      if (i < jobs.length) requestAnimationFrame(processChunk);
    }
    requestAnimationFrame(processChunk);
  }

  return {
    createCard,
    render,
    renderChunked,
    SOURCE_BADGE_CONFIG,
  };

})();
