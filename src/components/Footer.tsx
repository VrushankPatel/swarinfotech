import type { CompanyInfo } from '@/types/content';
import { Link } from '@/router';
import { BrandLogo } from '@/components/BrandLogo';
import { LinkedInIcon } from '@/components/LinkedInIcon';

interface FooterProps {
  company: CompanyInfo;
}

export function Footer({ company }: FooterProps) {
  const projectMailto = `mailto:${company.email}?subject=${encodeURIComponent(
    `Project Inquiry — ${company.name}`,
  )}`;

  return (
    <footer>
      <div className="container">
        <div className="foot-grid">
          <div>
            <BrandLogo name={company.name} className="foot-logo" />
            <p className="foot-tagline">{company.tagline}</p>
            {company.linkedinUrl && (
              <div className="foot-socials">
                <a
                  href={company.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="social-icon-btn"
                  aria-label={`${company.name} on LinkedIn`}
                  title="LinkedIn"
                >
                  <LinkedInIcon />
                </a>
              </div>
            )}
          </div>

          <div>
            <h4 className="foot-col-title">Services</h4>
            <div className="foot-col-links">
              <Link to="/#capabilities">SoC &amp; RTL Design</Link>
              <Link to="/#capabilities">UVM Verification</Link>
              <Link to="/#capabilities">DFT &amp; Physical Design</Link>
              <Link to="/#capabilities">Turnkey ASIC</Link>
            </div>
          </div>

          <div>
            <h4 className="foot-col-title">Company</h4>
            <div className="foot-col-links">
              <Link to="/#process">Process Flow</Link>
              <Link to="/#why">Approach</Link>
              <Link to="/team">Team</Link>
              <Link to="/careers">Careers</Link>
              <Link to="/blog">Blog</Link>
            </div>
          </div>

          <div>
            <h4 className="foot-col-title">Connect</h4>
            <div className="foot-col-links">
              <a href={projectMailto}>{company.email}</a>
              {company.linkedinUrl && (
                <a href={company.linkedinUrl} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="foot-bottom">
          <span>{company.copyright}</span>
          <span>{company.buildMeta}</span>
        </div>
      </div>
    </footer>
  );
}
