import type { CropRecommendation } from '../services/geminiService';

const DEFAULT_CROP_IMAGE_ID = 'photo-1560493676-04071c5f467b';

const CROP_IMAGE_IDS: Record<string, string> = {
  apple: 'photo-1560806887-1e4cd0b6bcd6',
  banana: 'photo-1571771894821-ad9962417b4b',
  mango: 'photo-1553279768-865429fa0078',
  orange: 'photo-1582979512210-99b6a53f85f2',
  lemon: 'photo-1585059895312-5e759c188831',
  lime: 'photo-1585059895312-5e759c188831',
  grape: 'photo-1533604131587-3282c3f3ee98',
  watermelon: 'photo-1587049352846-4a222e784d38',
  muskmelon: 'photo-1587049352846-4a222e784d38',
  pineapple: 'photo-1550258114-b834e70e9be1',
  papaya: 'photo-1526318896980-cf78c088247c',
  guava: 'photo-1614332287897-cdc485fa562d',
  pomegranate: 'photo-1541336318489-063004386708',
  strawberry: 'photo-1464960726346-64dce413f9ad',
  blueberry: 'photo-1498557850523-fd3d118b962e',
  raspberry: 'photo-1464960726346-64dce413f9ad',
  cranberry: 'photo-1464960726346-64dce413f9ad',
  cherry: 'photo-1528821128474-27f963b062bf',
  peach: 'photo-1522184216316-3c25379f9760',
  plum: 'photo-1522184216316-3c25379f9760',
  kiwi: 'photo-1518492104633-130d0cc84637',
  coconut: 'photo-1513558161293-cdaf765ed2fd',
  pear: 'photo-1568702846914-96b305d2aaeb',
  litchi: 'photo-1591073113125-e46713c829ed',
  lychee: 'photo-1591073113125-e46713c829ed',
  tomato: 'photo-1592924357228-91a4daadcfea',
  potato: 'photo-1518977676601-b53f82aba655',
  onion: 'photo-1508747703725-719777637510',
  garlic: 'photo-1540148426945-6cf22a6b2383',
  ginger: 'photo-1599940824399-b87987ceb72a',
  turmeric: 'photo-1599940824399-b87987ceb72a',
  carrot: 'photo-1598170845058-32b9d6a5da37',
  radish: 'photo-1590779033100-9f60a05a013d',
  beetroot: 'photo-1518977676601-b53f82aba655',
  sweetpotato: 'photo-1518977676601-b53f82aba655',
  cassava: 'photo-1518977676601-b53f82aba655',
  yam: 'photo-1518977676601-b53f82aba655',
  spinach: 'photo-1576045057995-568f588f82fb',
  lettuce: 'photo-1540420773420-3366772f4999',
  kale: 'photo-1524179091875-bf99a9a6af57',
  cabbage: 'photo-1550147760-44c9f28548ce',
  cauliflower: 'photo-1568584711075-3d021a7c3ec3',
  broccoli: 'photo-1452948491233-ad8a1ed01085',
  cucumber: 'photo-1449339854873-750e6913301b',
  zucchini: 'photo-1551024506-0bccd828d307',
  pumpkin: 'photo-1506867829716-34f746e12a07',
  squash: 'photo-1551024506-0bccd828d307',
  eggplant: 'photo-1615485290382-441e4d019cb5',
  okra: 'photo-1566311084547-455750948c65',
  chili: 'photo-1588252303782-cb80119cb665',
  capsicum: 'photo-1584270354949-c26b0d5b4a0c',
  pepper: 'photo-1584270354949-c26b0d5b4a0c',
  brusselssprout: 'photo-1543362906-acfc16c67564',
  pea: 'photo-1587049352846-4a222e784d38',
  bean: 'photo-1515942400420-2b98fed1f515',
  chickpea: 'photo-1515942400420-2b98fed1f515',
  lentil: 'photo-1515942400420-2b98fed1f515',
  pigeonpea: 'photo-1515942400420-2b98fed1f515',
  soybean: 'photo-1551754655-cd27e38d2076',
  peanut: 'photo-1508061253366-f7da158b6d46',
  sesame: 'photo-1551754655-cd27e38d2076',
  mustard: 'photo-1540420773420-3366772f4999',
  sunflower: 'photo-1597848212624-a19eb35e2e47',
  flax: 'photo-1597848212624-a19eb35e2e47',
  almond: 'photo-1508061253366-f7da158b6d46',
  walnut: 'photo-1508061253366-f7da158b6d46',
  cashew: 'photo-1508061253366-f7da158b6d46',
  pistachio: 'photo-1508061253366-f7da158b6d46',
  hazelnut: 'photo-1508061253366-f7da158b6d46',
  wheat: 'photo-1574323347407-f5e1ad6d020b',
  rice: 'photo-1536304993881-ff6e9eefa2a6',
  maize: 'photo-1551754655-cd27e38d2076',
  corn: 'photo-1551754655-cd27e38d2076',
  millet: 'photo-1574323347407-f5e1ad6d020b',
  sorghum: 'photo-1574323347407-f5e1ad6d020b',
  barley: 'photo-1574323347407-f5e1ad6d020b',
  oat: 'photo-1574323347407-f5e1ad6d020b',
  sugarcane: 'photo-1574323347407-f5e1ad6d020b',
  cotton: 'photo-1574323347407-f5e1ad6d020b',
  coffee: 'photo-1495474472287-4d71bcdd2085',
  tea: 'photo-1544787210-2827448636b2',
  cocoa: 'photo-1544413647-ad539c9d7dca',
};

const CROP_ALIASES: Record<string, string> = {
  muskmelon: 'muskmelon',
  melon: 'muskmelon',
  watermelons: 'watermelon',
  strawberries: 'strawberry',
  blueberries: 'blueberry',
  raspberries: 'raspberry',
  cranberries: 'cranberry',
  grapes: 'grape',
  tomatoes: 'tomato',
  potatoes: 'potato',
  onions: 'onion',
  garlics: 'garlic',
  carrots: 'carrot',
  radishes: 'radish',
  beets: 'beetroot',
  beet: 'beetroot',
  beetroot: 'beetroot',
  sweetpotato: 'sweetpotato',
  'sweet potato': 'sweetpotato',
  sweetpotatoes: 'sweetpotato',
  cassavas: 'cassava',
  yams: 'yam',
  greens: 'spinach',
  leafygreens: 'spinach',
  spinach: 'spinach',
  lettuce: 'lettuce',
  kale: 'kale',
  arugula: 'lettuce',
  rocket: 'lettuce',
  chard: 'lettuce',
  cabbage: 'cabbage',
  cauliflower: 'cauliflower',
  broccoli: 'broccoli',
  cucumbers: 'cucumber',
  zucchinis: 'zucchini',
  courgette: 'zucchini',
  pumpkins: 'pumpkin',
  squashes: 'squash',
  brinjal: 'eggplant',
  aubergine: 'eggplant',
  eggplants: 'eggplant',
  okras: 'okra',
  ladyfinger: 'okra',
  ladyfingers: 'okra',
  chilli: 'chili',
  chillies: 'chili',
  chilipepper: 'chili',
  chilypepper: 'chili',
  capsicum: 'capsicum',
  bellpepper: 'capsicum',
  bellpeppers: 'capsicum',
  peppers: 'pepper',
  brusselssprouts: 'brusselssprout',
  brusselssprout: 'brusselssprout',
  peas: 'pea',
  greenpea: 'pea',
  greenpeas: 'pea',
  snappea: 'pea',
  snappeas: 'pea',
  beans: 'bean',
  frenchbean: 'bean',
  frenchbeans: 'bean',
  kidneybean: 'bean',
  kidneybeans: 'bean',
  blackgram: 'bean',
  greengram: 'bean',
  mungbean: 'bean',
  moong: 'bean',
  mung: 'bean',
  urad: 'bean',
  cowpea: 'bean',
  pigeonpea: 'pigeonpea',
  pigeonpeas: 'pigeonpea',
  toor: 'pigeonpea',
  arhar: 'pigeonpea',
  redgram: 'pigeonpea',
  chickpeas: 'chickpea',
  chana: 'chickpea',
  gram: 'chickpea',
  lentils: 'lentil',
  masoor: 'lentil',
  soy: 'soybean',
  soyabean: 'soybean',
  soybeans: 'soybean',
  soybean: 'soybean',
  groundnut: 'peanut',
  peanuts: 'peanut',
  peanut: 'peanut',
  sesame: 'sesame',
  til: 'sesame',
  mustardseed: 'mustard',
  mustardseeds: 'mustard',
  sunflowerseed: 'sunflower',
  sunflowerseeds: 'sunflower',
  flaxseed: 'flax',
  flaxseeds: 'flax',
  alsi: 'flax',
  almonds: 'almond',
  walnuts: 'walnut',
  cashews: 'cashew',
  pistachios: 'pistachio',
  hazelnuts: 'hazelnut',
  wheat: 'wheat',
  wheats: 'wheat',
  rice: 'rice',
  paddy: 'rice',
  maize: 'maize',
  corn: 'corn',
  makka: 'maize',
  millets: 'millet',
  bajra: 'millet',
  pearlmillet: 'millet',
  ragi: 'millet',
  fingermillet: 'millet',
  jowar: 'sorghum',
  sorghums: 'sorghum',
  barley: 'barley',
  barleys: 'barley',
  oats: 'oat',
  oat: 'oat',
  sugarcanes: 'sugarcane',
  turmeric: 'turmeric',
  haldi: 'turmeric',
  gingers: 'ginger',
  coconuts: 'coconut',
  coffeebean: 'coffee',
  coffeebeans: 'coffee',
  tealeaf: 'tea',
  tealeaves: 'tea',
  cocoa: 'cocoa',
  cacao: 'cocoa',
};

const CROP_KEYWORDS: Array<{ canonical: string; terms: string[] }> = [
  { canonical: 'watermelon', terms: ['water melon', 'watermelon'] },
  { canonical: 'muskmelon', terms: ['muskmelon', 'musk melon', 'cantaloupe', 'melon'] },
  { canonical: 'strawberry', terms: ['strawberry', 'strawberr'] },
  { canonical: 'blueberry', terms: ['blueberry'] },
  { canonical: 'raspberry', terms: ['raspberry'] },
  { canonical: 'cranberry', terms: ['cranberry'] },
  { canonical: 'apple', terms: ['apple'] },
  { canonical: 'banana', terms: ['banana'] },
  { canonical: 'mango', terms: ['mango'] },
  { canonical: 'orange', terms: ['orange'] },
  { canonical: 'lemon', terms: ['lemon', 'lime', 'citrus'] },
  { canonical: 'grape', terms: ['grape'] },
  { canonical: 'pineapple', terms: ['pineapple'] },
  { canonical: 'papaya', terms: ['papaya'] },
  { canonical: 'guava', terms: ['guava'] },
  { canonical: 'pomegranate', terms: ['pomegranate'] },
  { canonical: 'coconut', terms: ['coconut'] },
  { canonical: 'pear', terms: ['pear'] },
  { canonical: 'lychee', terms: ['lychee', 'litchi'] },
  { canonical: 'tomato', terms: ['tomato'] },
  { canonical: 'potato', terms: ['potato', 'tuber', 'root crop'] },
  { canonical: 'onion', terms: ['onion', 'bulb'] },
  { canonical: 'garlic', terms: ['garlic'] },
  { canonical: 'ginger', terms: ['ginger'] },
  { canonical: 'turmeric', terms: ['turmeric', 'haldi'] },
  { canonical: 'carrot', terms: ['carrot'] },
  { canonical: 'radish', terms: ['radish'] },
  { canonical: 'beetroot', terms: ['beetroot', 'beet'] },
  { canonical: 'sweetpotato', terms: ['sweet potato', 'sweetpotato'] },
  { canonical: 'cassava', terms: ['cassava', 'manioc'] },
  { canonical: 'yam', terms: ['yam'] },
  { canonical: 'spinach', terms: ['spinach', 'leafy green', 'greens', 'green leafy'] },
  { canonical: 'lettuce', terms: ['lettuce', 'arugula', 'rocket', 'chard'] },
  { canonical: 'kale', terms: ['kale'] },
  { canonical: 'cabbage', terms: ['cabbage'] },
  { canonical: 'cauliflower', terms: ['cauliflower'] },
  { canonical: 'broccoli', terms: ['broccoli'] },
  { canonical: 'cucumber', terms: ['cucumber'] },
  { canonical: 'zucchini', terms: ['zucchini', 'courgette'] },
  { canonical: 'pumpkin', terms: ['pumpkin'] },
  { canonical: 'squash', terms: ['squash'] },
  { canonical: 'eggplant', terms: ['eggplant', 'brinjal', 'aubergine'] },
  { canonical: 'okra', terms: ['okra', 'ladyfinger'] },
  { canonical: 'chili', terms: ['chili', 'chilli', 'hot pepper'] },
  { canonical: 'capsicum', terms: ['capsicum', 'bell pepper'] },
  { canonical: 'pepper', terms: ['pepper'] },
  { canonical: 'brusselssprout', terms: ['brussels sprout', 'brusselssprout'] },
  { canonical: 'pea', terms: ['pea', 'snap pea', 'green pea'] },
  { canonical: 'bean', terms: ['bean', 'french bean', 'kidney bean', 'black gram', 'green gram', 'cowpea', 'moong', 'mung', 'urad'] },
  { canonical: 'pigeonpea', terms: ['pigeon pea', 'pigeonpea', 'toor', 'arhar', 'red gram'] },
  { canonical: 'chickpea', terms: ['chickpea', 'chana', 'gram'] },
  { canonical: 'lentil', terms: ['lentil', 'masoor'] },
  { canonical: 'soybean', terms: ['soybean', 'soyabean', 'soy'] },
  { canonical: 'peanut', terms: ['peanut', 'groundnut'] },
  { canonical: 'sesame', terms: ['sesame', 'til'] },
  { canonical: 'mustard', terms: ['mustard', 'rapeseed', 'canola'] },
  { canonical: 'sunflower', terms: ['sunflower'] },
  { canonical: 'flax', terms: ['flax', 'flaxseed', 'alsi'] },
  { canonical: 'almond', terms: ['almond'] },
  { canonical: 'walnut', terms: ['walnut'] },
  { canonical: 'cashew', terms: ['cashew'] },
  { canonical: 'pistachio', terms: ['pistachio'] },
  { canonical: 'hazelnut', terms: ['hazelnut'] },
  { canonical: 'wheat', terms: ['wheat', 'cereal'] },
  { canonical: 'rice', terms: ['rice', 'paddy'] },
  { canonical: 'maize', terms: ['maize', 'corn', 'makka'] },
  { canonical: 'millet', terms: ['millet', 'bajra', 'pearl millet', 'ragi', 'finger millet'] },
  { canonical: 'sorghum', terms: ['sorghum', 'jowar'] },
  { canonical: 'barley', terms: ['barley'] },
  { canonical: 'oat', terms: ['oat', 'oats'] },
  { canonical: 'sugarcane', terms: ['sugarcane'] },
  { canonical: 'cotton', terms: ['cotton'] },
  { canonical: 'coffee', terms: ['coffee'] },
  { canonical: 'tea', terms: ['tea'] },
  { canonical: 'cocoa', terms: ['cocoa', 'cacao'] },
];

const DIRECT_IMAGE_HOSTS = [
  'images.unsplash.com/',
  'images.pexels.com/',
  'cdn.pixabay.com/',
  'upload.wikimedia.org/',
];

const liveCropImageCache = new Map<string, Promise<string | null>>();

const BLOCKED_IMAGE_FRAGMENTS = [
  'google.com',
  'googleusercontent.com/search',
  'bing.com',
  'search?',
  '/search/',
  'youtube.com',
  'youtu.be',
  'facebook.com',
  'instagram.com',
  'pinterest.com',
  'shutterstock.com',
  'gettyimages.',
  'adobe.com',
];

const buildUnsplashImageUrl = (photoId: string, width: number) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=80`;

const sanitizeCropText = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const compactCropText = (value: string) => sanitizeCropText(value).replace(/[\s-]+/g, '');

export const getDefaultCropImage = (width = 600) =>
  buildUnsplashImageUrl(DEFAULT_CROP_IMAGE_ID, width);

export const getCanonicalCropName = (cropName?: string) => {
  const source = cropName || '';
  if (!source.trim()) return null;

  const normalized = sanitizeCropText(source);
  const compact = compactCropText(source);

  if (CROP_ALIASES[normalized]) return CROP_ALIASES[normalized];
  if (CROP_ALIASES[compact]) return CROP_ALIASES[compact];

  for (const [alias, canonical] of Object.entries(CROP_ALIASES).sort((a, b) => b[0].length - a[0].length)) {
    if (normalized.includes(alias) || compact.includes(alias.replace(/[\s-]+/g, ''))) {
      return canonical;
    }
  }

  for (const entry of CROP_KEYWORDS) {
    if (entry.terms.some((term) => normalized.includes(term) || compact.includes(term.replace(/[\s-]+/g, '')))) {
      return entry.canonical;
    }
  }

  return null;
};

export const getCropImage = (cropName?: string, width = 600) => {
  const canonical = getCanonicalCropName(cropName);
  if (!canonical) return getDefaultCropImage(width);

  const imageId = CROP_IMAGE_IDS[canonical];
  return imageId ? buildUnsplashImageUrl(imageId, width) : getDefaultCropImage(width);
};

const hasMappedCropImage = (cropName?: string) => {
  const canonical = getCanonicalCropName(cropName);
  return !!(canonical && CROP_IMAGE_IDS[canonical]);
};

export const isLikelyDirectImageUrl = (url?: string) => {
  if (!url) return false;

  const normalized = url.trim().toLowerCase();
  if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) return false;
  if (BLOCKED_IMAGE_FRAGMENTS.some((fragment) => normalized.includes(fragment))) return false;

  return /\.(jpg|jpeg|png|webp|gif|avif)(\?|#|$)/.test(normalized) ||
    DIRECT_IMAGE_HOSTS.some((host) => normalized.includes(host));
};

export const resolveRecommendationImage = (
  cropName: string,
  imageKeyword?: string,
  imageUrl?: string,
  width = 600
) => {
  const cropImage = getCropImage(cropName, width);
  if (cropImage !== getDefaultCropImage(width)) return cropImage;

  const keywordImage = getCropImage(imageKeyword, width);
  if (keywordImage !== getDefaultCropImage(width)) return keywordImage;

  if (isLikelyDirectImageUrl(imageUrl)) {
    return imageUrl!.trim();
  }

  return getDefaultCropImage(width);
};

const buildLiveSearchQueries = (cropName: string, imageKeyword?: string) => {
  const baseTerms = [
    cropName,
    imageKeyword,
    getCanonicalCropName(cropName),
    getCanonicalCropName(imageKeyword),
  ].filter((value): value is string => !!value && !!value.trim());

  const uniqueTerms = Array.from(
    new Set(baseTerms.map((term) => sanitizeCropText(term)).filter(Boolean))
  );

  const queries: string[] = [];

  for (const term of uniqueTerms) {
    queries.push(term);
    queries.push(`${term} crop`);
    queries.push(`${term} plant`);
    queries.push(`${term} agriculture`);
  }

  return Array.from(new Set(queries)).slice(0, 8);
};

const scoreWikipediaPage = (page: any, cropName: string, imageKeyword?: string) => {
  const title = sanitizeCropText(page?.title || '');
  if (!title || !page?.thumbnail?.source) return -1000;
  if (title.includes('disambiguation') || title.startsWith('list of')) return -1000;

  const crop = sanitizeCropText(cropName);
  const keyword = sanitizeCropText(imageKeyword || '');
  const canonical = sanitizeCropText(getCanonicalCropName(cropName) || '');

  let score = 0;

  if (canonical && title === canonical) score += 150;
  if (crop && title === crop) score += 120;
  if (keyword && title === keyword) score += 110;
  if (canonical && title.includes(canonical)) score += 70;
  if (crop && title.includes(crop)) score += 60;
  if (keyword && title.includes(keyword)) score += 50;
  if (title.includes('crop') || title.includes('plant') || title.includes('fruit') || title.includes('vegetable')) score += 10;

  return score;
};

export const fetchLiveCropImage = async (
  cropName: string,
  imageKeyword?: string,
  width = 600
): Promise<string | null> => {
  const cacheKey = `${compactCropText(cropName || imageKeyword || 'unknown')}::${width}`;

  const cached = liveCropImageCache.get(cacheKey);
  if (cached) return cached;

  const request = (async () => {
    const queries = buildLiveSearchQueries(cropName, imageKeyword);

    for (const query of queries) {
      try {
        const url =
          `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
          `&generator=search&gsrlimit=6&prop=pageimages` +
          `&piprop=thumbnail&pithumbsize=${width}&gsrsearch=${encodeURIComponent(query)}`;

        const response = await fetch(url);
        if (!response.ok) continue;

        const data = await response.json();
        const pages = Object.values(data?.query?.pages || {}) as any[];
        if (!pages.length) continue;

        const bestPage = pages
          .map((page) => ({ page, score: scoreWikipediaPage(page, cropName, imageKeyword) }))
          .sort((a, b) => b.score - a.score)[0];

        if (bestPage && bestPage.score > 0 && bestPage.page?.thumbnail?.source) {
          return bestPage.page.thumbnail.source as string;
        }
      } catch (error) {
        console.warn('Live crop image lookup failed for query:', query, error);
      }
    }

    return null;
  })();

  liveCropImageCache.set(cacheKey, request);
  return request;
};

export const resolveRecommendationImageLive = async (
  cropName: string,
  imageKeyword?: string,
  imageUrl?: string,
  width = 600
) => {
  const resolved = resolveRecommendationImage(cropName, imageKeyword, imageUrl, width);
  if (resolved !== getDefaultCropImage(width)) {
    return resolved;
  }

  const liveImage = await fetchLiveCropImage(cropName, imageKeyword, width);
  return liveImage || resolved;
};

export const normalizeRecommendationImages = (recs: CropRecommendation[]): CropRecommendation[] =>
  recs.map((crop) => ({
    ...crop,
    imageUrl: resolveRecommendationImage(crop.cropName, crop.imageKeyword, crop.imageUrl),
  }));

export const enrichRecommendationImages = async (
  recs: CropRecommendation[],
  width = 600
): Promise<CropRecommendation[]> =>
  Promise.all(
    recs.map(async (crop) => {
      if (
        hasMappedCropImage(crop.cropName) ||
        hasMappedCropImage(crop.imageKeyword) ||
        isLikelyDirectImageUrl(crop.imageUrl)
      ) {
        return {
          ...crop,
          imageUrl: resolveRecommendationImage(crop.cropName, crop.imageKeyword, crop.imageUrl, width),
        };
      }

      return {
        ...crop,
        imageUrl: await resolveRecommendationImageLive(
          crop.cropName,
          crop.imageKeyword,
          crop.imageUrl,
          width
        ),
      };
    })
  );
