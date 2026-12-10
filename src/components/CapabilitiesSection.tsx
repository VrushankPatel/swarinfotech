import type { CapabilityItem, SectionIntro } from '@/types/content';
import { Reveal } from '@/components/Reveal';

interface CapabilitiesSectionProps {
  intro: SectionIntro;
  capabilities: CapabilityItem[];
}

export function CapabilitiesSection({ intro, capabilities }: CapabilitiesSectionProps) {
  return (
    <section id="capabilities" className="section">
      <div className="container">
        <Reveal className="cap-header">
          <div>
            <div className="eyebrow">01 / Capabilities</div>
            <h2 className="section-title">{intro.title}</h2>
          </div>
          <div>
            <p className="section-sub">{intro.subtitle}</p>
          </div>
        </Reveal>

        <Reveal className="cap-list">
          {capabilities.map((item, index) => (
            <div key={item.title} className="cap-item">
              <div className="cap-num">{String(index + 1).padStart(2, '0')}</div>
              <h3 className="cap-title">{item.title}</h3>
              <div className="cap-desc">{item.description}</div>
              <div className="cap-tags">
                {item.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
