/**
 * Single source of truth for brand, contact and SEO data used by the public
 * marketing pages. Update `SITE_URL` once the production domain is live —
 * canonical, Open Graph and structured data all read from it.
 */
export const SITE_URL = 'https://go-credit.co.th';

export const BRAND = {
    name: 'GO-CREDIT',
    legalName: 'GoAlong Co., Ltd.',
    phone: '085-608-3298',
    phoneIntl: '+66856083298',
    email: 'amnart.gl@gmail.com',
};

/**
 * Target search keywords for the Thai market. Keep this list aligned with the
 * copy on the landing page — meta keywords alone do not rank, the on-page
 * headings and body text do.
 */
export const KEYWORDS = [
    'โปรแกรมทวงหนี้',
    'ระบบเครดิตลูกค้า',
    'ระบบติดตามหนี้',
    'โปรแกรม AR',
    'โปรแกรมบริหารลูกหนี้',
    'ระบบอนุมัติเครดิต',
    'โปรแกรมบัญชีลูกหนี้',
    'Credit Control',
];

/**
 * Builds the JSON-LD graph for the landing page: the software product, the
 * publishing company and the FAQ block Google can render as rich results.
 *
 * @param {Array<{q: string, a: string}>} faqs - Questions shown on the page.
 * @returns {object} A schema.org `@graph` document.
 */
export function buildStructuredData(faqs) {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'SoftwareApplication',
                name: BRAND.name,
                applicationCategory: 'BusinessApplication',
                applicationSubCategory: 'Accounts Receivable / Credit Control',
                operatingSystem: 'Web',
                url: SITE_URL,
                inLanguage: 'th-TH',
                description:
                    'GO-CREDIT โปรแกรมทวงหนี้และระบบบริหารลูกหนี้ (AR) สำหรับธุรกิจไทย ครอบคลุมระบบเครดิตลูกค้า ระบบอนุมัติเครดิต ระบบติดตามหนี้ และ Credit Control ในระบบเดียว',
                keywords: KEYWORDS.join(', '),
                offers: {
                    '@type': 'Offer',
                    availability: 'https://schema.org/InStock',
                    priceSpecification: {
                        '@type': 'PriceSpecification',
                        description: 'ราคาตามขนาดธุรกิจ ติดต่อทีมงานเพื่อรับใบเสนอราคา',
                    },
                },
                provider: { '@id': `${SITE_URL}/#organization` },
            },
            {
                '@type': 'Organization',
                '@id': `${SITE_URL}/#organization`,
                name: BRAND.legalName,
                url: SITE_URL,
                email: BRAND.email,
                telephone: BRAND.phoneIntl,
                areaServed: 'TH',
                contactPoint: [
                    {
                        '@type': 'ContactPoint',
                        telephone: BRAND.phoneIntl,
                        email: BRAND.email,
                        contactType: 'sales',
                        availableLanguage: ['th', 'en'],
                    },
                ],
            },
            {
                '@type': 'FAQPage',
                mainEntity: faqs.map(({ q, a }) => ({
                    '@type': 'Question',
                    name: q,
                    acceptedAnswer: { '@type': 'Answer', text: a },
                })),
            },
        ],
    };
}
