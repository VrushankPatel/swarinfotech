import type { SiteContent } from '@/types/content';
import { usePageSeo } from '@/hooks/usePageSeo';
import { Link } from '@/router';

interface NotFoundPageProps {
  content: SiteContent;
}

export function NotFoundPage({ content }: NotFoundPageProps) {
  const canonicalBase = content.company.website.replace(/\/+$/, '');

  usePageSeo({
    title: `404 — Page Not Found | ${content.company.name}`,
    description: 'The requested page could not be found.',
    canonicalUrl: `${canonicalBase}/`,
  });

  return (
    <section className="page-hero">
      <div className="container">
        <div className="eyebrow">404</div>
        <h1 className="page-title">Page not found.</h1>
        <p className="section-sub">
          The route you requested does not exist or may have moved.
        </p>
        <div className="hero-actions" style={{ marginTop: 32 }}>
          <Link to="/" className="btn btn-primary">
            Back to Home →
          </Link>
          <Link to="/#contact" className="btn btn-secondary">
            Contact Engineering
          </Link>
        </div>
      </div>
    </section>
  );
}
