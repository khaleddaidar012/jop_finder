const JobOrchestrator = (() => {
  'use strict';

  const globalDedupSet = new Set();

  function resetDedup() {
    globalDedupSet.clear();
  }

  function log(msg, data) {
    console.log(`[Orchestrator] ${msg}`, data || '');
  }

  function warn(msg, err) {
    console.warn(`[Orchestrator] ${msg}`, err?.message || err || '');
  }

  function getGlobalDedupKey(job) {
    const t = (job.title || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40);
    const c = (job.company || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40);
    const u = (job.url || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60);
    return `${t}|${c}|${u}`;
  }

  function filterGlobalDedup(jobs) {
    if (!Array.isArray(jobs)) return [];
    const result = [];
    for (const job of jobs) {
      if (!job) continue;
      const key = getGlobalDedupKey(job);
      if (!globalDedupSet.has(key)) {
        globalDedupSet.add(key);
        result.push(job);
      }
    }
    return result;
  }

  /* ============================================
     NEW: Hybrid External Search (Google CSE + AI)
     Runs parallel to existing APIs.
     Non-blocking — failures are caught silently.
     ============================================ */
  async function runExternalSearch(params, callbacks) {
    return;

    const { onBatch, onError } = callbacks;

    try {
      if (typeof ExternalGoogleCSE === 'undefined') return;
      if (!ExternalGoogleCSE.isConfigured()) return;

      const query = params.query || '';
      if (!query.trim()) return;

      log('external', 'Starting Google CSE + AI pipeline...');

      const rawResults = await ExternalGoogleCSE.fetchGoogleCSEJobs(query, { num: 10 });
      if (!rawResults || !rawResults.length) {
        log('external', 'No CSE results');
        return;
      }

      let aiJobs;
      if (typeof AIJobProcessor !== 'undefined') {
        aiJobs = await AIJobProcessor.processWithAI(rawResults);
      } else {
        aiJobs = rawResults;
      }

      if (!aiJobs || !aiJobs.length) {
        log('external', 'No jobs after processing');
        return;
      }

      let processed = aiJobs;

      processed = filterGlobalDedup(processed);

      if (params.country && typeof CountryFilterEngine !== 'undefined') {
        const before = processed.length;
        processed = CountryFilterEngine.strictFilter(processed, params.country);
        const rejected = before - processed.length;
        if (rejected > 0) log(`external: ${rejected} rejected by country filter`);
      }

      if (processed.length && typeof onBatch === 'function') {
        log(`external: ${processed.length} AI-processed job(s)`);
        onBatch('google_cse', processed);
      }
    } catch (err) {
      warn('external', 'Search failed', err);
      if (typeof onError === 'function') {
        onError('google_cse', err);
      }
    }
  }

  const _pipelineStats = {};

  function _resetStats() {
    Object.keys(_pipelineStats).forEach(k => delete _pipelineStats[k]);
  }

  function _recordStage(source, stage, count) {
    if (!_pipelineStats[source]) _pipelineStats[source] = {};
    _pipelineStats[source][stage] = count;
  }

  function _enrichWithAI(jobs, callbacks) {
    if (!jobs || !jobs.length) return;
    if (typeof AIJobProcessor === 'undefined' || typeof AIJobProcessor.enrichJobs !== 'function') return;
    if (!AIJobProcessor.isConfigured()) return;

    AIJobProcessor.enrichJobs(jobs).then(function(enriched) {
      if (!enriched || !enriched.length) return;
      var changed = false;
      for (var i = 0; i < enriched.length; i++) {
        if (enriched[i] !== jobs[i]) { changed = true; break; }
      }
      if (!changed) return;
      log('AI enrichment applied to ' + enriched.length + ' jobs');
      if (typeof callbacks.onEnrichment === 'function') {
        callbacks.onEnrichment(enriched);
      }
    }).catch(function(err) {
      warn('AI enrichment background error', err);
    });
  }

  async function search(params = {}, callbacks = {}) {
    const { onBatch, onProgress, onComplete, onError } = callbacks;
    const started = Date.now();

    resetDedup();
    _resetStats();
    log('Starting search pipeline', params);

    if (typeof onProgress === 'function') {
      onProgress({ stage: 'fetch', message: 'Fetching jobs from all sources...' });
    }

    const extPromise = runExternalSearch(params, callbacks)
      .catch(err => warn('external', 'Silent error', err));

    var _allPipelineJobs = [];

    const apiResult = await APIManager.fetchAllProgressive(params, {
      onBatch(source, rawJobs) {
        if (!rawJobs || !rawJobs.length) return;
        const rawCount = rawJobs.length;
        log(`Batch received from ${source}: ${rawCount} raw jobs`);
        _recordStage(source, 'raw', rawCount);

        let processed = NormalizeEngine.normalizeBatch(rawJobs);
        log(`${source}: ${processed.length} after normalization`);
        _recordStage(source, 'normalized', processed.length);

        processed = DeduplicateEngine.deduplicate(processed);
        log(`${source}: ${processed.length} after per-batch dedup`);
        _recordStage(source, 'deduped', processed.length);

        if (params.country) {
          const before = processed.length;
          processed = CountryFilterEngine.strictFilter(processed, params.country);
          const rejected = before - processed.length;
          if (rejected > 0) log(`${source}: ${rejected} rejected by country filter`);
          _recordStage(source, 'countryFiltered', processed.length);
        }

        processed = filterGlobalDedup(processed);
        log(`${source}: ${processed.length} after global dedup`);
        _recordStage(source, 'globalDeduped', processed.length);

        if (typeof RankingEngine !== 'undefined' && processed.length) {
          processed = RankingEngine.rank(processed, params);
        }

        if (processed.length && typeof onBatch === 'function') {
          onBatch(source, processed);
          _allPipelineJobs.push.apply(_allPipelineJobs, processed);
        }
      },
      onError(source, err) {
        warn(`${source} error`, err);
        if (typeof onError === 'function') onError(source, err);
      },
      onComplete(meta) {
        log(`All sources completed in ${Date.now() - started}ms`, meta);
        if (Object.keys(_pipelineStats).length) {
          console.log('[Pipeline:Summary] Per-source stages:', JSON.stringify(_pipelineStats, null, 2));
        }

        var merged;
        if (typeof MergeEngine !== 'undefined' && _allPipelineJobs.length) {
          var sourceGroups = {};
          for (var mi = 0; mi < _allPipelineJobs.length; mi++) {
            var src = _allPipelineJobs[mi].source || 'unknown';
            if (!sourceGroups[src]) sourceGroups[src] = [];
            sourceGroups[src].push(_allPipelineJobs[mi]);
          }
          merged = MergeEngine.merge(sourceGroups);
          if (merged.length !== _allPipelineJobs.length) {
            log('MergeEngine normalized ' + _allPipelineJobs.length + ' → ' + merged.length + ' jobs');
          }
        } else {
          merged = _allPipelineJobs;
        }

        if (typeof onProgress === 'function') {
          onProgress({ stage: 'complete', message: 'All sources processed', meta });
        }
        if (typeof onComplete === 'function') onComplete(meta);

        _enrichWithAI(merged, callbacks);
      },
    });

    await extPromise;

    return apiResult;
  }

  async function searchBatch(params = {}) {
    const started = Date.now();
    resetDedup();
    log('Starting batch search', params);

    const externalJobs = [];

    const extPromise = runExternalSearch(params, {
      onBatch(source, jobs) {
        externalJobs.push(...jobs);
      },
      onError(source, err) {
        warn(`external batch error`, err);
      },
    }).catch(err => warn('external batch silent error', err));

    const result = await APIManager.fetchAll(params);

    await extPromise;

    const allRaw = (result.jobs || []).concat(externalJobs);

    let processed = NormalizeEngine.normalizeBatch(allRaw);
    log(`Normalized: ${processed.length} jobs`);

    processed = DeduplicateEngine.deduplicateWithScore(processed);
    log(`After dedup: ${processed.length} jobs`);

    if (params.country) {
      const before = processed.length;
      processed = CountryFilterEngine.strictFilter(processed, params.country);
      log(`After country filter: ${processed.length} jobs (rejected ${before - processed.length})`);
    }

    const elapsed = Date.now() - started;
    log(`Batch search completed in ${elapsed}ms`);

    return {
      jobs: processed,
      meta: {
        ...result.meta,
        totalRaw: allRaw.length,
        totalUnique: processed.length,
        processingTimeMs: elapsed,
      },
    };
  }

  async function renderSearch(params = {}, container, options = {}) {
    const { onProgress } = options;

    if (typeof onProgress === 'function') {
      onProgress({ stage: 'start', message: 'Starting search...' });
    }

    RenderEngine.renderSkeleton(container, 8);

    const allJobs = [];
    const result = await search(params, {
      onBatch(source, jobs) {
        allJobs.push(...jobs);
        if (typeof onProgress === 'function') {
          onProgress({ stage: 'batch', source, count: jobs.length, total: allJobs.length });
        }
      },
      onComplete() {
        if (typeof onProgress === 'function') {
          onProgress({ stage: 'render', message: `Rendering ${allJobs.length} jobs` });
        }
        RenderEngine.renderAll(allJobs, container);
      },
      onError(source, err) {
        warn(`${source} error during renderSearch`, err);
      },
    });

    return { jobs: allJobs, meta: result };
  }

  return {
    search,
    searchBatch,
    renderSearch,
    resetDedup,
  };

})();
