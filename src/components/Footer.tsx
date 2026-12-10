import type { CompanyInfo } from '@/types/content';
import { Link } from '@/router';
import { BrandLogo } from '@/components/BrandLogo';

interface FooterProps {
  company: CompanyInfo;
}

export function Footer({ company }: FooterProps) {
  return (
    <footer>
      <div className="container">
        <div className="foot-grid">
          <div>
            <BrandLogo name={company.name} className="foot-logo" />
            <p className="foot-tagline">{company.tagline}</p>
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
              <Link to="/#contact">Start a Project</Link>
              <a href={`mailto:${company.email}`}>Email Engineering</a>
              <a href={`tel:${company.phone.replace(/\s+/g, '')}`}>Call {company.phone}</a>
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
