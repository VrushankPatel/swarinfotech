import { Fragment, useEffect, useState, type FormEvent } from 'react';
import type { CompanyInfo, ContactContent } from '@/types/content';
import { UI_CONFIG } from '@/config/uiConfig';
import { Reveal } from '@/components/Reveal';

export interface ContactPrefill {
  inquiryType?: string;
  details?: string;
  nonce: number;
}

interface ContactSectionProps {
  company: CompanyInfo;
  contact: ContactContent;
  prefill?: ContactPrefill;
}

interface FormValues {
  fullName: string;
  workEmail: string;
  company: string;
  phone: string;
  targetNode: string;
  projectDetails: string;
  website: string; // honeypot
}

const INITIAL_VALUES: FormValues = {
  fullName: '',
  workEmail: '',
  company: '',
  phone: '',
  targetNode: '',
  projectDetails: '',
  website: '',
};

function isFreeEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split('@')[1];
  if (!domain) return false;
  return UI_CONFIG.freeEmailDomains.includes(domain);
}

export function ContactSection({ company, contact, prefill }: ContactSectionProps) {
  const [inquiryType, setInquiryType] = useState(UI_CONFIG.inquiryOptions[0]);
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'draft_ready' | 'success' | 'error'>(
    'idle',
  );

  useEffect(() => {
    if (!prefill) return;
    if (prefill.inquiryType) setInquiryType(prefill.inquiryType);
    if (prefill.details) {
      setValues((prev) => ({ ...prev, projectDetails: prefill.details ?? '' }));
    }
    setStatus('idle');
  }, [prefill]);

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (status !== 'idle') setStatus('idle');
  };

  const buildMailtoHref = (topic: string, data: FormValues) => {
    const subject = `Project Inquiry: ${topic}${data.company ? ` (${data.company})` : ''}`;
    const body = [
      `Name: ${data.fullName}`,
      `Work Email: ${data.workEmail}`,
      data.company ? `Company: ${data.company}` : '',
      data.phone ? `Phone: ${data.phone}` : '',
      data.targetNode ? `Target Node / Stage: ${data.targetNode}` : '',
      `Engagement Topic: ${topic}`,
      '',
      data.projectDetails,
    ]
      .filter(Boolean)
      .join('\n');

    return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (values.website.trim() !== '') {
      return;
    }

    const endpoint = contact.submitEndpoint?.trim();
    if (!endpoint) {
      const mailtoHref = buildMailtoHref(inquiryType, values);
      setStatus('draft_ready');
      window.location.href = mailtoHref;
      return;
    }

    setStatus('submitting');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ inquiryType, ...values }),
      });
      if (!response.ok) throw new Error('Submission failed');
      setStatus('success');
      setValues(INITIAL_VALUES);
    } catch {
      setStatus('error');
    }
  };

  const showFreeEmailHint = isFreeEmail(values.workEmail);
  const currentMailtoHref = buildMailtoHref(inquiryType, values);

  return (
    <section id="contact" className="section section--no-border">
      <div className="container">
        <div className="contact-grid">
          <Reveal>
            <div className="eyebrow">05 / Contact</div>
            <h2 className="section-title">{contact.title}</h2>
            <p className="section-sub section-sub--spaced">{contact.subtitle}</p>

            <div className="contact-info">
              <div className="info-block">
                <h3>Location</h3>
                <address className="info-address">
                  {company.location.map((line, index) => (
                    <Fragment key={line}>
                      {index > 0 && <br />}
                      {line}
                    </Fragment>
                  ))}
                </address>
              </div>
              <div className="info-block">
                <h3>Email</h3>
                <p>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </p>
              </div>
              <div className="info-block">
                <h3>Phone</h3>
                <p>
                  <a href={`tel:${company.phone.replace(/\s+/g, '')}`}>{company.phone}</a>
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <form className="form" id="contactForm" onSubmit={handleSubmit}>
              <div className="honeypot-field" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-inquiryType">
                  Service / Engagement Topic
                </label>
                <select
                  id="contact-inquiryType"
                  className="form-select"
                  value={inquiryType}
                  onChange={(e) => {
                    setInquiryType(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                >
                  {UI_CONFIG.inquiryOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-fullName">
                    Full Name
                  </label>
                  <input
                    id="contact-fullName"
                    type="text"
                    className="form-input"
                    autoComplete="name"
                    placeholder="Priya Sharma"
                    required
                    value={values.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-workEmail">
                    Work Email
                  </label>
                  <input
                    id="contact-workEmail"
                    type="email"
                    className="form-input"
                    autoComplete="email"
                    placeholder="name@company.com"
                    required
                    value={values.workEmail}
                    onChange={(e) => handleChange('workEmail', e.target.value)}
                  />
                  {showFreeEmailHint && (
                    <p className="form-hint">
                      Note: Using a corporate email helps us route your NDA and program scope faster.
                    </p>
                  )}
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-company">
                    Company
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    className="form-input"
                    autoComplete="organization"
                    placeholder="Acme Silicon Inc."
                    value={values.company}
                    onChange={(e) => handleChange('company', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-phone">
                    Phone (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    className="form-input"
                    autoComplete="tel"
                    placeholder="+91 98..."
                    value={values.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-targetNode">
                  Target Node or Stage (Optional)
                </label>
                <input
                  id="contact-targetNode"
                  type="text"
                  className="form-input"
                  placeholder="e.g., 5nm FinFET, RTL freeze, P&R signoff"
                  value={values.targetNode}
                  onChange={(e) => handleChange('targetNode', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-projectDetails">
                  Project Details
                </label>
                <textarea
                  id="contact-projectDetails"
                  className="form-textarea"
                  placeholder="Briefly describe your chip scope, EDA flow, and target timeline..."
                  required
                  value={values.projectDetails}
                  onChange={(e) => handleChange('projectDetails', e.target.value)}
                />
              </div>

              <p className="form-nda-note">{contact.ndaNote}</p>

              <button
                type="submit"
                className="btn btn-primary form-submit"
                disabled={status === 'submitting'}
              >
                {status === 'submitting'
                  ? 'Sending...'
                  : contact.submitEndpoint?.trim()
                    ? 'Send Message →'
                    : 'Prepare Email Inquiry →'}
              </button>

              {status === 'draft_ready' && (
                <div className="form-status-box" role="status">
                  <p className="form-status">
                    Opening your default mail app with this pre-filled draft. Your form details remain below if you want to edit or resend.
                  </p>
                  <a href={currentMailtoHref} className="btn btn-secondary">
                    Open Email Draft →
                  </a>
                </div>
              )}

              {status === 'success' && (
                <div className="form-status-box" role="status">
                  <p className="form-status">{contact.successMessage}</p>
                </div>
              )}

              {status === 'error' && (
                <div className="form-status-box" role="alert">
                  <p className="form-status form-status--error">{contact.errorMessage}</p>
                  <a href={currentMailtoHref} className="btn btn-secondary">
                    Send via Email Draft →
                  </a>
                </div>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
