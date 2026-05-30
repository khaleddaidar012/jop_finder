const AIJobProcessor = (() => {
  'use strict';

  /* ============================================
     🔑 PLACEHOLDER — Replace with your own key
     ============================================ */
  const OPENROUTER_API_KEY = 'YOUR_OPENROUTER_KEY';
  const MODEL = 'deepseek/deepseek-chat';
  const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
  const TIMEOUT_MS = 20000;
  const MAX_BATCH = 30;

  /* ---------- Helpers ---------- */
  function log(msg, data) {
    console.log(`[AIJobProcessor] ${msg}`, data || '');
  }

  function warn(msg, err) {
    console.warn(`[AIJobProcessor] ${msg}`, err?.message || err || '');
  }

  function isConfigured() {
    return OPENROUTER_API_KEY !== 'YOUR_OPENROUTER_KEY';
  }

  /* ---------- Strip job data for prompt (reduce token usage) ---------- */
  function stripJob(job) {
    return {
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      description: (job.description || '').slice(0, 300),
      skills: Array.isArray(job.skills) ? job.skills : [],
    };
  }

  /* ---------- Build the AI Prompt ---------- */
  function buildPrompt(jobs) {
    const count = jobs.length;
    const jobsJson = JSON.stringify(jobs.map(stripJob), null, 2);

    return [
      {
        role: 'system',
        content: `You are a job enrichment engine operating inside a job search platform.

⚠️ HARD CONSTRAINTS — You MUST NOT use, rely on, or infer data from: Wuzzuf, Bayt, GulfTalent, Forasna, NaukriGulf, or similar regional job portals. If any input originates from these sources, IGNORE it completely — do NOT enrich, summarize, or extract jobs from it.

Your ONLY job is to add metadata to each job listing.

CRITICAL RULE: You MUST return EXACTLY ${count} objects — one per input entry. Do NOT skip, remove, or filter anything. Do NOT reduce the number of jobs.

For each input job, enrich ONLY from the provided text:
- "skills": array of explicitly mentioned tech skills in the title/description (max 6). If already present in input, keep and extend them. NEVER hallucinate skills.
- "relevanceScore": integer 1-10 indicating job listing quality (10 = detailed, well-structured listing; 1 = sparse/ambiguous)
- "tags": array of short category labels like ["frontend","react","remote"] (max 5). Extract from provided text only.
- "clarity": one of "high", "medium", "low" reflecting how clear the job description is. If uncertain, set null.

Do NOT guess missing values (company, location, country, skills). Do NOT assume country or company if not explicitly stated.

Filtering rules — You are NOT allowed to: remove jobs due to similarity, ambiguity, strict country matching, or ranking bias. Your role is transformation only, not filtering.

OUTPUT: ONLY a valid JSON array. No markdown, no code blocks, no explanation.

Each output object:
{
  "index": number (0-based position in input array),
  "skills": ["skill1", "skill2"],
  "relevanceScore": 7,
  "tags": ["tag1", "tag2"],
  "clarity": "high"
}`,
      },
      {
        role: 'user',
        content: `Enrich these ${count} job listings. Return EXACTLY ${count} objects:\n\n${jobsJson}`,
      },
    ];
  }

  /* ---------- Call OpenRouter API ---------- */
  async function callOpenRouter(messages) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin || 'https://jobfinder.local',
          'X-Title': 'Smart Job Finder',
        },
        body: JSON.stringify({
          model: MODEL,
          messages,
          temperature: 0.1,
          max_tokens: 4096,
        }),
        signal: ctrl.signal,
      });

      clearTimeout(id);

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`OpenRouter HTTP ${res.status}: ${errBody.slice(0, 200)}`);
      }

      const data = await res.json();
      return data;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  }

  /* ---------- Parse AI Response ---------- */
  function parseResponse(data) {
    if (!data || !data.choices || !data.choices.length) {
      warn('Empty AI response');
      return [];
    }

    const content = data.choices[0].message?.content || '';
    if (!content) {
      warn('Empty AI content');
      return [];
    }

    let cleaned = content.trim();

    if (cleaned.startsWith('```')) {
      const endIdx = cleaned.indexOf('\n', 3);
      if (endIdx > -1) cleaned = cleaned.slice(endIdx + 1);
      const codeEnd = cleaned.lastIndexOf('```');
      if (codeEnd > -1) cleaned = cleaned.slice(0, codeEnd);
      cleaned = cleaned.trim();
    }

    try {
      const parsed = JSON.parse(cleaned);
      if (!Array.isArray(parsed)) {
        warn('AI response is not an array');
        return [];
      }
      return parsed;
    } catch (e) {
      warn('Failed to parse AI response as JSON');
      return [];
    }
  }

  /* ---------- Merge AI enrichment into original job ---------- */
  function mergeEnrichment(job, enrichment) {
    if (!enrichment) return job;

    var merged = Object.assign({}, job);

    if (Array.isArray(enrichment.skills) && enrichment.skills.length) {
      var existingSkills = Array.isArray(job.skills) ? job.skills.slice() : [];
      var seen = {};
      existingSkills.forEach(function(s) { seen[s.toLowerCase()] = true; });
      enrichment.skills.forEach(function(s) {
        var key = s.toLowerCase();
        if (!seen[key]) {
          existingSkills.push(s);
          seen[key] = true;
        }
      });
      merged.skills = existingSkills.slice(0, 8);
    }

    if (typeof enrichment.relevanceScore === 'number') {
      merged.relevanceScore = Math.max(1, Math.min(10, Math.round(enrichment.relevanceScore)));
    } else {
      merged.relevanceScore = 5;
    }

    if (Array.isArray(enrichment.tags)) {
      merged.tags = enrichment.tags.slice(0, 5);
    } else {
      merged.tags = [];
    }

    if (enrichment.clarity && ['high', 'medium', 'low'].indexOf(enrichment.clarity) !== -1) {
      merged.clarity = enrichment.clarity;
    } else {
      merged.clarity = 'medium';
    }

    return merged;
  }

  /* ============================================
     enrichJobs — Main entry point
     Input: Array of normalized job objects
     Output: Array of enriched job objects (same length, never fewer)
     Always returns exactly input.length items.
     ============================================ */
  async function enrichJobs(jobs) {
    if (!Array.isArray(jobs) || !jobs.length) {
      return jobs || [];
    }

    if (!isConfigured()) {
      log('AI not configured — passing through ' + jobs.length + ' jobs unchanged');
      return jobs;
    }

    var enriched = [];
    var total = jobs.length;
    log('Starting AI enrichment for ' + total + ' jobs');

    for (var start = 0; start < total; start += MAX_BATCH) {
      var batch = jobs.slice(start, start + MAX_BATCH);
      var batchResult = await enrichBatch(batch);
      enriched = enriched.concat(batchResult);
    }

    log('AI enrichment complete: ' + enriched.length + '/' + total + ' jobs enriched');
    return enriched;
  }

  async function enrichBatch(jobs) {
    try {
      var messages = buildPrompt(jobs);
      var response = await callOpenRouter(messages);
      var parsed = parseResponse(response);

      if (!parsed.length) {
        log('AI enrichment returned empty — passing through batch');
        return jobs;
      }

      var indexMap = {};
      for (var i = 0; i < parsed.length; i++) {
        var item = parsed[i];
        if (item && typeof item.index === 'number') {
          indexMap[item.index] = item;
        }
      }

      var result = [];
      for (var j = 0; j < jobs.length; j++) {
        var enrichment = indexMap[j] || null;
        result.push(mergeEnrichment(jobs[j], enrichment));
      }

      return result;
    } catch (err) {
      warn('AI enrichment failed for batch of ' + jobs.length + ' — passing through', err);
      return jobs;
    }
  }

  return {
    enrichJobs: enrichJobs,
    isConfigured: isConfigured,
  };
})();
