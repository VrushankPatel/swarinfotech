import { useState } from 'react';
import { UI_CONFIG } from '@/config/uiConfig';
import { Link, useRouter } from '@/router';
import { BrandLogo } from '@/components/BrandLogo';

interface NavbarProps {
  companyName: string;
  openRolesCount: number;
}

export function Navbar({ companyName, openRolesCount }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useRouter();

  const closeMenu = () => setMenuOpen(false);

  const isLinkActive = (to: string) => {
    if (to.startsWith('/#')) return false;
    return pathname === to || (to === '/blog' && pathname.startsWith('/blog/'));
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <BrandLogo name={companyName} />

        <nav className="nav-links" aria-label="Primary">
          {UI_CONFIG.navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={isLinkActive(link.to) ? 'nav-link--active' : undefined}
            >
              {link.label}
              {link.showCountBadge && openRolesCount > 0 && (
                <span className="nav-badge">{openRolesCount}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <Link to={UI_CONFIG.navCta.to} className="btn btn-primary nav-cta">
            {UI_CONFIG.navCta.label}
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav-drawer" className="mobile-drawer" aria-label="Mobile Navigation">
          <div className="container mobile-drawer-inner">
            {UI_CONFIG.navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className={isLinkActive(link.to) ? 'nav-link--active' : undefined}
                onClick={closeMenu}
              >
                <span>{link.label}</span>
                {link.showCountBadge && openRolesCount > 0 && (
                  <span className="nav-badge">{openRolesCount}</span>
                )}
              </Link>
            ))}
            <Link to={UI_CONFIG.navCta.to} className="btn btn-primary mobile-drawer-cta" onClick={closeMenu}>
              {UI_CONFIG.navCta.label}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
