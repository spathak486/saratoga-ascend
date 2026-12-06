'use client';

import { cleanHeadingHtml } from '@/lib/utils/text';
import React from 'react';
import { Container, Heading, Text } from '../atoms';
import { GeneralLink } from '../atoms/GeneralLink';
import { FaqAccordion, type FaqItem } from '../molecules/FaqAccordion';

export interface FaqSectionProps {
  title?: string;
  subTitle?: string;
  description?: string;
  imageSrc?: string;
  items?: readonly FaqItem[];
  supportCta?: any;
}

/**
 * Any Questions? — Figma 2633:9440.
 * Desktop inset is 80px. Title starts at that edge; accordion and CTA end 80px above the band bottom.
 */
export const FaqSection: React.FC<FaqSectionProps> = ({
  title,
  subTitle,
  description,
  items = [],
  supportCta,
}) => {
  const lead =
    subTitle ??
    (description ? description.replace(/<[^>]*>?/gm, '').trim() : undefined);

  return (
    <section
      aria-labelledby="faq-heading"
      className="w-full bg-brand-surface py-5 xl:py-[40px]"
    >
      <Container size="home" className="max-sm:px-6!">
        <div className="flex flex-col items-stretch gap-10 xl:flex-row xl:items-stretch xl:gap-10">
          {/* Left — title + support CTA (Figma left 680 / CTA 597) */}
          <div className="flex w-full max-w-[42.5rem] flex-col gap-10 xl:w-[40.476%] xl:max-w-[42.5rem] xl:justify-between xl:gap-16">
            <div className="flex flex-col gap-6 xl:gap-10">
              <Heading
                id="faq-heading"
                level={2}
                size="section"
                tone="inherit"
                className="text-left text-brand-cta-from max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
              >
                <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? 'Any Questions?') }} />
              </Heading>
              {lead ? (
                <Text
                  size="sectionLead"
                  tone="inherit"
                  className="max-w-[41.0625rem] text-left text-ink max-xl:text-base max-xl:leading-[1.375rem] xl:text-[25px] xl:leading-[30px]"
                >
                  {lead}
                </Text>
              ) : null}
            </div>

            {supportCta ? (
              <div className="flex w-full max-w-[37.3125rem] flex-col items-start gap-5 rounded-[1.25rem] border-2 border-brand-sky bg-[rgb(42_145_220/0.2)] px-[1.5625rem] py-5 backdrop-blur-[1.125rem] xl:py-10 xl:pr-[2.4375rem] xl:pl-8">
                <Heading
                  level={3}
                  size="statLabel"
                  tone="inherit"
                  className="text-[clamp(1.75rem,2.5vw,2.375rem)]! text-ink"
                >
                  {supportCta.title || 'Still have questions?'}
                </Heading>
                {supportCta.subTitle ? (
                  <Text
                    size="lead"
                    tone="inherit"
                    className="font-sans font-medium tracking-normal text-slate-body xl:text-[1.25rem] xl:leading-[1.5]"
                  >
                    {supportCta.subTitle}
                  </Text>
                ) : null}
                {supportCta.link ? (
                  <GeneralLink
                    href={supportCta.link.href || '#'}
                    isExternal={supportCta.link.isExternal}
                    variant="button"
                    buttonVariant="cta"
                    size="cta"
                    className="mt-2"
                  >
                    {supportCta.link.label || 'Contact Us'}
                  </GeneralLink>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Right — accordion (Figma 954) */}
          <div className="w-full min-w-0 flex-1 xl:max-w-[59.625rem]">
            {items.length > 0 ? (
              <FaqAccordion items={items} />
            ) : (
              <p className="font-sans text-slate-body">No FAQs available.</p>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
};
