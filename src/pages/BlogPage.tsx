import { useMemo, useState } from 'react';
import type { SiteContent } from '@/types/content';
import { usePageSeo } from '@/hooks/usePageSeo';
import { Link } from '@/router';
import { Reveal } from '@/components/Reveal';

interface BlogPageProps {
  content: SiteContent;
  slug?: string;
}

export function BlogPage({ content, slug }: BlogPageProps) {
  const canonicalBase = content.company.website.replace(/\/+$/, '');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const activePost = useMemo(
    () => (slug ? content.blog.find((post) => post.slug === slug) : undefined),
    [content.blog, slug],
  );

  usePageSeo(
    activePost
      ? {
          title: `${activePost.title} | ${content.company.name} Blog`,
          description: activePost.excerpt,
          canonicalUrl: `${canonicalBase}/blog/${activePost.slug}`,
        }
      : {
          title: `VLSI & Semiconductor Engineering Blog | ${content.company.name}`,
          description: content.blogIntro.subtitle,
          canonicalUrl: `${canonicalBase}/blog`,
        },
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(content.blog.map((p) => p.category)));
    return ['All', ...unique];
  }, [content.blog]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'All') return content.blog;
    return content.blog.filter((post) => post.category === selectedCategory);
  }, [content.blog, selectedCategory]);

  if (slug && !activePost) {
    return (
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">Engineering Blog</div>
          <h1 className="page-title">Article not found.</h1>
          <p className="section-sub">The requested engineering note could not be found.</p>
          <div style={{ marginTop: 32 }}>
            <Link to="/blog" className="btn btn-primary">
              ← Back to All Articles
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (activePost) {
    return (
      <article>
        <section className="page-hero">
          <div className="container">
            <div className="blog-breadcrumb">
              <Link to="/blog" className="team-link">
                ← ALL ARTICLES
              </Link>
              <span className="blog-category">{activePost.category}</span>
            </div>
            <h1 className="page-title page-title--article">{activePost.title}</h1>
            <div className="blog-article-meta">
              <span>{activePost.author}</span>
              <span>·</span>
              <time dateTime={activePost.date}>{activePost.date}</time>
              <span>·</span>
              <span>{activePost.readTime}</span>
            </div>
          </div>
        </section>

        <section className="section section--no-border">
          <div className="container">
            <div className="blog-article-body">
              <p className="blog-lead">{activePost.excerpt}</p>
              {activePost.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}

              <div className="blog-article-cta">
                <div>
                  <h3>Need help with {activePost.category.toLowerCase()} on your tape-out?</h3>
                  <p>Talk directly with our Bangalore engineering leads.</p>
                </div>
                <Link to="/#contact" className="btn btn-primary">
                  Start a Conversation →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </article>
    );
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">Engineering Blog</div>
          <h1 className="page-title">{content.blogIntro.title}</h1>
          <p className="section-sub">{content.blogIntro.subtitle}</p>
        </div>
      </section>

      <section className="section section--no-border">
        <div className="container">
          {content.blog.length > 0 && (
            <div className="filter-bar" role="tablist" aria-label="Filter articles by topic">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`filter-pill${selectedCategory === cat ? ' filter-pill--active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {filteredPosts.length === 0 ? (
            <Reveal>
              <p className="careers-empty">No articles published yet.</p>
            </Reveal>
          ) : (
            <Reveal className="blog-grid">
              {filteredPosts.map((post) => (
                <article key={post.slug} className="blog-card">
                  <div className="career-meta">
                    <span>{post.category}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2 className="blog-card-title">
                    <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="blog-card-excerpt">{post.excerpt}</p>
                  <div className="career-footer">
                    <span className="career-location">
                      {post.author} · {post.date}
                    </span>
                    <Link to={`/blog/${post.slug}`} className="team-link">
                      READ ARTICLE →
                    </Link>
                  </div>
                </article>
              ))}
            </Reveal>
          )}
        </div>
      </section>
    </>
  );
}
