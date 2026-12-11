import type { CSSProperties } from 'react';
import type { ProcessStep, SectionIntro } from '@/types/content';
import { Reveal } from '@/components/Reveal';
import { AsicLifecycleDiagram } from '@/components/AsicLifecycleDiagram';

interface ProcessSectionProps {
  intro: SectionIntro;
  steps: ProcessStep[];
}

export function ProcessSection({ intro, steps }: ProcessSectionProps) {
  const flowStyle = {
    '--flow-steps': steps.length,
  } as CSSProperties;

  return (
    <section id="process" className="section section--tinted">
      <div className="container">
        <Reveal className="cap-header cap-header--compact">
          <div>
            <div className="eyebrow">02 / Process Flow</div>
            <h2 className="section-title">{intro.title}</h2>
          </div>
          <div>
            <p className="section-sub">{intro.subtitle}</p>
          </div>
        </Reveal>

        <Reveal className="lifecycle-wrap">
          <AsicLifecycleDiagram />
        </Reveal>

        <Reveal className="flow-ref-header">
          <span className="flow-ref-label mono">Stage Deliverables &amp; EDA Toolchain</span>
        </Reveal>

        <Reveal className="flow-container" style={flowStyle}>
          {steps.map((step, index) => (
            <div key={step.title} className="flow-step">
              <span className="step-num mono">{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              {step.deliverable && <div className="flow-deliverable">{step.deliverable}</div>}
              {step.tools && <div className="flow-tools">{step.tools}</div>}
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
