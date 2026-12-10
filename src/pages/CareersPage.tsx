import { useEffect, useMemo, useState } from 'react';
import type { CareerRole, SiteContent } from '@/types/content';
import { usePageSeo } from '@/hooks/usePageSeo';
import { Reveal } from '@/components/Reveal';

interface CareersPageProps {
  content: SiteContent;
}

export function CareersPage({ content }: CareersPageProps) {
  const canonicalBase = content.company.website.replace(/\/+$/, '');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [activeRole, setActiveRole] = useState<CareerRole | null>(null);

  usePageSeo({
    title: `VLSI & Semiconductor Careers | ${content.company.name} Bangalore`,
    description: content.careersIntro.subtitle,
    canonicalUrl: `${canonicalBase}/careers`,
  });

  const filterOptions = useMemo(() => {
    const categories = Array.from(
      new Set(content.careers.map((r) => r.category).filter(Boolean) as string[]),
    );
    const departments = Array.from(new Set(content.careers.map((r) => r.department)));
    const labels = categories.length > 1 ? categories : departments;
    return ['All', ...labels];
  }, [content.careers]);

  const filteredRoles = useMemo(() => {
    if (selectedFilter === 'All') return content.careers;
    return content.careers.filter(
      (role) => role.category === selectedFilter || role.department === selectedFilter,
    );
  }, [content.careers, selectedFilter]);

  const talentEmail = content.careersIntro.talentEmail;

  const buildMailto = (subject: string) =>
    `mailto:${talentEmail}?subject=${encodeURIComponent(subject)}`;

  const defaultSubject = `Application — ${content.company.name} VLSI Engineering`;
  const modalSubject = activeRole
    ? `Application: ${activeRole.title} (${activeRole.department})`
    : defaultSubject;

  useEffect(() => {
    if (!activeRole) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveRole(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeRole]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">Careers</div>
          <h1 className="page-title">{content.careersIntro.title}</h1>
          <p className="section-sub">{content.careersIntro.subtitle}</p>
          <div className="page-status-bar">
            <span className="status-pill">
              <span className="status-dot" />
              {content.careersIntro.hiringStatus}
            </span>
            <span className="status-count">
              {content.careers.length} OPEN {content.careers.length === 1 ? 'POSITION' : 'POSITIONS'}
            </span>
          </div>

          <div className="talent-callout">
            <div>
              <div className="talent-callout-label">HOW TO APPLY // TALENT TEAM</div>
              <p className="talent-callout-text">{content.careersIntro.applyNote}</p>
            </div>
            <a href={buildMailto(defaultSubject)} className="btn btn-primary">
              {talentEmail} →
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {content.careers.length > 0 && (
            <div className="filter-bar" role="tablist" aria-label="Filter roles">
              {filterOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={selectedFilter === option}
                  className={`filter-pill${selectedFilter === option ? ' filter-pill--active' : ''}`}
                  onClick={() => setSelectedFilter(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {filteredRoles.length === 0 ? (
            <Reveal>
              <div className="empty-panel">
                <p className="careers-empty">{content.careersIntro.emptyMessage}</p>
                <a
                  href={buildMailto(defaultSubject)}
                  className="btn btn-primary"
                  style={{ marginTop: 16 }}
                >
                  Email {talentEmail} →
                </a>
              </div>
            </Reveal>
          ) : (
            <Reveal className="careers-grid">
              {filteredRoles.map((role) => (
                <article
                  key={role.id}
                  className="career-card career-card--compact"
                  onClick={() => setActiveRole(role)}
                >
                  <div className="career-meta">
                    <span>
                      {role.category ? `${role.category} · ${role.department}` : role.department}
                    </span>
                    <span>{role.experience}</span>
                  </div>
                  <h2 className="career-title">{role.title}</h2>
                  <div className="career-footer">
                    <span className="career-location">{role.location}</span>
                    <button
                      type="button"
                      className="team-link career-view-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveRole(role);
                      }}
                    >
                      VIEW MORE →
                    </button>
                  </div>
                </article>
              ))}
            </Reveal>
          )}
        </div>
      </section>

      <section className="section section--no-border">
        <div className="container">
          <Reveal className="engagement-header">// Why Engineers Join Swar Infotech</Reveal>
          <Reveal className="engagement-grid">
            {content.careersIntro.benefits.map((benefit, index) => (
              <div key={benefit.title} className="engagement-card">
                <span className="engagement-code">{String(index + 1).padStart(2, '0')}</span>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {activeRole && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setActiveRole(null)}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="role-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <div className="career-meta" style={{ justifyContent: 'flex-start', gap: 12 }}>
                  <span>
                    {activeRole.category
                      ? `${activeRole.category} · ${activeRole.department}`
                      : activeRole.department}
                  </span>
                  <span>·</span>
                  <span>{activeRole.experience}</span>
                </div>
                <h2 id="role-modal-title" className="modal-title">
                  {activeRole.title}
                </h2>
                <div className="career-location">{activeRole.location}</div>
              </div>
              <button
                type="button"
                className="modal-close"
                aria-label="Close role details"
                onClick={() => setActiveRole(null)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-summary">{activeRole.summary}</p>

              {activeRole.responsibilities.length > 0 && (
                <div className="modal-section">
                  <h3 className="modal-section-label">KEY RESPONSIBILITIES</h3>
                  <ul className="role-responsibilities">
                    {activeRole.responsibilities.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeRole.tags.length > 0 && (
                <div className="modal-section">
                  <h3 className="modal-section-label">TOOLS, NODES &amp; SKILLS</h3>
                  <div className="career-tags">
                    {activeRole.tags.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <div className="modal-apply-note">
                Send your resume referencing <strong>{activeRole.title}</strong> to{' '}
                <span className="mono">{talentEmail}</span>
              </div>
              <div>
                <a href={buildMailto(modalSubject)} className="btn btn-primary">
                  Email Talent Team →
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
