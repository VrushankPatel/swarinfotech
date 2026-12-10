import type { SiteContent, TeamMember } from '@/types/content';
import { usePageSeo } from '@/hooks/usePageSeo';
import { Link } from '@/router';
import { Reveal } from '@/components/Reveal';

interface TeamPageProps {
  content: SiteContent;
  onConnectLeader: (member: TeamMember) => void;
}

export function TeamPage({ content, onConnectLeader }: TeamPageProps) {
  const canonicalBase = content.company.website.replace(/\/+$/, '');

  usePageSeo({
    title: `Leadership & Engineering Team | ${content.company.name}`,
    description: content.teamIntro.subtitle,
    canonicalUrl: `${canonicalBase}/team`,
  });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow">Leadership &amp; Engineering</div>
          <h1 className="page-title">{content.teamIntro.title}</h1>
          <p className="section-sub">{content.teamIntro.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="team-grid">
            {content.team.map((member) => (
              <article key={member.name} className="team-card">
                <div className="team-role">{member.role}</div>
                <h2 className="team-name">{member.name}</h2>
                <div className="team-meta">
                  <span>{member.experience}</span>
                  <span>·</span>
                  <span>{member.focus}</span>
                </div>
                <p className="team-bio">{member.bio}</p>
                {member.linkedin ? (
                  <a
                    href={member.linkedin}
                    className="team-link"
                    target="_blank"
                    rel="noreferrer"
                  >
                    LINKEDIN →
                  </a>
                ) : (
                  <Link
                    to="/#contact"
                    className="team-link"
                    onClick={() => onConnectLeader(member)}
                  >
                    CONNECT →
                  </Link>
                )}
              </article>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="cap-header cap-header--compact">
            <div>
              <div className="eyebrow">Engineering Culture</div>
              <h2 className="section-title">{content.teamIntro.cultureTitle}</h2>
            </div>
            <div className="page-cta-inline">
              <Link to="/careers" className="btn btn-primary">
                View Open Roles →
              </Link>
              <Link to="/#contact" className="btn btn-secondary">
                Engage Leadership
              </Link>
            </div>
          </Reveal>

          <Reveal className="engagement-grid">
            {content.teamIntro.culturePillars.map((pillar, index) => (
              <div key={pillar.title} className="engagement-card">
                <span className="engagement-code">PILLAR_{String(index + 1).padStart(2, '0')}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
