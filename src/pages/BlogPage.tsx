import { useMemo, useState } from 'react';
import type { BlogContentBlock, SiteContent } from '@/types/content';
import { usePageSeo } from '@/hooks/usePageSeo';
import { Link } from '@/router';
import { Reveal } from '@/components/Reveal';

interface BlogPageProps {
  content: SiteContent;
  slug?: string;
}

function renderContentBlock(block: BlogContentBlock, index: number) {
  if (typeof block === 'string') {
    return <p key={index}>{block}</p>;
  }
  if (block.type === 'heading') {
    return (
      <h2 key={index} className="blog-subheading">
        {block.text}
      </h2>
    );
  }
  if (block.type === 'list') {
    return (
      <ul key={index} className="role-responsibilities blog-list">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  if (block.type === 'code') {
    return (
      <pre key={index} className="blog-code" aria-label={block.language ? `${block.language} code snippet` : 'Code snippet'}>
        <code>{block.code}</code>
      </pre>
    );
  }
  return null;
}

export function BlogPage({ content, slug }: BlogPageProps) {
  const canonicalBase = content.company.website.replace(/\/+$/, '');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const publishedPosts = useMemo(
    () => content.blog.filter((post) => post.status !== 'draft'),
    [content.blog],
  );

  const activePost = useMemo(
    () => (slug ? publishedPosts.find((post) => post.slug === slug) : undefined),
    [publishedPosts, slug],
  );

  const relatedPosts = useMemo(() => {
    if (!activePost) return [];
    return publishedPosts.filter((post) => post.slug !== activePost.slug).slice(0, 2);
  }, [activePost, publishedPosts]);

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
    const unique = Array.from(new Set(publishedPosts.map((p) => p.category)));
    return ['All', ...unique];
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'All') return publishedPosts;
    return publishedPosts.filter((post) => post.category === selectedCategory);
  }, [publishedPosts, selectedCategory]);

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
              <span>
                Published <time dateTime={activePost.date}>{activePost.date}</time>
              </span>
              {activePost.updatedAt && activePost.updatedAt !== activePost.date && (
                <>
                  <span>·</span>
                  <span>
                    Updated <time dateTime={activePost.updatedAt}>{activePost.updatedAt}</time>
                  </span>
                </>
              )}
              <span>·</span>
              <span>{activePost.readTime}</span>
            </div>
          </div>
        </section>

        <section className="section section--no-border">
          <div className="container">
            <div className="blog-article-body">
              <p className="blog-lead">{activePost.excerpt}</p>
              {activePost.content.map((block, idx) => renderContentBlock(block, idx))}

              {activePost.tags && activePost.tags.length > 0 && (
                <div className="career-tags">
                  {activePost.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="blog-article-cta">
                <div>
                  <h3>Need help with {activePost.category} on your tape-out?</h3>
                  <p>Talk directly with our Bangalore engineering leads.</p>
                </div>
                <Link to="/#contact" className="btn btn-primary">
                  Start a Conversation →
                </Link>
              </div>
            </div>

            {relatedPosts.length > 0 && (
              <div className="related-posts">
                <div className="engagement-header">Related Engineering Notes</div>
                <div className="careers-grid">
                  {relatedPosts.map((post) => (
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
                        <span className="career-location">{post.date}</span>
                        <Link to={`/blog/${post.slug}`} className="team-link">
                          READ ARTICLE →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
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
          {publishedPosts.length > 0 && (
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
