import type { HeroContent } from '@/types/content';
import { UI_CONFIG } from '@/config/uiConfig';
import { Link } from '@/router';
import { SchematicVisual } from '@/components/SchematicVisual';

interface HeroSectionProps {
  hero: HeroContent;
}

export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section id="top" className="hero">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-content">
            <div className="eyebrow">{hero.eyebrow}</div>
            <h1>
              {hero.headingBefore} <span>{hero.headingHighlight}</span>
              <br />
              {hero.headingAfter}
            </h1>
            <p>{hero.summary}</p>
            <div className="hero-actions">
              <Link to={UI_CONFIG.heroCtas.primary.to} className="btn btn-primary">
                {UI_CONFIG.heroCtas.primary.label}
              </Link>
              <Link to={UI_CONFIG.heroCtas.secondary.to} className="btn btn-secondary">
                {UI_CONFIG.heroCtas.secondary.label}
              </Link>
            </div>

            <div className="hero-meta">
              {hero.stats.map((stat) => (
                <div key={stat.label} className="hero-meta-item">
                  <div className="val">{stat.value}</div>
                  <div className="lbl">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <SchematicVisual />
        </div>
      </div>
    </section>
  );
}
