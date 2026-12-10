import type { EcosystemItem } from '@/types/content';

interface EcosystemStripProps {
  ecosystem: EcosystemItem[];
}

export function EcosystemStrip({ ecosystem }: EcosystemStripProps) {
  return (
    <section className="ecosystem-strip" aria-label="Silicon Ecosystem and Toolflows">
      <div className="container">
        <div className="ecosystem-grid">
          {ecosystem.map((group) => (
            <div key={group.category} className="ecosystem-item">
              <div className="ecosystem-label">{group.category}</div>
              <div className="ecosystem-values">{group.items.join(' · ')}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
