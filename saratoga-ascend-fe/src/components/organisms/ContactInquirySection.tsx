import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import React from 'react';
import { Container, GlobalImage, Heading, Section } from '../atoms';
import { ArrowUpRightIcon } from '../atoms/icons';
import { ContactInquiryForm, type ContactInquiryFormProps } from '../molecules/ContactInquiryForm';

type DetailIcon = 'location' | 'mail' | 'phone';

export interface ContactDetail {
  icon: DetailIcon;
  label: string;
  value: string;
  href?: string;
}

export interface ContactInquirySectionProps {
  title?: string;
  titleLead?: string;
  titleAccent?: string;
  titleClose?: string;
  description?: string;
  details?: ContactDetail[];
  options?: ContactInquiryFormProps['options'];
  submitLabel?: ContactInquiryFormProps['submitLabel'];
  /** Capability-statement file. The frame has the label; it does not include a file URL. */
  statementHref?: string;
  statementLabel?: string;
}

const DETAIL_ICONS: Record<DetailIcon, { src: string; width: number; height: number }> = {
  location: { src: '/images/contact/location-v2.svg', width: 35, height: 35 },
  mail: { src: '/images/contact/mail-v2.svg', width: 35, height: 35 },
  phone: { src: '/images/contact/headphones-v2.svg', width: 35, height: 35 },
};

const DEFAULT_STATEMENT_LABEL = 'DOWNLOAD SMC CAPABILITY STATEMENT';

const statementButtonClass =
  'inline-flex min-h-[3.75rem] w-full max-w-[70.625rem] cursor-pointer items-center justify-center gap-3 rounded-[0.5rem] bg-cta-gradient px-6 py-3 text-center font-sans text-base font-bold leading-normal text-white shadow-button transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy xl:h-[3.75rem] xl:py-0 xl:text-2xl xl:leading-[1.5]';

const DEFAULT_DETAILS: ContactDetail[] = [
  {
    icon: 'location',
    label: 'Address',
    value: '12 East 32nd Street, 7th Floor New York, NY 10016',
  },
  {
    icon: 'mail',
    label: 'Email',
    value: 'careers@saratogaascend.com',
    href: 'mailto:careers@saratogaascend.com',
  },
  {
    icon: 'phone',
    label: 'Contact',
    value: '+1 (212) 213-2520',
    href: 'tel:+12122132520',
  },
];

/**
 * Contact inquiry (Figma 2393:5709).
 * Left: 90px title, 24px lede, then address, email, and phone as plain rows.
 * Right: inquiry form. The capability-statement button sits in the 120px gap below.
 */
export const ContactInquirySection: React.FC<ContactInquirySectionProps> = ({
  title,
  titleLead = 'Let’s Start a',
  titleAccent = 'Conversation',
  titleClose = 'About Your Mission.',
  description = 'Whether you are exploring a new requirement, discussing a contract opportunity, seeking a qualified delivery partner, or looking for career information, our team is ready to connect.',
  details = DEFAULT_DETAILS,
  options,
  submitLabel = 'Submit',
  statementHref,
  statementLabel = DEFAULT_STATEMENT_LABEL,
}) => (
  <Section
    aria-labelledby="contact-inquiry-heading"
    tone="surface"
    spacing="none"
    bleed
    className="bg-white py-5 xl:mb-[7.5rem] xl:pt-[9.0625rem] xl:pb-[3.75rem]"
  >
    <Container>
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,44rem)] lg:gap-16 xl:gap-24">
        {/* Left column: title, lede, then address, email, and phone. */}
        <div className="flex flex-col gap-8 xl:gap-[3.75rem]">
          <div className="flex flex-col gap-5">
            <Heading
              id="contact-inquiry-heading"
              level={2}
              size="section"
              tone="navy"
              className="tracking-normal max-xl:text-[2rem]! max-xl:leading-[2.5rem]! xl:text-[5.625rem]! xl:leading-[1.2]! [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
            >
              {title ? (
                <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title) }} />
              ) : (
                <>
                  {titleLead}
                  <br />
                  <span className="text-[#F01424]">{titleAccent}</span>
                  <br />
                  {titleClose}
                </>
              )}
            </Heading>
            {description ? (
              <p className="max-w-[40.625rem] font-sans text-[1.5rem] font-normal leading-[2.5rem] text-ink/90 max-xl:text-base! max-xl:leading-[1.375rem]!">
                {stripHtml(description)}
              </p>
            ) : null}
          </div>

          <ul className="flex max-w-[32.5625rem] flex-col gap-5 xl:gap-10">
            {details.map((detail) => {
              const icon = DETAIL_ICONS[detail.icon];
              const valueClass =
                'font-sans text-base font-normal leading-[1.375rem] text-ink xl:text-2xl xl:font-light xl:leading-normal';
              const valueContent = detail.href ? (
                <a
                  href={detail.href}
                  className={`${valueClass} rounded-sm transition-colors hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy`}
                >
                  {detail.value}
                </a>
              ) : (
                <span className={valueClass}>{detail.value}</span>
              );

              return (
                <li key={detail.label} className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-[0.8125rem]">
                    <GlobalImage
                      src={icon.src}
                      alt=""
                      width={icon.width}
                      height={icon.height}
                      unoptimized
                      className="size-[2.1875rem] shrink-0 object-contain"
                      containerClassName="size-[2.1875rem] shrink-0 overflow-visible bg-transparent"
                    />
                    <h3 className="font-serif text-xl font-normal leading-normal text-ink xl:text-[1.75rem]">
                      {detail.label}
                    </h3>
                  </div>
                  {valueContent}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right Column: Inquiry Form */}
        <div className="flex justify-center lg:justify-end">
          <ContactInquiryForm options={options} submitLabel={submitLabel} />
        </div>
      </div>

      <div className="mt-8 flex justify-center xl:absolute xl:inset-x-0 xl:top-full xl:z-10 xl:mt-0 xl:px-page">
        {statementHref ? (
          <a href={statementHref} className={statementButtonClass}>
            {statementLabel}
            <ArrowUpRightIcon className="size-6 shrink-0" />
          </a>
        ) : (
          <button type="button" className={statementButtonClass}>
            {statementLabel}
            <ArrowUpRightIcon className="size-6 shrink-0" />
          </button>
        )}
      </div>
    </Container>
  </Section>
);
