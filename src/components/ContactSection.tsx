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
  projectDetails: string;
}

const INITIAL_VALUES: FormValues = {
  fullName: '',
  workEmail: '',
  company: '',
  projectDetails: '',
};

export function ContactSection({ company, contact, prefill }: ContactSectionProps) {
  const [inquiryType, setInquiryType] = useState(UI_CONFIG.inquiryOptions[0]);
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const endpoint = contact.submitEndpoint?.trim();

    if (!endpoint) {
      setStatus('success');
      setValues(INITIAL_VALUES);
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

  return (
    <section id="contact" className="section section--no-border">
      <div className="container">
        <div className="contact-grid">
          <Reveal>
            <div className="eyebrow">04 / Contact</div>
            <h2 className="section-title">{contact.title}</h2>
            <p className="section-sub section-sub--spaced">{contact.subtitle}</p>

            <div className="contact-info">
              <div className="info-block">
                <h3>LOCATION</h3>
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
                <h3>EMAIL</h3>
                <p>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </p>
              </div>
              <div className="info-block">
                <h3>PHONE</h3>
                <p>
                  <a href={`tel:${company.phone.replace(/\s+/g, '')}`}>{company.phone}</a>
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <form className="form" id="contactForm" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-inquiryType">
                  ENGAGEMENT / TOPIC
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

              <div className="form-group">
                <label className="form-label" htmlFor="contact-fullName">
                  FULL NAME
                </label>
                <input
                  id="contact-fullName"
                  type="text"
                  className="form-input"
                  placeholder="Priya Sharma"
                  required
                  value={values.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-workEmail">
                  WORK EMAIL
                </label>
                <input
                  id="contact-workEmail"
                  type="email"
                  className="form-input"
                  placeholder="name@company.com"
                  required
                  value={values.workEmail}
                  onChange={(e) => handleChange('workEmail', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-company">
                  COMPANY
                </label>
                <input
                  id="contact-company"
                  type="text"
                  className="form-input"
                  placeholder="Acme Silicon Inc."
                  value={values.company}
                  onChange={(e) => handleChange('company', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-projectDetails">
                  PROJECT DETAILS
                </label>
                <textarea
                  id="contact-projectDetails"
                  className="form-textarea"
                  placeholder="Briefly describe your chip, target node (e.g., 5nm/28nm), EDA flow, and timeline..."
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
                {status === 'submitting' ? 'Sending...' : 'Send Message →'}
              </button>

              {status === 'success' && (
                <p className="form-status" role="status">
                  {contact.successMessage}
                </p>
              )}
              {status === 'error' && (
                <p className="form-status form-status--error" role="alert">
                  {contact.errorMessage}
                </p>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
