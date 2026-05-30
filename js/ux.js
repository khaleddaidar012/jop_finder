const JobUX = (() => {
  'use strict';

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function showSkeleton(container, count) {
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

  function showError(container, message, onRetry) {
    if (!container) return;
    container.innerHTML = '';
    const msg = message || 'Something went wrong while fetching jobs.';
    const el = document.createElement('div');
    el.className = 'jobs__error';
    el.innerHTML = `
      <div class="jobs__error-icon">
        <svg width="48" height="48" viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="28" stroke="currentColor" stroke-width="3" opacity=".3"/>
          <line x1="32" y1="32" x2="48" y2="48" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".5"/>
          <line x1="48" y1="32" x2="32" y2="48" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".5"/>
        </svg>
      </div>
      <p class="jobs__error-text">${escapeHtml(msg)}</p>
      ${onRetry ? '<button class="jobs__error-retry">Try Again</button>' : ''}
    `;
    if (onRetry && typeof onRetry === 'function') {
      el.querySelector('.jobs__error-retry').addEventListener('click', onRetry);
    }
    container.appendChild(el);
  }

  function showEmptyState(container, title, hint) {
    if (!container) return;
    container.innerHTML = '';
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
      <p class="jobs__empty-text">${escapeHtml(title || 'No jobs found')}</p>
      ${hint ? `<p class="jobs__empty-hint">${escapeHtml(hint)}</p>` : ''}
    `;
    container.appendChild(el);
  }

  return { showSkeleton, showError, showEmptyState };
})();
