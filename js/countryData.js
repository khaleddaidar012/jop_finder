/* ============================================
   Smart Job Finder — Country Aliases & Locale Data
   ============================================ */

const COUNTRY_ALIASES = (() => {
  'use strict';

  const ALIASES = {

    /* ---- Remote ---- */
    remote: [
      'remote', 'anywhere', 'worldwide', 'global', 'virtual',
      'work from home', 'wfh', 'home office', 'telecommute',
      'fully remote', '100% remote', 'distributed',
      'عن بعد', 'عن بُعد', 'عالمي', 'أي مكان', 'عن بعد حول العالم',
    ],

    /* ---- Egypt ---- */
    egypt: [
      'egypt', 'eg',
      'مصر', 'مصرى', 'مصري', 'جمهورية مصر العربية',
      'misr', 'masr',
      'cairo', 'القاهرة', 'القاهره',
      'alexandria', 'الإسكندرية', 'اسكندرية', 'الاسكندرية',
      'giza', 'الجيزة',
      'sharm el sheikh', 'شرم الشيخ',
      'hurghada', 'الغردقة',
      'luxor', 'الأقصر',
      'mansoura', 'المنصورة',
      'tanta', 'طنطا',
      'aswan', 'أسوان',
    ],

    /* ---- Saudi Arabia ---- */
    saudi_arabia: [
      'saudi arabia', 'saudi', 'ksa',
      'المملكة العربية السعودية', 'السعودية', 'سعودي', 'المملكه العربيه السعوديه',
      'riyadh', 'الرياض',
      'jeddah', 'جدة', 'جده',
      'dammam', 'الدمام',
      'khobar', 'الخبر', 'al khobar',
      'mecca', 'makkah', 'مكة', 'مكة المكرمة',
      'medina', 'madinah', 'المدينة', 'المدينة المنورة',
      'tabuk', 'تبوك',
      'abha', 'أبها',
      'yanbu', 'ينبع',
      'jubail', 'الجبيل',
      'taif', 'الطائف',
      'hail', 'حائل',
      'najran', 'نجران',
      'khamis mushait', 'خميس مشيط',
      'al ahsa', 'الأحساء', 'الاحساء',
      'buraidah', 'بريدة',
      'qatif', 'القطيف',
      'dhahran', 'الظهران',
    ],

    /* ---- UAE ---- */
    uae: [
      'uae', 'united arab emirates', 'emirates',
      'الامارات', 'الإمارات', 'الإمارات العربية المتحدة', 'الامارات العربية المتحدة', 'امارات',
      'dubai', 'دبي',
      'abu dhabi', 'أبو ظبي', 'ابو ظبي',
      'sharjah', 'الشارقة',
      'al ain', 'العين',
      'ajman', 'عجمان',
      'ras al khaimah', 'رأس الخيمة', 'راس الخيمة',
      'fujairah', 'الفجيرة',
      'umm al quwain', 'أم القيوين',
    ],

    /* ---- Qatar ---- */
    qatar: [
      'qatar', 'قطر',
      'doha', 'الدوحة',
      'al wakrah', 'الوكرة',
      'al khor', 'الخور',
      'lusail', 'لوسيل',
      'mesaieed', 'مسيعيد',
    ],

    /* ---- Kuwait ---- */
    kuwait: [
      'kuwait', 'الكويت', 'دولة الكويت',
      'kuwait city', 'مدينة الكويت',
      'salmiya', 'السالمية',
      'fahaheel', 'الفحيحيل',
      'ahmadi', 'الأحمدي',
      'shuwaikh', 'الشويخ',
      'jabriya', 'الجابرية',
    ],

    /* ---- Oman ---- */
    oman: [
      'oman', 'عمان', 'سلطنة عمان',
      'muscat', 'مسقط',
      'salalah', 'صلالة',
      'sohar', 'صحار',
      'nizwa', 'نزوى',
      'ibri', 'عبري',
      'sur', 'صور',
      'barka', 'بركاء',
    ],

    /* ---- Bahrain ---- */
    bahrain: [
      'bahrain', 'البحرين', 'مملكة البحرين',
      'manama', 'المنامة',
      'muharraq', 'المحرق',
      'rifa', 'الرفاع',
      'hamad town', 'مدينة حمد',
      'isa town', 'مدينة عيسى',
    ],

    /* ---- Jordan ---- */
    jordan: [
      'jordan', 'jo', 'الأردن', 'المملكة الأردنية الهاشمية',
      'amman', 'عمان', 'عمان الاردن',
      'zarqa', 'الزرقاء',
      'irbid', 'إربد',
      'aqaba', 'العقبة',
      'salt', 'السلط',
      'mafraq', 'المفرق',
    ],

    /* ---- Lebanon ---- */
    lebanon: [
      'lebanon', 'lb', 'لبنان', 'الجمهورية اللبنانية',
      'beirut', 'بيروت',
      'tripoli', 'طرابلس',
      'sidon', 'صيدا',
      'tyre', 'صور',
      'zahlé', 'زحلة',
      'baabda', 'بعبدا',
      'jounieh', 'جونيه',
    ],

    /* ---- Iraq ---- */
    iraq: [
      'iraq', 'iq', 'العراق', 'جمهورية العراق',
      'baghdad', 'بغداد',
      'basra', 'البصرة',
      'erbil', 'arbil', 'أربيل',
      'sulaymaniyah', 'السليمانية',
      'mosul', 'الموصل',
      'kirkuk', 'كركوك',
      'najaf', 'النجف',
      'karbala', 'كربلاء',
    ],

    /* ---- Turkey ---- */
    turkey: [
      'turkey', 'turkiye', 'tr',
      'تركيا', 'الجمهورية التركية',
      'istanbul', 'اسطنبول', 'إسطنبول',
      'ankara', 'أنقرة',
      'izmir', 'إزمير',
      'antalya', 'أنطاليا',
      'bursa', 'بورصة',
    ],

    /* ---- Morocco ---- */
    morocco: [
      'morocco', 'ma',
      'المغرب', 'المملكة المغربية',
      'casablanca', 'الدار البيضاء',
      'rabat', 'الرباط',
      'marrakech', 'مراكش',
      'fes', 'فاس',
      'tangier', 'طنجة',
      'agadir', 'أكادير',
      'kenitra', 'القنيطرة',
      'meknes', 'مكناس',
      'oujda', 'وجدة',
    ],

    /* ---- Tunisia ---- */
    tunisia: [
      'tunisia', 'tn',
      'تونس', 'الجمهورية التونسية',
      'tunis', 'تونس العاصمة',
      'sfax', 'صفاقس',
      'sousse', 'سوسة',
      'nabeul', 'نابل',
      'bizerte', 'بنزرت',
      'gabès', 'قابس',
    ],

    /* ---- Algeria ---- */
    algeria: [
      'algeria', 'dz',
      'الجزائر', 'الجمهورية الجزائرية',
      'algiers', 'الجزائر العاصمة',
      'oran', 'وهران',
      'constantine', 'قسنطينة',
      'annaba', 'عنابة',
      'blida', 'البليدة',
      'setif', 'سطيف',
      'tlemcen', 'تلمسان',
    ],

    /* ---- Sudan ---- */
    sudan: [
      'sudan', 'sd',
      'السودان', 'جمهورية السودان',
      'khartoum', 'الخرطوم',
      'omdurman', 'أم درمان',
      'port sudan', 'بورتسودان',
      'kassala', 'كسلا',
    ],

    /* ---- Libya ---- */
    libya: [
      'libya', 'ly',
      'ليبيا', 'دولة ليبيا',
      'tripoli', 'طرابلس',
      'benghazi', 'بنغازي',
      'misrata', 'مصراتة',
      'al khums', 'الخمس',
      'sabha', 'سبها',
    ],

    /* ---- Yemen ---- */
    yemen: [
      'yemen', 'ye',
      'اليمن', 'الجمهورية اليمنية',
      'sanaa', 'صنعاء',
      'aden', 'عدن',
      'taiz', 'تعز',
      'hadramaut', 'حضرموت',
      'hudaydah', 'الحديدة',
    ],

    /* ---- Palestine ---- */
    palestine: [
      'palestine', 'ps',
      'فلسطين', 'دولة فلسطين',
      'gaza', 'غزة',
      'ramallah', 'رام الله',
      'nablus', 'نابلس',
      'hebron', 'الخليل',
      'bethlehem', 'بيت لحم',
      'jenin', 'جنين',
    ],

    /* ---- Syria ---- */
    syria: [
      'syria', 'sy',
      'سوريا', 'الجمهورية العربية السورية',
      'damascus', 'دمشق',
      'aleppo', 'حلب',
      'homs', 'حمص',
      'latakia', 'اللاذقية',
      'hama', 'حماة',
    ],

    /* ---- USA ---- */
    usa: [
      'usa', 'united states', 'united states of america', 'america', 'us',
      'الولايات المتحدة', 'الولايات المتحدة الأمريكية', 'امريكا',
      'new york', 'san francisco', 'los angeles', 'chicago',
      'seattle', 'boston', 'miami', 'austin', 'denver',
      'portland', 'atlanta', 'washington dc', 'dallas',
      'houston', 'phoenix', 'philadelphia', 'san diego',
      'minneapolis', 'detroit', 'raleigh', 'nashville',
      'orlando', 'tampa', 'charlotte', 'pittsburgh',
      'sacramento', 'salt lake city', 'columbus',
      'kansas city', 'indianapolis', 'cleveland',
      'san jose', 'baltimore', 'milwaukee', 'albuquerque',
      'tucson', 'fresno', 'memphis', 'richmond',
      'las vegas', 'portland',
    ],

    /* ---- Canada ---- */
    canada: [
      'canada', 'ca',
      'كندا',
      'toronto', 'vancouver', 'montreal', 'calgary',
      'ottawa', 'edmonton', 'winnipeg', 'quebec city',
      'hamilton', 'waterloo', 'mississauga',
    ],

    /* ---- UK ---- */
    uk: [
      'uk', 'united kingdom', 'great britain', 'england', 'britain',
      'المملكة المتحدة', 'بريطانيا', 'انجلترا',
      'london', 'manchester', 'birmingham', 'edinburgh',
      'glasgow', 'liverpool', 'bristol', 'oxford',
      'cambridge', 'leeds', 'sheffield', 'newcastle',
      'nottingham', 'southampton', 'portsmouth',
      'belfast', 'cardiff', 'aberdeen', 'brighton',
    ],

    /* ---- Germany ---- */
    germany: [
      'germany', 'deutschland', 'de',
      'ألمانيا', 'المانيا',
      'berlin', 'munich', 'münchen', 'hamburg',
      'frankfurt', 'cologne', 'köln', 'stuttgart',
      'dusseldorf', 'düsseldorf', 'leipzig',
      'bonn', 'dresden', 'hannover', 'nuremberg',
      'bremen', 'essen', 'dortmund',
    ],

    /* ---- France ---- */
    france: [
      'france', 'fr',
      'فرنسا',
      'paris', 'lyon', 'marseille', 'toulouse',
      'bordeaux', 'lille', 'nice', 'nantes',
      'strasbourg', 'montpellier', 'rennes',
    ],

    /* ---- Italy ---- */
    italy: [
      'italy', 'it',
      'إيطاليا', 'ايطاليا',
      'rome', 'roma', 'milan', 'milano',
      'turin', 'torino', 'florence', 'firenze',
      'naples', 'napoli', 'bologna', 'venice',
      'genoa', 'bari', 'catania', 'verona',
    ],

    /* ---- Spain ---- */
    spain: [
      'spain', 'es',
      'إسبانيا', 'اسبانيا',
      'madrid', 'barcelona', 'valencia', 'seville',
      'bilbao', 'malaga', 'zaragoza', 'alicante',
      'palma', 'granada', 'murcia',
    ],

    /* ---- Netherlands ---- */
    netherlands: [
      'netherlands', 'holland', 'nl',
      'هولندا',
      'amsterdam', 'rotterdam', 'the hague', 'den haag',
      'utrecht', 'eindhoven', 'groningen',
      'maastricht', 'leiden', 'delft',
    ],

    /* ---- Switzerland ---- */
    switzerland: [
      'switzerland', 'ch',
      'سويسرا',
      'zurich', 'geneva', 'genève', 'basel',
      'bern', 'lausanne', 'lugano', 'winterthur',
    ],

    /* ---- Sweden ---- */
    sweden: [
      'sweden', 'se',
      'السويد',
      'stockholm', 'gothenburg', 'göteborg', 'malmö',
      'uppsala', 'lund', 'helsingborg',
    ],

    /* ---- Norway ---- */
    norway: [
      'norway', 'no',
      'النرويج',
      'oslo', 'bergen', 'stavanger', 'trondheim',
      'tromsø', 'drammen',
    ],

    /* ---- Denmark ---- */
    denmark: [
      'denmark', 'dk',
      'الدنمارك',
      'copenhagen', 'københavn', 'aarhus', 'odense',
      'aalborg', 'esbjerg',
    ],

    /* ---- Finland ---- */
    finland: [
      'finland', 'fi',
      'فنلندا',
      'helsinki', 'espoo', 'tampere', 'turku',
      'oulu', 'vantaa',
    ],

    /* ---- Ireland ---- */
    ireland: [
      'ireland', 'ie',
      'أيرلندا', 'ايرلندا',
      'dublin', 'cork', 'galway', 'limerick',
      'waterford', 'kilkenny',
    ],

    /* ---- Austria ---- */
    austria: [
      'austria', 'at',
      'النمسا',
      'vienna', 'wien', 'salzburg', 'graz',
      'linz', 'innsbruck', 'klagenfurt',
    ],

    /* ---- Belgium ---- */
    belgium: [
      'belgium', 'be',
      'بلجيكا',
      'brussels', 'bruxelles', 'antwerp', 'antwerpen',
      'ghent', 'gent', 'charleroi', 'liege',
      'leuven', 'bruges',
    ],

    /* ---- Poland ---- */
    poland: [
      'poland', 'pl',
      'بولندا',
      'warsaw', 'warszawa', 'krakow', 'kraków',
      'wroclaw', 'wrocław', 'poznan', 'poznań',
      'gdansk', 'gdańsk', 'lodz', 'łódź',
    ],

    /* ---- Czech Republic ---- */
    czech_republic: [
      'czech republic', 'czechia', 'cz',
      'التشيك', 'جمهورية التشيك',
      'prague', 'praha', 'brno', 'ostrava',
      'plzen', 'liberec',
    ],

    /* ---- Portugal ---- */
    portugal: [
      'portugal', 'pt',
      'البرتغال',
      'lisbon', 'lisboa', 'porto', 'braga',
      'coimbra', 'faro', 'funchal',
    ],

    /* ---- Greece ---- */
    greece: [
      'greece', 'gr',
      'اليونان',
      'athens', 'athina', 'thessaloniki',
      'crete', 'iraklion', 'patras',
    ],

    /* ---- Hungary ---- */
    hungary: [
      'hungary', 'hu',
      'المجر',
      'budapest', 'debrecen', 'szeged',
      'miskolc', 'pecs', 'gyor',
    ],

    /* ---- Romania ---- */
    romania: [
      'romania', 'ro',
      'رومانيا',
      'bucharest', 'bucurești', 'cluj', 'timisoara',
      'iasi', 'constanta', 'brasov',
    ],

    /* ---- Ukraine ---- */
    ukraine: [
      'ukraine', 'ua',
      'أوكرانيا', 'اوكرانيا',
      'kyiv', 'kiev', 'kharkiv', 'odesa',
      'lviv', 'dnipro', 'zaporizhzhia',
    ],

    /* ---- Russia ---- */
    russia: [
      'russia', 'ru',
      'روسيا',
      'moscow', 'москва', 'saint petersburg', 'санкт-петербург',
      'novosibirsk', 'yekaterinburg', 'kazan',
    ],

    /* ---- India ---- */
    india: [
      'india', 'in',
      'الهند',
      'mumbai', 'delhi', 'bangalore', 'bengaluru',
      'hyderabad', 'pune', 'chennai', 'kolkata',
      'ahmedabad', 'jaipur', 'gurgaon', 'noida',
    ],

    /* ---- China ---- */
    china: [
      'china', 'cn',
      'الصين',
      'beijing', 'shanghai', 'shenzhen', 'guangzhou',
      'hong kong', 'hongkong',
      'taiwan', 'taipei',
    ],

    /* ---- Japan ---- */
    japan: [
      'japan', 'jp',
      'اليابان',
      'tokyo', 'osaka', 'yokohama', 'nagoya',
      'sapporo', 'kyoto', 'kobe', 'fukuoka',
      'kawasaki', 'saitama',
    ],

    /* ---- South Korea ---- */
    south_korea: [
      'south korea', 'korea', 'kr',
      'كوريا', 'كوريا الجنوبية',
      'seoul', 'busan', 'incheon', 'daegu',
      'daejeon', 'gwangju', 'suwon',
    ],

    /* ---- Singapore ---- */
    singapore: [
      'singapore', 'sg',
      'سنغافورة',
      'singapore city',
    ],

    /* ---- Malaysia ---- */
    malaysia: [
      'malaysia', 'my',
      'ماليزيا',
      'kuala lumpur', 'penang', 'george town',
      'johor bahru', 'ipoh', 'melaka',
      'petaling jaya', 'subang jaya',
    ],

    /* ---- Indonesia ---- */
    indonesia: [
      'indonesia', 'id',
      'إندونيسيا',
      'jakarta', 'surabaya', 'bandung',
      'yogyakarta', 'bali', 'denpasar',
    ],

    /* ---- Thailand ---- */
    thailand: [
      'thailand', 'th',
      'تايلاند',
      'bangkok', 'krung thep', 'phuket',
      'chiang mai', 'pattaya',
    ],

    /* ---- Vietnam ---- */
    vietnam: [
      'vietnam', 'vn',
      'فيتنام',
      'hanoi', 'ho chi minh city', 'saigon',
      'da nang', 'hai phong', 'can tho',
    ],

    /* ---- Philippines ---- */
    philippines: [
      'philippines', 'ph',
      'الفلبين',
      'manila', 'quezon city', 'cebu city',
      'davao city', 'makati', 'taguig',
    ],

    /* ---- Pakistan ---- */
    pakistan: [
      'pakistan', 'pk',
      'باكستان',
      'karachi', 'lahore', 'islamabad',
      'rawalpindi', 'faisalabad', 'multan',
      'peshawar', 'quetta', 'sialkot',
    ],

    /* ---- Bangladesh ---- */
    bangladesh: [
      'bangladesh', 'bd',
      'بنغلاديش',
      'dhaka', 'chittagong', 'khulna',
      'rajshahi', 'sylhet', 'barisal',
    ],

    /* ---- Australia ---- */
    australia: [
      'australia', 'au',
      'أستراليا', 'استراليا',
      'sydney', 'melbourne', 'brisbane', 'perth',
      'adelaide', 'gold coast', 'canberra',
      'newcastle', 'hobart', 'darwin',
    ],

    /* ---- New Zealand ---- */
    new_zealand: [
      'new zealand', 'nz',
      'نيوزيلندا',
      'auckland', 'wellington', 'christchurch',
      'hamilton', 'queenstown',
    ],

    /* ---- South Africa ---- */
    south_africa: [
      'south africa', 'za',
      'جنوب أفريقيا',
      'johannesburg', 'cape town', 'durban',
      'pretoria', 'port elizabeth', 'bloemfontein',
      'stellenbosch', 'sandton',
    ],

    /* ---- Nigeria ---- */
    nigeria: [
      'nigeria', 'ng',
      'نيجيريا',
      'lagos', 'abuja', 'ibadan',
      'kano', 'port harcourt', 'enugu',
    ],

    /* ---- Kenya ---- */
    kenya: [
      'kenya', 'ke',
      'كينيا',
      'nairobi', 'mombasa', 'kisumu',
      'nakuru', 'eldoret',
    ],

    /* ---- Brazil ---- */
    brazil: [
      'brazil', 'br',
      'البرازيل',
      'são paulo', 'rio de janeiro', 'brasília',
      'salvador', 'fortaleza', 'belo horizonte',
      'curitiba', 'recife', 'porto alegre',
    ],

    /* ---- Mexico ---- */
    mexico: [
      'mexico', 'mx',
      'المكسيك',
      'mexico city', 'guadalajara', 'monterrey',
      'puebla', 'tijuana', 'merida',
    ],

    /* ---- Argentina ---- */
    argentina: [
      'argentina', 'ar',
      'الأرجنتين',
      'buenos aires', 'córdoba', 'rosario',
      'mendoza', 'la plata',
    ],

    /* ---- Colombia ---- */
    colombia: [
      'colombia', 'co',
      'كولومبيا',
      'bogotá', 'medellín', 'cali',
      'barranquilla', 'cartagena',
    ],

    /* ---- Chile ---- */
    chile: [
      'chile', 'cl',
      'تشيلي',
      'santiago', 'valparaíso', 'concepción',
      'la serena', 'antofagasta',
    ],

  };

  return ALIASES;

})();

/* ============================================
   City → Country Reverse Map
   Built automatically from COUNTRY_ALIASES.
   Maps every city/region alias back to its
   parent country key(s) for O(1) lookup.
   ============================================ */

const CITY_MAP = (() => {
  'use strict';

  const REMOTE_KEY = 'remote';

  const COUNTRY_NAMES = new Set();
  const ALL_CITIES = {};

  for (const [key, aliases] of Object.entries(COUNTRY_ALIASES)) {
    if (key === REMOTE_KEY) continue;
    for (const alias of aliases) {
      const na = alias.toLowerCase().trim();
      if (!na || na.length < 2) continue;
      if (key === na) { COUNTRY_NAMES.add(na); continue; }
      const words = na.split(/\s+/);
      if (words.length === 1 && COUNTRY_NAMES.has(na)) continue;
      if (!ALL_CITIES[na]) ALL_CITIES[na] = [];
      if (!ALL_CITIES[na].includes(key)) ALL_CITIES[na].push(key);
    }
  }

  function getCountriesForCity(cityName) {
    const key = cityName.toLowerCase().trim();
    return ALL_CITIES[key] || null;
  }

  function getPrimaryCountryForCity(cityName) {
    const countries = getCountriesForCity(cityName);
    if (!countries) return null;
    if (countries.length === 1) return countries[0];
    const PRIORITY = ['egypt', 'saudi_arabia', 'uae', 'usa', 'uk', 'germany', 'france', 'canada', 'australia'];
    for (const p of PRIORITY) { if (countries.includes(p)) return p; }
    return countries[0];
  }

  return { REMOTE_KEY, getCountriesForCity, getPrimaryCountryForCity };

})();
