import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import React from 'react';
import { Heading, Section, Text } from '../atoms';
import {
  HappyClientsCarousel,
  type ClientReview,
} from '../molecules/HappyClientsCarousel';

export interface HappyClientsSectionProps {
  title?: string;
  description?: string;
  reviews?: ClientReview[];
}

/**
 * Our Happy Clients — desktop Figma 2243:3543.
 * Mobile/tablet use the same fan pattern with desktop arrow chrome.
 */
export const HappyClientsSection: React.FC<HappyClientsSectionProps> = ({
  title,
  description,
  reviews,
}) => {
  if (!reviews || reviews.length === 0) return null;

  return (
    <Section
      aria-labelledby="happy-clients-heading"
      tone="surface"
      spacing="none"
      className="py-5 xl:py-[40px]"
      containerClassName="overflow-visible max-xl:overflow-x-visible max-sm:px-5! sm:max-xl:px-[var(--spacing-gutter)]! md:px-8"
    >
      <div className="flex flex-col items-start gap-10 xl:gap-20">
        {title || description ? (
          <div className="flex w-full flex-col items-start gap-3">
            {title ? (
              <Heading
                id="happy-clients-heading"
                level={2}
                size="section"
                tone="inherit"
                className="text-brand-cta-from max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
              >
                <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title) }} />
              </Heading>
            ) : (
              <h2 id="happy-clients-heading" className="sr-only">
                Our Happy Clients
              </h2>
            )}
            {description ? (
              <Text
                size="sectionLead"
                tone="inherit"
                className="text-ink max-xl:text-base max-xl:leading-[1.375rem] xl:text-[25px] xl:leading-10"
              >
                {stripHtml(description)}
              </Text>
            ) : null}
          </div>
        ) : (
          <h2 id="happy-clients-heading" className="sr-only">
            Our Happy Clients
          </h2>
        )}

        <HappyClientsCarousel reviews={reviews} />
      </div>
    </Section>
  );
};
