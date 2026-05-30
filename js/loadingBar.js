const LoadingBarController = (() => {
  'use strict';

  let el = null;
  let fill = null;
  let label = null;
  let rafId = null;
  let currentProgress = 0;
  let targetProgress = 0;
  let autoTarget = 90;
  let hidden = true;

  const AUTO_SPEED = 0.15;
  const HIDE_DELAY = 600;

  function clamp(v) { return Math.min(100, Math.max(0, v)); }

  function createDOM() {
    if (el) return;
    el = document.createElement('div');
    el.className = 'loading-bar';
    el.innerHTML =
      '<div class="loading-bar__track">' +
        '<div class="loading-bar__fill" id="loadingBarFill"></div>' +
      '</div>' +
      '<div class="loading-bar__label" id="loadingBarLabel"></div>';
    document.body.prepend(el);
    fill = el.querySelector('.loading-bar__fill');
    label = el.querySelector('.loading-bar__label');
  }

  function animate(timestamp) {
    if (hidden) return;
    if (Math.abs(currentProgress - targetProgress) < 0.3) {
      currentProgress = targetProgress;
      if (targetProgress < autoTarget && targetProgress < 100) {
        targetProgress = Math.min(autoTarget, targetProgress + 0.5 + Math.random() * 0.3);
      }
    } else {
      currentProgress += (targetProgress - currentProgress) * AUTO_SPEED;
    }
    fill.style.width = currentProgress + '%';
    rafId = requestAnimationFrame(animate);
  }

  function start(message) {
    createDOM();
    hidden = false;
    currentProgress = 0;
    targetProgress = 1;
    autoTarget = 90;
    fill.style.width = '0%';
    label.textContent = message || 'Loading...';
    el.classList.add('loading-bar--visible');
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(animate);
  }

  function update(progress, message) {
    if (hidden) return;
    targetProgress = clamp(progress);
    if (message) label.textContent = message;
  }

  function finish() {
    if (hidden) return;
    targetProgress = 100;
    autoTarget = 100;
    label.textContent = 'Done';

    var checkDone = function () {
      if (currentProgress >= 99.5) {
        fill.style.width = '100%';
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        setTimeout(function () {
          el.classList.remove('loading-bar--visible');
          hidden = true;
        }, HIDE_DELAY);
      } else {
        requestAnimationFrame(checkDone);
      }
    };
    checkDone();
  }

  return { start, update, finish };
})();
