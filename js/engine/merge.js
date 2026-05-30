const MergeEngine = (() => {
  'use strict';

  var REQUIRED_FIELDS = ['title', 'company', 'location', 'url', 'source'];

  function log(msg, data) {
    console.log('[MergeEngine] ' + msg, data || '');
  }

  function ensureSchema(job, sourceLabel) {
    if (!job || typeof job !== 'object') return null;

    for (var i = 0; i < REQUIRED_FIELDS.length; i++) {
      var field = REQUIRED_FIELDS[i];
      if (field === 'url') continue;
      if (job[field] === undefined || job[field] === null) {
        job[field] = field === 'title' ? 'Untitled Position' :
                     field === 'company' ? 'Unknown Company' :
                     field === 'location' ? 'Remote / Global' :
                     field === 'source' ? (sourceLabel || 'unknown') : '';
      }
    }

    if (!job.url) job.url = '';

    if (!job.id) {
      job.id = (job.source || 'merge') + '-' +
               Date.now().toString(36) + '-' +
               Math.random().toString(36).slice(2, 8);
    }

    if (!job.source) job.source = sourceLabel || 'merged';
    if (!job.date) job.date = new Date().toISOString();
    if (!Array.isArray(job.skills)) job.skills = [];
    if (job.remote === undefined) job.remote = false;

    return job;
  }

  function merge(sourceMap) {
    if (!sourceMap || typeof sourceMap !== 'object') {
      log('No sources to merge');
      return [];
    }

    var allJobs = [];
    var perSource = {};

    var sourceKeys = Object.keys(sourceMap);
    for (var s = 0; s < sourceKeys.length; s++) {
      var label = sourceKeys[s];
      var arr = sourceMap[label];

      if (!Array.isArray(arr) || !arr.length) {
        perSource[label] = 0;
        continue;
      }

      var validCount = 0;
      for (var j = 0; j < arr.length; j++) {
        var job = ensureSchema(arr[j], label);
        if (job) {
          allJobs.push(job);
          validCount++;
        }
      }
      perSource[label] = validCount;
    }

    log('Merged ' + allJobs.length + ' jobs from ' + sourceKeys.length + ' sources');
    if (sourceKeys.length > 1) {
      var parts = [];
      for (var p in perSource) {
        if (perSource[p] > 0) parts.push(p + '=' + perSource[p]);
      }
      log('Per source: ' + parts.join(', '));
    }

    return allJobs;
  }

  return {
    merge: merge,
    ensureSchema: ensureSchema,
  };

})();
