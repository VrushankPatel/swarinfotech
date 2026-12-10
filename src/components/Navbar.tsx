import { useState } from 'react';
import type { Theme } from '@/hooks/useTheme';
import { UI_CONFIG } from '@/config/uiConfig';
import { Link, useRouter } from '@/router';
import { BrandLogo } from '@/components/BrandLogo';

interface NavbarProps {
  companyName: string;
  openRolesCount: number;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Navbar({ companyName, openRolesCount, theme, onToggleTheme }: NavbarProps) {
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
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            )}
          </button>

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
