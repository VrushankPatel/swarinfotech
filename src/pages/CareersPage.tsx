import { useEffect, useMemo, useRef, useState } from 'react';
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
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  usePageSeo({
    title: `VLSI & Semiconductor Careers | ${content.company.name} Bangalore`,
    description: content.careersIntro.subtitle,
    canonicalUrl: `${canonicalBase}/careers`,
  });

  const openRoles = useMemo(
    () => content.careers.filter((role) => role.status !== 'closed'),
    [content.careers],
  );

  const filterOptions = useMemo(() => {
    const categories = Array.from(
      new Set(openRoles.map((r) => r.category).filter(Boolean) as string[]),
    );
    const departments = Array.from(new Set(openRoles.map((r) => r.department)));
    const labels = categories.length > 1 ? categories : departments;
    return ['All', ...labels];
  }, [openRoles]);

  const filteredRoles = useMemo(() => {
    if (selectedFilter === 'All') return openRoles;
    return openRoles.filter(
      (role) => role.category === selectedFilter || role.department === selectedFilter,
    );
  }, [openRoles, selectedFilter]);

  const talentEmail = content.careersIntro.talentEmail;

  const buildMailto = (subject: string) =>
    `mailto:${talentEmail}?subject=${encodeURIComponent(subject)}`;

  const defaultSubject = `Application — ${content.company.name} VLSI Engineering`;
  const modalSubject = activeRole
    ? `Application: ${activeRole.title} (${activeRole.department})`
    : defaultSubject;

  const closeModal = () => {
    setActiveRole(null);
    window.requestAnimationFrame(() => {
      openerRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!activeRole) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key === 'Tab' && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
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
              {openRoles.length} OPEN {openRoles.length === 1 ? 'POSITION' : 'POSITIONS'}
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
          <Reveal className="cap-header cap-header--compact">
            <div>
              <div className="eyebrow">Vacancies</div>
              <h2 className="section-title">Open Roles.</h2>
            </div>
            <p className="section-sub">
              Explore our active openings across our Bengaluru engineering pods.
            </p>
          </Reveal>

          {openRoles.length > 0 && (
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
                <article key={role.id} className="career-card career-card--compact">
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
                      className="team-link career-view-btn career-card-stretch"
                      aria-label={`View details for ${role.title}`}
                      onClick={(e) => {
                        openerRef.current = e.currentTarget;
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

      <section className="section section--tinted section--no-border">
        <div className="container">
          <Reveal className="cap-header cap-header--compact">
            <div>
              <div className="eyebrow">Life &amp; Work</div>
              <h2 className="section-title">Why work with us.</h2>
            </div>
            <p className="section-sub">
              What you can expect when you join our engineering teams in Bengaluru.
            </p>
          </Reveal>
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
          onClick={closeModal}
        >
          <div
            ref={modalRef}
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
                ref={closeButtonRef}
                type="button"
                className="modal-close"
                aria-label="Close role details"
                onClick={closeModal}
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
