const RenderEngine = (() => {
  'use strict';

  const CHUNK_SIZE = 10;
  const CHUNK_DELAY_MS = 16;

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function createJobCard(job, index) {
    const card = document.createElement('a');
    card.href = job.url || '#';
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.className = 'job-card';
    card.style.animationDelay = `${(index || 0) * 0.04}s`;
    card.setAttribute('data-job-id', job.id || '');

    const sourceEmoji = job.sourceEmoji || (job.sourceIcon && job.sourceIcon.length <= 2 ? job.sourceIcon : '\uD83D\uDCCC');
    const sourceName = job.source || 'unknown';
    const skills = Array.isArray(job.skills) ? job.skills : [];

    let salaryHtml = '';
    if (job.salary) {
      const s = String(job.salary).trim();
      salaryHtml = `<span class="job-card__salary">${escapeHtml(s)}</span>`;
    }

    let skillsHtml = '';
    if (skills.length) {
      skillsHtml = `<div class="job-card__skills">${skills.map(s => `<span class="job-card__skill-tag">${escapeHtml(s)}</span>`).join('')}</div>`;
    }

    let workTypeHtml = '';
    if (job.workType) {
      const wtColors = {
        remote: 'rgba(34,197,94,.12)',
        hybrid: 'rgba(251,191,36,.12)',
        onsite: 'rgba(99,102,241,.12)',
      };
      const wtLabels = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' };
      const color = wtColors[job.workType] || 'var(--surface-hover)';
      const label = wtLabels[job.workType] || job.workType;
      workTypeHtml = `<span class="job-card__wt-badge" style="background:${color}">${label}</span>`;
    }

    card.innerHTML = `
      <div class="job-card__body">
        <div class="job-card__top">
          <div class="job-card__head">
            <h3 class="job-card__title">${escapeHtml(job.title)}</h3>
            <div class="job-card__company-row">
              ${job.logo ? `<img class="job-card__company-logo" src="${escapeHtml(job.logo)}" alt="" loading="lazy" onerror="this.style.display='none'">` : ''}
              <span class="job-card__company">${escapeHtml(job.company)}</span>
            </div>
          </div>
          <div class="job-card__badges">
            <span class="job-card__source-emoji" title="${escapeHtml(sourceName)}">${sourceEmoji}</span>
            <span class="job-card__source-badge">${escapeHtml(sourceName)}</span>
          </div>
        </div>
        <div class="job-card__meta">
          <span class="job-card__location">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            ${escapeHtml(job.location)}
          </span>
          ${workTypeHtml}
          ${salaryHtml}
        </div>
        ${skillsHtml}
      </div>
      <div class="job-card__footer">
        <span class="job-card__apply">Apply Now</span>
      </div>
    `;

    return card;
  }

  function renderChunked(jobs, container, options = {}) {
    if (!container) return;
    const chunkSize = options.chunkSize || CHUNK_SIZE;
    const delay = options.delay || CHUNK_DELAY_MS;
    const startIndex = options.startIndex || 0;

    if (!options.append) {
      container.innerHTML = '';
    }

    if (!jobs || !jobs.length) return;

    let i = 0;
    function processChunk() {
      const fragment = document.createDocumentFragment();
      const end = Math.min(i + chunkSize, jobs.length);
      for (; i < end; i++) {
        const card = createJobCard(jobs[i], startIndex + i);
        fragment.appendChild(card);
      }
      container.appendChild(fragment);
      if (i < jobs.length) {
        requestAnimationFrame(processChunk);
      }
    }
    requestAnimationFrame(processChunk);
  }

  function renderAll(jobs, container, options = {}) {
    if (!container) return;
    const startIndex = options.startIndex || 0;

    if (!options.append) {
      container.innerHTML = '';
    }

    if (!jobs || !jobs.length) return;

    const fragment = document.createDocumentFragment();
    jobs.forEach((job, i) => {
      const card = createJobCard(job, startIndex + i);
      fragment.appendChild(card);
    });
    container.appendChild(fragment);
  }

  function renderSkeleton(container, count) {
    if (!container) return;
    count = count || 8;
    container.innerHTML = '';
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const card = document.createElement('div');
      card.className = 'skeleton-card';
      card.style.animationDelay = `${i * 0.04}s`;
      card.innerHTML = `
        <div class="skeleton-card__body">
          <div class="skeleton-line skeleton-line--title"></div>
          <div class="skeleton-line skeleton-line--company"></div>
          <div class="skeleton-line skeleton-line--meta"></div>
        </div>
        <div class="skeleton-card__footer">
          <div class="skeleton-line skeleton-line--btn"></div>
        </div>
      `;
      fragment.appendChild(card);
    }
    container.appendChild(fragment);
  }

  return {
    createJobCard,
    renderChunked,
    renderAll,
    renderSkeleton,
  };

})();
