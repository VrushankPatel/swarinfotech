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

function buildJsonLd(content: ReturnType<typeof readSiteContent>) {
  const company = content.company ?? {};
  const seo = content.seo ?? {};
  const canonical = (company.website ?? 'https://swarinfotech.com').replace(/\/+$/, '');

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
    email: company.email ?? 'hello@swarinfotech.com',
    telephone: company.phone ?? '',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '4th Floor, Tower B, Electronic City Phase 1',
      addressLocality: 'Bengaluru',
      addressRegion: 'Karnataka',
      postalCode: '560100',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 12.8452,
      longitude: 77.6602,
    },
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

  return [organizationSchema, websiteSchema]
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n    ');
}

function seoAndStaticAssetsPlugin(): Plugin {
  return {
    name: 'seo-and-static-assets',
    transformIndexHtml(html) {
      const content = readSiteContent();
      const company = content.company ?? {};
      const seo = content.seo ?? {};
      const canonical = (company.website ?? 'https://swarinfotech.com').replace(/\/+$/, '');
      const title = escapeHtmlAttr(seo.title ?? 'Swar Infotech');
      const description = escapeHtmlAttr(seo.description ?? '');
      const keywords = escapeHtmlAttr(Array.isArray(seo.keywords) ? seo.keywords.join(', ') : '');
      const author = escapeHtmlAttr(company.legalName ?? 'Swar Infotech Pvt. Ltd.');
      const ogImage = escapeHtmlAttr(`${canonical}/og-image.svg`);
      const siteName = escapeHtmlAttr(company.name ?? 'Swar Infotech');
      const twitterHandle = escapeHtmlAttr(company.twitterHandle ?? '');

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
        .replace('%SEO_JSON_LD%', buildJsonLd(content));
    },
    writeBundle(options) {
      const outDir = options.dir ? path.resolve(options.dir) : path.resolve(__dirname, 'dist');
      const content = readSiteContent();
      const canonical = (content.company?.website ?? 'https://swarinfotech.com').replace(/\/+$/, '');
      const today = new Date().toISOString().slice(0, 10);

      const routes = [
        { loc: `${canonical}/`, priority: '1.0', changefreq: 'weekly' },
        { loc: `${canonical}/team`, priority: '0.8', changefreq: 'monthly' },
        { loc: `${canonical}/careers`, priority: '0.9', changefreq: 'weekly' },
        { loc: `${canonical}/blog`, priority: '0.9', changefreq: 'weekly' },
        ...(content.blog ?? []).map((post: { slug: string; date?: string }) => ({
          loc: `${canonical}/blog/${post.slug}`,
          lastmod: post.date ?? today,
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
            `    <lastmod>${route.lastmod ?? today}</lastmod>`,
            `    <changefreq>${route.changefreq}</changefreq>`,
            `    <priority>${route.priority}</priority>`,
            '  </url>',
          ].join('\n'),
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
