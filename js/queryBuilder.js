/* ============================================
   Smart Job Finder — Query Builder
   Normalize input, extract intent (role, country, keywords)
   Output structured query object for pipeline
   ============================================ */

const QueryBuilder = (() => {
  'use strict';

  /* ========================================
     Knowledge Base
     ======================================== */

  const ROLES = new Map([
    ['frontend',  ['frontend','front-end','front end','ui developer','web developer','react developer','vue developer','angular developer','javascript developer','واجهة أمامية','فرونت إند','فرونت اند']],
    ['backend',   ['backend','back-end','back end','server','api developer','node developer','python developer','java developer','go developer','php developer','واجهة خلفية','باك إند','باك اند']],
    ['fullstack', ['fullstack','full-stack','full stack','full stack developer','mean stack','mern stack','full stack','فول ستاك']],
    ['mobile',    ['mobile','ios','android','react native','flutter developer','swift developer','kotlin developer','تطبيقات','موبايل']],
    ['devops',    ['devops','sre','infrastructure','ci/cd','cloud engineer','site reliability']],
    ['data',      ['data scientist','data engineer','data analyst','machine learning','ml engineer','ai engineer','analytics','بيانات','ذكاء اصطناعي']],
    ['design',    ['ui designer','ux designer','product designer','graphic designer','figma','مصمم','تصميم']],
    ['product',   ['product manager','product owner','technical product manager']],
    ['qa',        ['qa','qa engineer','quality assurance','test engineer','automation engineer','اختبار']],
    ['security',  ['security engineer','cybersecurity','cyber security','infosec','soc analyst','أمن','أمن سيبراني']],
    ['embedded',  ['embedded','firmware','iot','hardware']],
    ['devrel',    ['developer relations','devrel','developer advocate','community manager']],
  ]);

  const SKILL_ALIASES = new Map([
    ['javascript',  ['js','ecmascript','es6','es2015']],
    ['typescript',  ['ts','typescript']],
    ['react',       ['reactjs','react.js','react js']],
    ['vue',         ['vuejs','vue.js','vue js','vue2','vue3']],
    ['angular',     ['angularjs','angular 2','angular 4','angular 5','angular 6','angular 7','angular 8','angular 9','angular 10','angular 11','angular 12','angular 13','angular 14','angular 15']],
    ['node.js',     ['node','nodejs','node js','express','express.js']],
    ['python',      ['py','python3','django','flask','fastapi']],
    ['java',        ['java8','java11','java17','spring','spring boot','jvm']],
    ['c#',          ['csharp','c sharp','dotnet','.net','asp.net']],
    ['go',          ['golang','go lang']],
    ['rust',        ['rust lang']],
    ['sql',         ['mysql','postgresql','postgres','sql server','database','nosql','mongodb']],
    ['aws',         ['amazon web services','ec2','s3','lambda','cloudformation']],
    ['azure',       ['microsoft azure','azure devops']],
    ['docker',      ['docker','container','kubernetes','k8s']],
    ['git',         ['github','gitlab','bitbucket','version control']],
    ['react native',['reactnative','react-native']],
    ['flutter',     ['flutter','dart']],
    ['tailwind',    ['tailwind css','tailwindcss']],
    ['graphql',     ['gql','apollo']],
    ['redis',       ['redis cache']],
  ]);

  const SENIORITY_WORDS = {
    junior: ['junior','jr','entry','entry-level','graduate','trainee','intern','new grad','مبتدئ','متدرب'],
    mid: ['mid','mid-level','intermediate','middle','3+ years','5+ years','متوسط'],
    senior: ['senior','sr','staff','lead','principal','architect','head of','vp of','director','7+ years','10+ years','كبير','أول','مدير'],
  };

  const LOCATION_TRIGGERS = ['in','at','near','في','بـ','ب','بال'];

  function normalizeStr(str) {
    return (str || '').toLowerCase().trim().replace(/\s+/g, ' ');
  }

  function getAliases() {
    if (typeof COUNTRY_ALIASES !== 'undefined') return COUNTRY_ALIASES;
    return null;
  }

  /* ========================================
     Analyze input — extract role, skills, seniority, country
     ======================================== */

  function analyze(input) {
    var text = (input || '').trim();
    if (!text) return null;

    var lower = normalizeStr(text);
    var words = lower.split(/\s+/).filter(Boolean);

    var intent = {
      raw: text,
      normalized: lower,
      roles: [],
      skills: [],
      seniority: null,
      country: null,
      city: null,
      keywords: [],
    };

    ROLES.forEach(function(keywords, role) {
      for (var i = 0; i < keywords.length; i++) {
        if (lower.indexOf(keywords[i]) !== -1) {
          intent.roles.push(role);
          break;
        }
      }
    });

    SKILL_ALIASES.forEach(function(aliases, skill) {
      var allTerms = [skill].concat(aliases);
      for (var i = 0; i < allTerms.length; i++) {
        var term = allTerms[i].toLowerCase();
        if (term === lower || words.some(function(w) { return w === term; })) {
          if (intent.skills.indexOf(skill) === -1) intent.skills.push(skill);
          break;
        }
        if (lower.indexOf(term) !== -1 && term.length >= 3) {
          if (intent.skills.indexOf(skill) === -1) intent.skills.push(skill);
          break;
        }
      }
    });

    for (var level in SENIORITY_WORDS) {
      var keywords = SENIORITY_WORDS[level];
      for (var i = 0; i < keywords.length; i++) {
        if (lower.indexOf(keywords[i]) !== -1) {
          intent.seniority = level;
          break;
        }
      }
      if (intent.seniority) break;
    }

    var countryResult = extractCountry(lower, words);
    if (countryResult) {
      intent.country = countryResult.country;
      intent.city = countryResult.city;
    }

    intent.keywords = words.filter(function(w) {
      return w.length > 1 && !LOCATION_TRIGGERS.some(function(t) { return w === t; });
    });

    return intent;
  }

  /* ========================================
     Country extraction from query text
     e.g. "developer in Egypt" → { country: "egypt", city: null }
     ======================================== */

  function extractCountry(lower, words) {
    var aliases = getAliases();
    if (!aliases) return null;

    var result = { country: null, city: null };

    for (var i = 0; i < words.length; i++) {
      var w = words[i];

      if (LOCATION_TRIGGERS.indexOf(w) !== -1 && i + 1 < words.length) {
        var nextWord = words[i + 1];
        var match = matchCountryOrCity(nextWord, aliases);
        if (match) return match;
      }

      var match = matchCountryOrCity(w, aliases);
      if (match) return match;
    }

    for (var countryKey in aliases) {
      if (countryKey === 'remote') continue;
      var aliasList = aliases[countryKey];
      for (var j = 0; j < aliasList.length; j++) {
        var alias = aliasList[j].toLowerCase().trim();
        if (alias.length >= 4 && lower.indexOf(alias) !== -1) {
          return { country: countryKey, city: null };
        }
      }
    }

    return null;
  }

  function matchCountryOrCity(word, aliases) {
    if (!word || word.length < 2) return null;
    var wl = word.toLowerCase();
    for (var countryKey in aliases) {
      if (countryKey === 'remote') continue;
      var aliasList = aliases[countryKey];
      for (var j = 0; j < aliasList.length; j++) {
        var alias = aliasList[j].toLowerCase().trim();
        if (wl === alias) {
          return { country: countryKey, city: null };
        }
      }
    }

    if (typeof CITY_MAP !== 'undefined') {
      var countries = CITY_MAP.getCountriesForCity(wl);
      if (countries && countries.length) {
        return { country: countries[0], city: wl };
      }
    }

    return null;
  }

  /* ========================================
     cleanQuery — strip location words, return pure search terms
     ======================================== */

  function cleanQuery(intent) {
    if (!intent) return '';
    return intent.keywords.join(' ');
  }

  /* ========================================
     Expand query with filters, location, alternatives
     ======================================== */

  function expand(query, location, filters) {
    var q = (query || '').trim();
    var loc = (location || '').trim();
    var analysis = analyze(q);

    var expandedQuery = cleanQuery(analysis) || q;
    var alternativeQueries = [];

    if (analysis && analysis.roles.length > 0 && analysis.skills.length === 0) {
      var primaryRole = analysis.roles[0];
      var roleTechMap = {
        frontend: 'React OR Vue OR Angular OR JavaScript',
        backend: 'Node.js OR Python OR Java OR Go',
        fullstack: 'React Node.js Python',
        mobile: 'React Native Flutter Swift Kotlin',
        devops: 'Docker Kubernetes AWS CI/CD',
        data: 'Python SQL Machine Learning',
        design: 'Figma UI UX',
        product: 'Product Management Agile',
        qa: 'Automation Selenium Testing',
        security: 'Cybersecurity Cloud Security',
      };
      if (roleTechMap[primaryRole]) {
        alternativeQueries.push(expandedQuery + ' ' + roleTechMap[primaryRole]);
      }
    }

    var workType = filters && filters.workType;
    if (workType === 'remote' && expandedQuery.indexOf('remote') === -1) {
      expandedQuery = (expandedQuery + ' remote').trim();
    } else if (workType === 'onsite' && expandedQuery.indexOf('onsite') === -1 && expandedQuery.indexOf('on-site') === -1) {
      expandedQuery = (expandedQuery + ' onsite').trim();
    }

    if (loc) {
      alternativeQueries.push(expandedQuery + ' ' + loc);
    }

    var googleQueries = [];
    var externalSites = [
      'site:linkedin.com/jobs',
      'site:indeed.com',
      'site:wuzzuf.net',
      'site:bayt.com',
      'site:gulftalent.com',
      'site:facebook.com/jobs',
    ];

    for (var i = 0; i < externalSites.length; i++) {
      var gq = externalSites[i] + ' ' + expandedQuery;
      if (loc) gq += ' ' + loc;
      googleQueries.push(gq);
    }

    return {
      analysis: analysis,
      primary: expandedQuery,
      alternatives: alternativeQueries,
      googleQueries: googleQueries,
      location: loc,
      intent: analysis ? {
        role: analysis.roles.length ? analysis.roles[0] : null,
        country: analysis.country || (loc || null),
        city: analysis.city,
        seniority: analysis.seniority,
        skills: analysis.skills,
        keywords: analysis.keywords,
      } : null,
    };
  }

  return {
    analyze: analyze,
    expand: expand,
    cleanQuery: cleanQuery,
  };

})();
