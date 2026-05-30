const APIManager = (() => {
  'use strict';

  function log(source, msg) {
    console.log(`[APIManager:${source}]`, msg);
  }

  function warn(source, msg, err) {
    console.warn(`[APIManager:${source}] ${msg}`, err?.message || err || '');
  }

  async function fetchAllProgressive(params = {}, callbacks = {}) {
    if (typeof JobAPI === 'undefined' || typeof JobAPI.fetchAllJobsProgressive !== 'function') {
      warn('master', 'JobAPI.fetchAllJobsProgressive not available');
      if (typeof callbacks.onComplete === 'function') {
        callbacks.onComplete({ sources: {}, total: 0 });
      }
      return { meta: {}, total: 0 };
    }

    const { onBatch, onError, onComplete } = callbacks;

    log('master', 'Delegating to JobAPI.fetchAllJobsProgressive');

    return JobAPI.fetchAllJobsProgressive(params, {
      onBatch(source, jobs) {
        log(source, `Received ${jobs.length} jobs from API layer`);
        if (typeof onBatch === 'function') {
          onBatch(source, jobs);
        }
      },
      onError(source, err) {
        warn(source, `API error: ${err.message}`);
        if (typeof onError === 'function') {
          onError(source, err);
        }
      },
      onComplete(meta) {
        log('master', 'All APIs settled', meta);
        if (typeof onComplete === 'function') {
          onComplete(meta);
        }
      },
    });
  }

  async function fetchAll(params = {}) {
    const allJobs = [];
    const meta = await fetchAllProgressive(params, {
      onBatch(source, jobs) {
        allJobs.push(...jobs);
      },
    });
    return { jobs: allJobs, meta: meta.meta || {} };
  }

  return {
    fetchAll,
    fetchAllProgressive,
  };

})();
