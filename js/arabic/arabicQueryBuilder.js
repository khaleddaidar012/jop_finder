const ArabicQueryBuilder = (() => {
  'use strict';

  const TARGET_SITES = [
    'wuzzuf.net',
    'bayt.com',
    'gulftalent.com',
    'forasna.com',
    'naukrigulf.com',
  ];

  const OPTIONAL_SITES = [
    'linkedin.com/jobs',
    'indeed.com',
  ];

  const ARABIC_PATTERN = /[\u0600-\u06FF]/;

  const ROLE_TRANSLATIONS = {
    frontend: ['frontend', 'front-end', 'ui developer', 'واجهة أمامية'],
    backend: ['backend', 'back-end', 'api developer', 'واجهة خلفية'],
    fullstack: ['fullstack', 'full-stack', 'مطور كامل'],
    mobile: ['mobile', 'ios', 'android', 'تطبيقات'],
    devops: ['devops', 'sre', 'infrastructure'],
    data: ['data', 'data scientist', 'data engineer', 'بيانات'],
    design: ['designer', 'ui', 'ux', 'مصمم'],
    product: ['product manager', 'منتج'],
    qa: ['qa', 'quality assurance', 'اختبار'],
    security: ['security', 'أمن'],
  };

  function hasArabic(text) {
    return ARABIC_PATTERN.test(text);
  }

  function buildSiteQuery(sites) {
    if (!sites || !sites.length) return '';
    return sites.map(s => `site:${s}`).join(' OR ');
  }

  function buildQuery(userQuery, location, options = {}) {
    const q = (userQuery || '').trim();
    const loc = (location || '').trim();
    const useOptional = options.includeOptional || false;

    let sites = [...TARGET_SITES];
    if (useOptional) sites = sites.concat(OPTIONAL_SITES);

    const siteClause = buildSiteQuery(sites);

    let searchTerms = q;

    const isArabic = hasArabic(q);

    if (!isArabic && loc) {
      searchTerms = `${q} ${loc}`;
    }

    const fullQuery = `${siteClause} ${searchTerms}`.trim();

    const variants = [];

    if (isArabic) {
      variants.push(fullQuery);
      if (q && loc) {
        variants.push(`${siteClause} ${q} ${loc}`);
      }
    } else {
      variants.push(fullQuery);
      if (q && loc) {
        const countryAliases = {
          egypt: ['egypt', 'Egypt', 'مصر', 'Cairo'],
          saudi_arabia: ['Saudi Arabia', 'Saudi', 'KSA', 'Riyadh', 'السعودية'],
          uae: ['UAE', 'Dubai', 'Abu Dhabi', 'دبي', 'الإمارات'],
          qatar: ['Qatar', 'Doha'],
          kuwait: ['Kuwait', 'Kuwait City'],
          oman: ['Oman', 'Muscat'],
          bahrain: ['Bahrain', 'Manama'],
          jordan: ['Jordan', 'Amman'],
          morocco: ['Morocco', 'Casablanca', 'Rabat'],
        };
        for (const [, aliases] of Object.entries(countryAliases)) {
          for (const alias of aliases) {
            if (loc.toLowerCase().includes(alias.toLowerCase())) {
              variants.push(`${siteClause} ${q} ${alias}`);
              break;
            }
          }
        }
      }
    }

    return {
      primary: fullQuery,
      variants,
      isArabic,
      sites,
    };
  }

  return {
    buildQuery,
    hasArabic,
    TARGET_SITES,
    OPTIONAL_SITES,
  };

})();
