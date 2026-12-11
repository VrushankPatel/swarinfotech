import type { ApproachItem, EngagementModel, MatrixRow, SectionIntro } from '@/types/content';
import { Reveal } from '@/components/Reveal';

interface ApproachSectionProps {
  intro: SectionIntro;
  items: ApproachItem[];
  matrix: MatrixRow[];
  engagementModels: EngagementModel[];
}

export function ApproachSection({
  intro,
  items,
  matrix,
  engagementModels,
}: ApproachSectionProps) {
  return (
    <section id="why" className="section">
      <div className="container">
        <div className="why-grid">
          <Reveal>
            <div className="eyebrow">03 / Approach</div>
            <h2 className="section-title">{intro.title}</h2>
            <p className="section-sub section-sub--spaced">{intro.subtitle}</p>

            <div className="why-list">
              {items.map((reason, index) => (
                <div key={reason.title} className="why-item">
                  <div className="why-num">{String(index + 1).padStart(2, '0')}</div>
                  <div className="why-content">
                    <h3>{reason.title}</h3>
                    <p>{reason.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="stats-panel">
            <div className="stats-title">Technical Coverage</div>
            {matrix.map((row) => (
              <div key={row.area} className="stat-row">
                <span className="stat-label">{row.area}</span>
                <span className="stat-val">{row.scope}</span>
              </div>
            ))}
          </Reveal>
        </div>

        <Reveal className="engagement-block">
          <div className="engagement-header">Engagement Models</div>
          <div className="engagement-grid">
            {engagementModels.map((model, index) => (
              <div key={model.title} className="engagement-card">
                <span className="engagement-code">{String(index + 1).padStart(2, '0')}</span>
                <h3>{model.title}</h3>
                <p>{model.description}</p>
                {model.bestFor && <div className="engagement-fit">{model.bestFor}</div>}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
