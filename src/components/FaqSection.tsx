import type { FaqItem, SectionIntro } from '@/types/content';
import { Reveal } from '@/components/Reveal';

interface FaqSectionProps {
  intro: SectionIntro;
  faqs: FaqItem[];
}

export function FaqSection({ intro, faqs }: FaqSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section id="faq" className="section section--tinted">
      <div className="container">
        <Reveal className="cap-header cap-header--compact">
          <div>
            <div className="eyebrow">04 / FAQ</div>
            <h2 className="section-title">{intro.title}</h2>
          </div>
          <div>
            <p className="section-sub">{intro.subtitle}</p>
          </div>
        </Reveal>

        <Reveal className="faq-list">
          {faqs.map((faq, index) => (
            <details key={faq.question} className="faq-item" open={index === 0}>
              <summary className="faq-question">
                <span>{faq.question}</span>
                <span className="faq-icon" aria-hidden="true">+</span>
              </summary>
              <p className="faq-answer">{faq.answer}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
