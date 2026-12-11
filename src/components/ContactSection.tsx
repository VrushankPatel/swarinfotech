import { Fragment } from 'react';
import type { CompanyInfo, ContactContent } from '@/types/content';
import { Reveal } from '@/components/Reveal';
import { LinkedInIcon } from '@/components/LinkedInIcon';

interface ContactSectionProps {
  company: CompanyInfo;
  contact: ContactContent;
}

export function ContactSection({ company, contact }: ContactSectionProps) {
  const projectMailto = `mailto:${company.email}?subject=${encodeURIComponent(
    `Project Inquiry — ${company.name}`,
  )}`;

  return (
    <section id="contact" className="section section--no-border">
      <div className="container">
        <div className="contact-grid">
          <Reveal>
            <div className="eyebrow">05 / Contact</div>
            <h2 className="section-title">{contact.title}</h2>
            <p className="section-sub section-sub--spaced">{contact.subtitle}</p>

            <div className="contact-info">
              <div className="info-block">
                <h3>Location</h3>
                <address className="info-address">
                  {company.location.map((line, index) => (
                    <Fragment key={line}>
                      {index > 0 && <br />}
                      {line}
                    </Fragment>
                  ))}
                </address>
              </div>
              <div className="info-block">
                <h3>Project Email</h3>
                <p>
                  <a href={projectMailto}>{company.email}</a>
                </p>
              </div>
              {company.linkedinUrl && (
                <div className="info-block">
                  <h3>Social</h3>
                  <a
                    href={company.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="social-btn"
                    aria-label={`${company.name} on LinkedIn`}
                  >
                    <LinkedInIcon />
                    <span>LinkedIn</span>
                  </a>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal className="contact-panel">
            <div className="stats-title">{contact.panelTitle}</div>
            <p className="contact-panel-desc">{contact.panelDescription}</p>

            <ul className="role-responsibilities contact-checklist">
              {contact.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <p className="form-nda-note">{contact.ndaNote}</p>

            <a href={projectMailto} className="btn btn-primary">
              {company.email} →
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
