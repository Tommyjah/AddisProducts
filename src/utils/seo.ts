import { useLanguage } from '../contexts/LanguageContext';

export interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  twitterCard?: 'summary' | 'summary_large_image';
  noIndex?: boolean;
  noFollow?: boolean;
}

const BASE_URL = import.meta.env.VITE_APP_URL || 'https://addis-products.vercel.app';
const DEFAULT_IMAGE = `${BASE_URL}/og-default.png`;
const SITE_NAME = 'Addis Products';
const TWITTER_HANDLE = '@addisproducts';

const enTranslations: Record<string, { title: string; description: string }> = {
  home: {
    title: 'Discover Amazing Ethiopian Products | Addis Products',
    description: 'Ethiopia\'s Product Hunt — where developers and startups showcase innovations, earn community votes, and get non-equity pledge support. Bilingual: English & አማርኛ.',
  },
  products: {
    title: 'Explore Ethiopian Products | Addis Products',
    description: 'Browse 12+ Ethiopian-built products across AI, FinTech, AgTech, HealthTech, EdTech, and more. Vote, pledge, and support local innovation.',
  },
  productDetail: (productName: string) => ({
    title: `${productName} | Addis Products`,
    description: `Discover ${productName} — an Ethiopian innovation. Vote, pledge support, and join the conversation.`,
  }),
  government: {
    title: 'Government Proposals | Addis Products',
    description: 'Submit technology solutions for Ethiopian government needs. Track proposals from Submitted → Under Review → Accepted. Real impact, transparent process.',
  },
  submit: {
    title: 'Submit Your Product | Addis Products',
    description: 'Launch your Ethiopian product to the community. Get votes, feedback, and non-equity pledge funding. Free to submit.',
  },
  login: {
    title: 'Login | Addis Products',
    description: 'Sign in to vote, pledge, submit products, and track your impact on Ethiopia\'s tech ecosystem.',
  },
  register: {
    title: 'Join Addis Products | Addis Products',
    description: 'Create your account to discover, vote, and support Ethiopian innovations. Join 150+ developers building Ethiopia\'s future.',
  },
  dashboard: {
    title: 'Your Dashboard | Addis Products',
    description: 'Manage your products, track votes and pledges, view analytics, and engage with the community.',
  },
  about: {
    title: 'About Addis Products | Addis Products',
    description: 'Learn about Ethiopia\'s Product Hunt — our mission to showcase Ethiopian tech, enable non-equity funding, and connect builders with government opportunities.',
  },
  contact: {
    title: 'Contact Us | Addis Products',
    description: 'Get in touch with the Addis Products team. We\'d love to hear from Ethiopian builders, investors, and government partners.',
  },
  privacy: {
    title: 'Privacy Policy | Addis Products',
    description: 'How we protect your data and privacy on Addis Products — Ethiopia\'s product discovery platform.',
  },
  terms: {
    title: 'Terms of Service | Addis Products',
    description: 'Terms and conditions for using Addis Products — Ethiopia\'s Product Hunt for developers and startups.',
  },
  guidelines: {
    title: 'Community Guidelines | Addis Products',
    description: 'Our community standards for respectful, constructive engagement on Addis Products.',
  },
  pledge: {
    title: 'Pledge Support | Addis Products',
    description: 'Support Ethiopian innovators with non-equity pledges. Your backing helps builders grow without giving up ownership.',
  },
  collaborate: {
    title: 'Collaborate | Addis Products',
    description: 'Connect with Ethiopian builders for collaboration. Find co-founders, contributors, and partners for your projects.',
  },
};

const amTranslations: Record<string, { title: string; description: string }> = {
  home: {
    title: 'አስደናቂ የኢትዮጵያ ምርቶችን ያግኙ | Addis Products',
    description: 'የኢትዮጵያ ፕሮዳክት ሁንት — የኢትዮጵያ ደቨሎፐሮች እና ስታርት አፖች ፈጠራቸውን የሚያሳዩ፣ ድምጽ ያግኙ፣ የፕሌጅ ድጋፍ ያግኙ። በእንግሊዝኛ እና አማርኛ።',
  },
  products: {
    title: 'የኢትዮጵያ ምርቶችን ይመልከቱ | Addis Products',
    description: '12+ የኢትዮጵያ የተሠራ ምርቶችን በ AI፣ FinTech፣ AgTech፣ HealthTech፣ EdTech እና ተጨማሪ ይመልከቱ። ድምጽ ይጠብቁ፣ ድጋፍ ይሰጡ፣ የውስጥ ፈጠራን ይደግፉ።',
  },
  productDetail: (productName: string) => ({
    title: `${productName} | Addis Products`,
    description: `${productName}ን ያግኙ — የኢትዮጵያ ፈጠራ። ድምጽ ይጠብቁ፣ ድጋፍ ይሰጡ፣ ውይይቱን ይቀላቀሉ።`,
  }),
  government: {
    title: 'የመንግስት ፕሮፖዛሎች | Addis Products',
    description: 'ለመንግስት የቴክኖሎጂ ፍላጎቶች የአስተሳሰብ አድርጎችን አስገቡ። ፕሮፖዛሎችን ከ Submitted እስከ Accepted ድረስ አስተካክሉ። ተፈጥሮ ተወሳኝ ሂደት።',
  },
  submit: {
    title: 'ምርትዎን አስገቡ | Addis Products',
    description: 'የኢትዮጵያ ምርትዎን ለማዕድን ይነሳው። ድምጾች፣ አስተያየቶች እና የፕሌጅ ድጋፍ ያግኙ። ነፃ ነው።',
  },
  login: {
    title: 'ግባ | Addis Products',
    description: 'ለመድምጽ፣ ለመስጠት፣ ለመነሳት እና ለተደርሰው ተግባርን ለማስተካከል ግቡ።',
  },
  register: {
    title: 'ወደ Addis Products ይቀላቀሉ | Addis Products',
    description: 'ለመግኘት፣ ለመድምጽ እና ለየኢትዮጵያ ፈጠራ ድጋፍ መስጠት መለያ ይፍጠሩ። 150+ ደቨሎፐሮች ጋራ ይሁኑ።',
  },
  dashboard: {
    title: 'የእርስዎ ዳሽቦርድ | Addis Products',
    description: 'ምርቶችዎን ያስተዳድሩ፣ ድምጾችና ድጋፎችን አስተካክሉ፣ ስታቲስቲኮችን ይመልከቱ፣ ከማዕድን ጋር ይገናኙ።',
  },
  about: {
    title: 'ስለ Addis Products | Addis Products',
    description: 'ስለ የኢትዮጵያ ፕሮዳክት ሁንት ያውቁ — የኢትዮጵያ ቴክን ለመሳየት፣ የፕሌጅ ድጋፍን ለማቋቋም እና ደቨሎፐሮችን ከመንግስት ጋር ለመገናኛ ያለን ግብ።',
  },
  contact: {
    title: 'አንደን ያስገኙን | Addis Products',
    description: 'የ Addis Products ቡድን ከኢትዮጵያ ደቨሎፐሮች፣ ከወስዶች እና ከመንግስት አባል ጋር መናገር እወዳለሁ።',
  },
  privacy: {
    title: 'የግላዊነት ፖሊሲ | Addis Products',
    description: 'በ Addis Products ላይ የውስጥዎን ውሂብ እና ግላዊነትዎን እንዴት እንጠብቃለን — የኢትዮድያ ምርት ማግኘት መድረክ።',
  },
  terms: {
    title: 'የአገልግሎት ውሎች | Addis Products',
    description: 'Addis Productsን ለመጠቀም የሚያስፈልጉ ውሎች እና ሁኔታዎች — የኢትዮጵያ ደቨሎፐሮች እና ስታርት አፖች የሚሆነው ፕሮዳክት ሁንት።',
  },
  guidelines: {
    title: 'የማዕድን መመሪያዎች | Addis Products',
    description: 'በ Addis Products ላይ ለእባርርልና ለማሻሻያ ተጽእኖ ግንዛቤ የሚያስፈልገው የማዕድን ደረጃዎች።',
  },
  pledge: {
    title: 'ድጋፍ ይሰጡ | Addis Products',
    description: 'የኢትዮጵያ ፈጠራዎችን በያልተባባሰ ድጋፍ ይደግፉ። ድጋፍዎ በማይሰጡ ክፍያ ደቨሎፐሮችን ለማሳደግ ይረዳል።',
  },
  collaborate: {
    title: 'ተባበሩ | Addis Products',
    description: 'ከየኢትዮጵያ ደቨሎፐሮች ጋር ለተባበር ይገናኙ። ለሙሉ ተጠቃሚዎች ደቨሎፐሮች፣ የሚያስተላልፉ እና አባላት ይፈልጉ።',
  },
};

export function getSEOData(
  page: keyof typeof enTranslations,
  language: 'en' | 'am',
  params?: Record<string, string>
): { title: string; description: string } {
  const translations = language === 'am' ? amTranslations : enTranslations;
  const pageData = translations[page];

  if (typeof pageData === 'function' && params?.productName) {
    return pageData(params.productName);
  }

  return pageData || { title: SITE_NAME, description: enTranslations.home.description };
}

export function generateMetaTags(props: SEOProps & { language: 'en' | 'am' }): string {
  const {
    title = SITE_NAME,
    description = 'Ethiopia\'s Product Hunt — Discover, vote, and support Ethiopian innovations.',
    image = DEFAULT_IMAGE,
    url = BASE_URL,
    type = 'website',
    twitterCard = 'summary_large_image',
    noIndex = false,
    noFollow = false,
    language,
  } = props;

  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const canonicalUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`;

  const tags = [
    `<title>${escapeHtml(fullTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeHtml(type)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${language === 'am' ? 'am_ET' : 'en_US'}" />`,
    `<meta property="og:locale:alternate" content="${language === 'am' ? 'en_US' : 'am_ET'}" />`,
    `<meta name="twitter:card" content="${escapeHtml(twitterCard)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    `<meta name="twitter:site" content="${escapeHtml(TWITTER_HANDLE)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="${language === 'am' ? 'am' : 'en'}" href="${escapeHtml(canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="${language === 'am' ? 'en' : 'am'}" href="${escapeHtml(canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}" />`,
  ];

  if (noIndex) tags.push('<meta name="robots" content="noindex" />');
  if (noFollow) tags.push('<meta name="robots" content="nofollow" />');
  if (noIndex || noFollow) tags.push('<meta name="robots" content="noindex, nofollow" />');

  return tags.join('\n    ');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function useSEO(page: keyof typeof enTranslations, params?: Record<string, string>) {
  const { language } = useLanguage();
  const seoData = getSEOData(page, language, params);
  return { ...seoData, language };
}