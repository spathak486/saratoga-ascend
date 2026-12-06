import React from 'react';
import { Section } from '../atoms';
import { MarketServeCard } from '../molecules/MarketServeCard';
import { SectionIntro } from '../molecules/SectionIntro';

export interface MarketItem {
  id: string;
  label: string;
  description: string;
  imageSrc?: string;
  pendingLabel?: string;
  href?: string;
}

export interface MarketWeServeSectionProps {
  title?: string;
  description?: string;
  services?: MarketItem[];
}

/**
 * Phase 4 — Market We Serve: section intro plus photo overlay cards.
 * Accepts optional dynamic data from Strapi or falls back to static content.
 */
export const MarketWeServeSection: React.FC<MarketWeServeSectionProps> = ({
  title,
  description,
  services,
}) => {
  const displayMarkets = services && services.length > 0 ? services : [];

  if (!title && !description && displayMarkets.length === 0) return null;

  return (
    <Section
      aria-labelledby="market-we-serve-heading"
      tone="surface"
      spacing="none"
      className="mt-0 py-5 xl:py-[40px]"
    >
      <div className="flex flex-col gap-10">
        {(title || description) ? (
          <SectionIntro
            id="market-we-serve-heading"
            title={title ?? ''}
            description={description ?? ''}
            wide
            titleTone="inherit"
            titleClassName="text-brand-cta-from max-xl:text-[2rem] max-xl:leading-[2.5rem]"
            descriptionSize="sectionLead"
            descriptionStyle={{ color: 'var(--color-ink)' }}
            descriptionClassName="mt-3 w-full max-w-none max-xl:text-base max-xl:leading-[1.375rem] xl:text-[25px] xl:leading-10"
            className="gap-3"
          />
        ) : null}

        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">
          {displayMarkets.map((market) => (
            <MarketServeCard
              key={market.id}
              label={market.label}
              description={market.description}
              imageSrc={market.imageSrc}
              pendingLabel={market.pendingLabel || market.label}
              href={market.href}
            />
          ))}
        </div>
      </div>
    </Section>
  );
};
