import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function readSiteContent() {
  const contentPath = path.resolve(__dirname, 'content/siteContent.json');
  return JSON.parse(fs.readFileSync(contentPath, 'utf8'));
}

function renderJsonLdTags(schemas: unknown[]): string {
  return schemas
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n    ');
}

function parseAddress(locationLines: string[] = []) {
  const street = locationLines.length > 1 ? locationLines.slice(1, -1).join(', ') : locationLines[0] ?? '';
  const lastLine = locationLines[locationLines.length - 1] ?? '';
  const postalMatch = lastLine.match(/\b(\d{6})\b/);
  return {
    '@type': 'PostalAddress',
    streetAddress: street || lastLine,
    addressLocality: lastLine.split(',')[0]?.trim() || 'Bengaluru',
    postalCode: postalMatch?.[1] ?? undefined,
    addressCountry: 'IN',
  };
}

function buildBaseSchemas(content: ReturnType<typeof readSiteContent>) {
  const company = content.company ?? {};
  const seo = content.seo ?? {};
  const canonical = (company.website ?? 'https://swarinfotech.com').replace(/\/+$/, '');
  const address = parseAddress(company.location);

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${canonical}/#organization`,
    name: company.name ?? 'Swar Infotech',
    legalName: company.legalName ?? 'Swar Infotech Pvt. Ltd.',
    url: canonical,
    logo: `${canonical}/favicon.svg`,
    image: `${canonical}/og-image.svg`,
    description: seo.description ?? '',
    email: company.email ?? 'projects@swarinfotech.com',
    sameAs: company.linkedinUrl ? [company.linkedinUrl] : undefined,
    address,
    knowsAbout: seo.knowsAbout ?? [],
    areaServed: seo.areaServed ?? ['Worldwide'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Semiconductor & VLSI Engineering Services',
      itemListElement: (content.capabilities ?? []).map(
        (cap: { title: string; description: string }) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: cap.title,
            description: cap.description,
            provider: { '@id': `${canonical}/#organization` },
          },
        }),
      ),
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${canonical}/#website`,
    url: canonical,
    name: company.name ?? 'Swar Infotech',
    description: seo.description ?? '',
    publisher: { '@id': `${canonical}/#organization` },
  };

  return { canonical, organizationSchema, websiteSchema, address };
}

function buildBreadcrumbSchema(canonical: string, crumbs: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: `${canonical}${crumb.path}`,
    })),
  };
}

function applyRouteSeoToHtml(
  templateHtml: string,
  options: {
    title: string;
    description: string;
    canonicalUrl: string;
    jsonLd: unknown[];
    robots?: string;
  },
) {
  const safeTitle = escapeHtmlAttr(options.title);
  const safeDesc = escapeHtmlAttr(options.description);
  const safeUrl = escapeHtmlAttr(options.canonicalUrl);

  let html = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${safeUrl}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${safeUrl}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${safeDesc}" />`);

  if (options.robots) {
    html = html.replace(
      /<meta name="robots" content="[^"]*"\s*\/?>/,
      `<meta name="robots" content="${escapeHtmlAttr(options.robots)}" />`,
    );
  }

  html = html.replace(
    /(?:<script type="application\/ld\+json">[\s\S]*?<\/script>\s*)+/,
    `${renderJsonLdTags(options.jsonLd)}\n    `,
  );

  return html;
}

function seoAndStaticAssetsPlugin(): Plugin {
  return {
    name: 'seo-and-static-assets',
    transformIndexHtml(html) {
      const content = readSiteContent();
      const company = content.company ?? {};
      const seo = content.seo ?? {};
      const { canonical, organizationSchema, websiteSchema } = buildBaseSchemas(content);
      const title = escapeHtmlAttr(seo.title ?? 'Swar Infotech');
      const description = escapeHtmlAttr(seo.description ?? '');
      const keywords = escapeHtmlAttr(Array.isArray(seo.keywords) ? seo.keywords.join(', ') : '');
      const author = escapeHtmlAttr(company.legalName ?? 'Swar Infotech Pvt. Ltd.');
      const ogImage = escapeHtmlAttr(`${canonical}/og-image.svg`);
      const siteName = escapeHtmlAttr(company.name ?? 'Swar Infotech');
      const twitterHandle = escapeHtmlAttr(company.twitterHandle ?? '');

      const faqSchema =
        Array.isArray(content.faqs) && content.faqs.length > 0
          ? {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: content.faqs.map((faq: { question: string; answer: string }) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: faq.answer,
                },
              })),
            }
          : null;

      const schemas = faqSchema
        ? [organizationSchema, websiteSchema, faqSchema]
        : [organizationSchema, websiteSchema];

      const extraMeta = [
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${siteName}" />`,
        `<meta property="og:locale" content="en_IN" />`,
        `<meta property="og:url" content="${escapeHtmlAttr(canonical + '/')}" />`,
        `<meta property="og:title" content="${title}" />`,
        `<meta property="og:description" content="${description}" />`,
        `<meta property="og:image" content="${ogImage}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        twitterHandle ? `<meta name="twitter:site" content="${twitterHandle}" />` : '',
        `<meta name="twitter:title" content="${title}" />`,
        `<meta name="twitter:description" content="${description}" />`,
        `<meta name="twitter:image" content="${ogImage}" />`,
      ]
        .filter(Boolean)
        .join('\n    ');

      return html
        .replace('%SEO_TITLE%', title)
        .replace('%SEO_DESCRIPTION%', description)
        .replace('%SEO_KEYWORDS%', keywords)
        .replace('%SEO_AUTHOR%', author)
        .replace('%SEO_CANONICAL%', escapeHtmlAttr(`${canonical}/`))
        .replace('%SEO_META_EXTRA%', extraMeta)
        .replace('%SEO_JSON_LD%', renderJsonLdTags(schemas));
    },
    writeBundle(options) {
      const outDir = options.dir ? path.resolve(options.dir) : path.resolve(__dirname, 'dist');
      const content = readSiteContent();
      const company = content.company ?? {};
      const { canonical, organizationSchema, websiteSchema, address } = buildBaseSchemas(content);
      const baseHtml = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const companyName = company.name ?? 'Swar Infotech';

      const openRoles = (content.careers ?? []).filter(
        (role: { status?: string }) => role.status !== 'closed',
      );
      const publishedPosts = (content.blog ?? []).filter(
        (post: { status?: string }) => post.status !== 'draft',
      );

      const routePages: Array<{
        file: string;
        title: string;
        description: string;
        canonicalUrl: string;
        jsonLd: unknown[];
        robots?: string;
      }> = [
        {
          file: 'team/index.html',
          title: `Leadership & Engineering Team | ${companyName}`,
          description: content.teamIntro?.subtitle ?? '',
          canonicalUrl: `${canonical}/team`,
          jsonLd: [
            organizationSchema,
            buildBreadcrumbSchema(canonical, [
              { name: 'Home', path: '/' },
              { name: 'Team', path: '/team' },
            ]),
          ],
        },
        {
          file: 'careers/index.html',
          title: `VLSI & Semiconductor Careers | ${companyName} Bangalore`,
          description: content.careersIntro?.subtitle ?? '',
          canonicalUrl: `${canonical}/careers`,
          jsonLd: [
            organizationSchema,
            buildBreadcrumbSchema(canonical, [
              { name: 'Home', path: '/' },
              { name: 'Careers', path: '/careers' },
            ]),
            ...openRoles.map(
              (role: { title: string; summary: string; department: string }) => ({
                '@context': 'https://schema.org',
                '@type': 'JobPosting',
                title: role.title,
                description: role.summary,
                employmentType: 'FULL_TIME',
                hiringOrganization: {
                  '@type': 'Organization',
                  name: company.legalName ?? companyName,
                  sameAs: canonical,
                },
                jobLocation: {
                  '@type': 'Place',
                  address,
                },
                industry: 'Semiconductors / VLSI',
                occupationalCategory: role.department,
              }),
            ),
          ],
        },
        {
          file: 'blog/index.html',
          title: `VLSI & Semiconductor Engineering Blog | ${companyName}`,
          description: content.blogIntro?.subtitle ?? '',
          canonicalUrl: `${canonical}/blog`,
          jsonLd: [
            organizationSchema,
            websiteSchema,
            buildBreadcrumbSchema(canonical, [
              { name: 'Home', path: '/' },
              { name: 'Blog', path: '/blog' },
            ]),
          ],
        },
        ...publishedPosts.map(
          (post: {
            slug: string;
            title: string;
            excerpt: string;
            author: string;
            date: string;
            updatedAt?: string;
            category: string;
          }) => ({
            file: `blog/${post.slug}/index.html`,
            title: `${post.title} | ${companyName} Blog`,
            description: post.excerpt,
            canonicalUrl: `${canonical}/blog/${post.slug}`,
            jsonLd: [
              organizationSchema,
              buildBreadcrumbSchema(canonical, [
                { name: 'Home', path: '/' },
                { name: 'Blog', path: '/blog' },
                { name: post.title, path: `/blog/${post.slug}` },
              ]),
              {
                '@context': 'https://schema.org',
                '@type': 'Article',
                headline: post.title,
                description: post.excerpt,
                datePublished: post.date,
                dateModified: post.updatedAt ?? post.date,
                author: {
                  '@type': 'Person',
                  name: post.author,
                },
                publisher: { '@id': `${canonical}/#organization` },
                articleSection: post.category,
                mainEntityOfPage: `${canonical}/blog/${post.slug}`,
              },
            ],
          }),
        ),
        {
          file: '404.html',
          title: `404 — Page Not Found | ${companyName}`,
          description: 'The requested page could not be found.',
          canonicalUrl: `${canonical}/`,
          robots: 'noindex, nofollow',
          jsonLd: [organizationSchema],
        },
      ];

      for (const page of routePages) {
        const targetPath = path.join(outDir, page.file);
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.writeFileSync(targetPath, applyRouteSeoToHtml(baseHtml, page), 'utf8');
      }

      const routes: Array<{
        loc: string;
        lastmod?: string;
        priority: string;
        changefreq: string;
      }> = [
        { loc: `${canonical}/`, priority: '1.0', changefreq: 'weekly' },
        { loc: `${canonical}/team`, priority: '0.8', changefreq: 'monthly' },
        { loc: `${canonical}/careers`, priority: '0.9', changefreq: 'weekly' },
        { loc: `${canonical}/blog`, priority: '0.9', changefreq: 'weekly' },
        ...publishedPosts.map((post: { slug: string; date: string; updatedAt?: string }) => ({
          loc: `${canonical}/blog/${post.slug}`,
          lastmod: post.updatedAt ?? post.date,
          priority: '0.7',
          changefreq: 'monthly',
        })),
      ];

      const robotsTxt = [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${canonical}/sitemap.xml`,
        '',
      ].join('\n');

      const sitemapXml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...routes.map((route) =>
          [
            '  <url>',
            `    <loc>${route.loc}</loc>`,
            route.lastmod ? `    <lastmod>${route.lastmod}</lastmod>` : null,
            `    <changefreq>${route.changefreq}</changefreq>`,
            `    <priority>${route.priority}</priority>`,
            '  </url>',
          ]
            .filter(Boolean)
            .join('\n'),
        ),
        '</urlset>',
        '',
      ].join('\n');

      fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt, 'utf8');
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), seoAndStaticAssetsPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@content': path.resolve(__dirname, 'content'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
