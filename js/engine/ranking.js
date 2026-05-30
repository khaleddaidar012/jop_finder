const RankingEngine = (() => {
  'use strict';

  function log(msg, data) {
    console.log('[RankingEngine] ' + msg, data || '');
  }

  function normalize(str) {
    return (str || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF\s]/g, '').trim();
  }

  function daysAgo(dateStr) {
    if (!dateStr) return Infinity;
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return Infinity;
    return (Date.now() - d.getTime()) / 86400000;
  }

  function scoreJob(job, params) {
    if (!job) return 0;

    var score = 0;
    var query = (params && params.query) || '';
    var normQuery = normalize(query);
    var queryWords = normQuery.split(/\s+/).filter(Boolean);

    var title = normalize(job.title);
    var company = normalize(job.company);
    var description = normalize((job.description || job.snippet || ''));
    var location = normalize(job.location);

    if (normQuery && queryWords.length) {
      var titleMatches = 0;
      var descMatches = 0;

      for (var i = 0; i < queryWords.length; i++) {
        var w = queryWords[i];
        if (w.length < 2) continue;

        if (title.indexOf(w) !== -1) titleMatches++;
        if (description.indexOf(w) !== -1) descMatches++;
      }

      if (title === normQuery) score += 50;
      else if (title.indexOf(normQuery) !== -1) score += 35;

      score += Math.min(titleMatches * 15, 45);
      score += Math.min(descMatches * 5, 20);

      if (company.indexOf(normQuery) !== -1) score += 10;
    }

    if (job.relevanceScore) {
      score += Math.max(0, Math.min(10, job.relevanceScore)) * 5;
    }

    if (params && params.remote) {
      if (job.remote || job.workType === 'remote') {
        score += 25;
      }
    }

    var age = daysAgo(job.date);
    if (age < 1) score += 20;
    else if (age < 3) score += 15;
    else if (age < 7) score += 10;
    else if (age < 30) score += 5;

    if (params && params.location) {
      var locQuery = normalize(params.location);
      if (locQuery) {
        if (location.indexOf(locQuery) !== -1) score += 25;
      }
    }

    if (job.salary) score += 10;
    if (job.description && job.description.length > 100) score += 8;
    if (job.skills && job.skills.length > 0) score += 5;
    if (job.logo) score += 3;
    if (job.url) score += 2;

    return score;
  }

  function rank(jobs, params) {
    if (!Array.isArray(jobs) || !jobs.length) return jobs || [];

    var scored = [];
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i]) continue;
      scored.push({
        job: jobs[i],
        score: scoreJob(jobs[i], params),
      });
    }

    scored.sort(function(a, b) {
      return b.score - a.score;
    });

    var result = [];
    for (var j = 0; j < scored.length; j++) {
      result.push(scored[j].job);
    }

    log('Ranked ' + result.length + ' jobs by relevance');

    return result;
  }

  return {
    rank: rank,
    scoreJob: scoreJob,
  };

})();
