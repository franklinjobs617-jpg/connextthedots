import { MetadataRoute } from 'next';
import { calendarUrl } from '@/lib/advent/calendar';
import { getAllPrintables } from '@/lib/printables-data';
import { segmentedSheetIds } from '@/lib/segmented-sheet-ids';

const baseUrl = 'https://connectthedotsprintable.online';
const siteLocales = ['en', 'de', 'es', 'pt', 'fr', 'it', 'nl'];

const ensureTrailingSlash = (path: string) => {
    if (path === '/') return '/';
    return path.endsWith('/') ? path : `${path}/`;
};

export default function sitemap(): MetadataRoute.Sitemap {
    const staticPages: Array<{ path: string; locales?: string[]; priority?: number }> = [
        { path: '/', locales: siteLocales, priority: 1.0 },
        { path: '/pricing', locales: siteLocales },
        { path: '/printable-connect-the-dots', locales: siteLocales },
        { path: '/how-to-make', locales: siteLocales },
        { path: '/christmas-printables', locales: ['en', 'es', 'it'] },
        { path: '/free-animal-dot-to-dot-printables-pdf', locales: siteLocales },
        { path: '/popular-character-dot-to-dot-printable-worksheets', locales: siteLocales },
        { path: '/printables/connectTheDotsGenerator', locales: siteLocales },
        { path: '/printables/animals', locales: ['es'] },
        { path: '/connect-the-dots-1-to-10', locales: ['en', 'fr', 'it'] },
        { path: '/connect-the-dots-coloring-pages', locales: siteLocales },
        { path: '/blog/are-dot-to-dot-puzzles-good-for-kids', locales: siteLocales },
        { path: '/convert-photo-to-beads', locales: siteLocales },
        { path: '/privacy', locales: siteLocales },
        { path: '/terms', locales: siteLocales },
        { path: '/dmca', locales: siteLocales },
        { path: '/dot-to-dot-generator-from-photo', locales: ['en'] },
        { path: '/make-your-own-dot-to-dot', locales: ['en'] },
        { path: '/dot-to-dot-printable', locales: ['en'] },
        { path: '/connect-the-dots-for-adults', locales: ['en', 'fr', 'it'] },
    ];

    const staticUrls = staticPages.map(({ path, locales = siteLocales, priority = 0.8 }) => {
        const cleanPath = ensureTrailingSlash(path);
        const languages = Object.fromEntries(
            locales.map((locale) => [
                locale,
                `${baseUrl}${locale === 'en' ? '' : `/${locale}`}${cleanPath}`,
            ])
        );

        return {
            // The unprefixed animals alias redirects. Its Spanish page is self-canonical.
            url: path === '/printables/animals' ? languages.es : `${baseUrl}${cleanPath}`,
            lastModified: new Date(),
            changeFrequency: 'weekly' as const,
            priority,
            alternates: { languages },
        };
    });

    // These existing pages were only listed as alternates. Keep each language set intact.
    const localCollections = [
        ['/connect-the-dots-1-to-10/', 'it'],
        ['/connect-the-dots-for-adults/', 'fr'],
        ['/printable-connect-the-dots/', 'fr'],
    ].map(([path, lang]) => {
        const entry = staticUrls.find(item => item.url === baseUrl + path)!;
        return { ...entry, url: entry.alternates.languages[lang] };
    });
    const allPrintables = getAllPrintables();
    const dynamicUrls = allPrintables.map((item) => {
        const cleanPath = ensureTrailingSlash(item.detailPage.replace('.html', ''));
        return {
            url: `${baseUrl}${cleanPath}`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
            alternates: {
                languages: {
                    en: `${baseUrl}${cleanPath}`,
                    es: `${baseUrl}/es${cleanPath}`,
                    de: `${baseUrl}/de${cleanPath}`,
                    pt: `${baseUrl}/pt${cleanPath}`,
                    fr: `${baseUrl}/fr${cleanPath}`,
                    it: `${baseUrl}/it${cleanPath}`,
                    nl: `${baseUrl}/nl${cleanPath}`,
                },
            },
        };
    });

    // One production-only English tool URL, without language alternates.
    const nameTracingUrls: MetadataRoute.Sitemap = process.env.VERCEL_ENV === 'production' ? [{
        url: `${baseUrl}/name-tracing-worksheet/`,
        changeFrequency: 'monthly',
        priority: 0.6,
    }] : [];

    const approvedAdultIds = new Set<string>(['dragonfly-water-lily', 'christmas-candle-window']);
    const additionalAdultUrls: MetadataRoute.Sitemap = segmentedSheetIds.filter(id => approvedAdultIds.has(id)).map(id => ({
        url: `${baseUrl}/printables/${id}/`,
        changeFrequency: 'monthly',
        priority: 0.6,
    }));

    const italianSequenceUrls: MetadataRoute.Sitemap = [20, 100].map(count => ({
        url: `${baseUrl}/it/connect-the-dots-1-to-${count}/`,
        changeFrequency: 'monthly',
        priority: 0.6,
    }));
    const adventLanguages = { en: baseUrl + calendarUrl("en"), es: baseUrl + calendarUrl("es") };
    const adventUrls = Object.values(adventLanguages).map(url => ({ url, alternates: { languages: adventLanguages } }));
    return [...adventUrls, ...staticUrls, ...localCollections, {
        url: baseUrl + '/de/connect-the-dots-1-to-500/',
        changeFrequency: 'monthly',
        priority: 0.6,
    }, {
        url: baseUrl + '/fr/connect-the-dots-1-to-300/',
        changeFrequency: 'monthly',
        priority: 0.6,
    }, ...dynamicUrls, ...nameTracingUrls, ...additionalAdultUrls, ...italianSequenceUrls, {
        url: `${baseUrl}/es/connect-the-dots-1-to-100/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        // Two approved English-only originals; no translated HTML pages.
        url: `${baseUrl}/printables/turkey-50/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/snowflake-60/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        // English-only alphabet collection; no translated alternates.
        url: `${baseUrl}/alphabet-dot-to-dot/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/connect-the-dots-1-to-100/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/tufted-owl-study-207/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/hilltop-observatory-202/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/skip-counting-dot-to-dot/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/elephant-100/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/hot-air-balloon-100/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/seahorse-100/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/hummingbird-120/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/shark-140/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {

        url: `${baseUrl}/printables/flamingo-150/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/chameleon-160/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/cactus-160/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/swan-90/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        url: `${baseUrl}/printables/maple-leaf-90/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }, {
        // English-only original: no language alternatives until translations exist.
        url: `${baseUrl}/printables/mountain-landscape-120/`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }];
}
