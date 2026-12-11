import type { SiteContent } from '@/types/content';
import { usePageSeo } from '@/hooks/usePageSeo';
import { HeroSection } from '@/components/HeroSection';
import { EcosystemStrip } from '@/components/EcosystemStrip';
import { CapabilitiesSection } from '@/components/CapabilitiesSection';
import { ProcessSection } from '@/components/ProcessSection';
import { ApproachSection } from '@/components/ApproachSection';
import { FaqSection } from '@/components/FaqSection';
import { ContactSection, type ContactPrefill } from '@/components/ContactSection';

interface HomePageProps {
  content: SiteContent;
  contactPrefill?: ContactPrefill;
}

export function HomePage({ content, contactPrefill }: HomePageProps) {
  const canonicalBase = content.company.website.replace(/\/+$/, '');

  usePageSeo({
    title: content.seo.title,
    description: content.seo.description,
    canonicalUrl: `${canonicalBase}/`,
  });

  return (
    <>
      <HeroSection hero={content.hero} />
      <EcosystemStrip ecosystem={content.ecosystem} />
      <CapabilitiesSection intro={content.capabilitiesIntro} capabilities={content.capabilities} />
      <ProcessSection intro={content.processIntro} steps={content.process} />
      <ApproachSection
        intro={content.approachIntro}
        items={content.approach}
        matrix={content.capabilityMatrix}
        engagementModels={content.engagementModels}
      />
      <FaqSection intro={content.faqsIntro} faqs={content.faqs} />
      <ContactSection
        company={content.company}
        contact={content.contact}
        prefill={contactPrefill}
      />
    </>
  );
}
