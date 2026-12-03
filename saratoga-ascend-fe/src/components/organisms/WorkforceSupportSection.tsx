'use client';

import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import { GlobalImage, Heading, Text } from '@/components/atoms';

import React from 'react';

export interface WorkforceSupportCard {
  id?: string | number | null;
  documentId?: string | null;
  number?: string | null;
  title: string;
  description: string;
  isHighlighted?: boolean | null;
  actionTone?: string | null;
  image?: {
    url?: string | null;
    alternativeText?: string | null;
  } | null;
  icon?: {
    url?: string | null;
    alternativeText?: string | null;
  } | null;
}

export interface WorkforceSupportSectionProps {
  title?: string | null;
  highlightTitle?: string | null;
  cards?: WorkforceSupportCard[] | null;
}

// Default 3 cards matching exact Figma Frame 2147226469 specifications
const DEFAULT_CARDS: WorkforceSupportCard[] = [
  {
    number: '01',
    title: 'Federal Government',
    description:
      'Healthcare staffing and workforce delivery support for federal agencies, defense-related programs, veterans’ services, and national healthcare missions.',
    image: {
      url: '/images/Federal & Military.png',
      alternativeText: 'Federal Government Healthcare Staffing',
    },
  },
  {
    number: '02',
    title: 'State & Local Government',
    description:
      'Flexible workforce solutions for state, county, municipal, and community healthcare programs.',
    image: {
      url: '/images/State & Local.png',
      alternativeText: 'State & Local Healthcare Workforce',
    },
  },
  {
    number: '03',
    title: 'Healthcare Organizations',
    description:
      'Clinical and operational workforce support for hospitals, clinics, healthcare networks, laboratories, and specialty programs.',
    image: {
      url: '/images/confident-healthcare-team.png',
      alternativeText: 'Healthcare Organizations Workforce',
    },
  },
];

export function WorkforceSupportSection({
  title = 'Workforce support where it matters most.',
  highlightTitle,
  cards,
}: WorkforceSupportSectionProps) {
  const displayCards: WorkforceSupportCard[] = cards && cards.length > 0 ? cards : DEFAULT_CARDS;

  // Title rendering logic: renders highlighted phrase if provided, or defaults to Brand Red (#F01424) as per Figma
  const renderTitle = () => {
    const rawTitle = title?.trim() || 'Workforce support where it matters most.';
    const rawHighlight = highlightTitle?.trim() || '';

    if (!rawHighlight) {
      return <span className="text-[#F01424]">{rawTitle}</span>;
    }

    const escaped = rawHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'i');

    if (regex.test(rawTitle)) {
      const parts = rawTitle.split(regex);
      return parts.map((part, i) =>
        part.toLowerCase() === rawHighlight.toLowerCase() ? (
          <span key={i} className="text-[#F01424]">
            {part}
          </span>
        ) : (
          <span key={i} className="text-[#000000]">
            {part}
          </span>
        )
      );
    }

    return (
      <>
        <span className="text-[#F01424]">{rawHighlight} </span>
        <span className="text-[#000000]">{rawTitle}</span>
      </>
    );
  };

  return (
    <section
      aria-label={title || 'Workforce support where it matters most.'}
      className="relative mx-auto w-full max-w-[120rem] overflow-hidden bg-[#FAFAFA] px-page py-5 xl:py-[40px] max-sm:px-6!"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <GlobalImage
          src="/images/isolation-bg.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
          containerClassName="size-full bg-transparent"
        />
      </div>

      <div className="relative z-10 w-full max-w-[105rem] mx-auto">
        {/* Title: 72px DM Serif Text, fluid clamp for 100% and 125% OS zoom */}
        <div className="mb-10 xl:mb-[3.75rem] max-w-[83.5rem]">
          <h2
            className="font-serif text-section font-normal tracking-tight text-brand-navy max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
            style={{ fontFamily: "'DM Serif Text', serif" }}
          >
            <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? '') }} />
          </h2>
        </div>

        {/* 3 Cards Grid: Responsive across 100% & 125% zoom (1200px - 1920px) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-6 xl:gap-8 justify-items-center w-full">
          {displayCards.map((card, index) => {
            const stepNum = card.number || (index < 9 ? `0${index + 1}` : `${index + 1}`);
            const isTextTop = index % 2 === 1;

            const imageSrc =
              card.image?.url ||
              (index === 0
                ? '/images/Federal & Military.png'
                : index === 1
                ? '/images/State & Local.png'
                : '/images/confident-healthcare-team.png');

            return (
              <div
                key={card.id ?? card.documentId ?? `support-card-${index}`}
                className="flex w-full min-w-0 max-w-[34rem] flex-col justify-start overflow-hidden rounded-[1.25rem] border border-[#F01424] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-6 md:min-h-[32.5rem] md:justify-between xl:min-h-[35.5rem] xl:p-[1.5625rem]"
              >
                {isTextTop ? (
                  <>
                    {/* TEXT BLOCK TOP (Card 02 style) */}
                    <div className="flex flex-col w-full">
                      {/* Top Row: Title (Left) + Red Number Circle (Right) */}
                      <div className="flex items-start justify-between gap-3 mb-3 xl:mb-4">
                        <Heading
                          level={3}
                          size="subtitle"
                          tone="inherit"
                          className="flex-1 font-normal text-[#000000] text-[1.25rem]! leading-[1.625rem]! xl:text-[2.375rem]! xl:leading-[normal]!"
                        >
                          <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.title) }} />
                        </Heading>
                        {/* Red Number Circle: 44px - 48px */}
                        <div className="w-11 h-11 xl:w-12 xl:h-12 rounded-full bg-[#F01424] shrink-0 flex items-center justify-center shadow-sm">
                          <span className="font-sans font-bold text-white text-[1.125rem] xl:text-[1.5rem] leading-none">
                            {stepNum}
                          </span>
                        </div>
                      </div>

                      {/* Description Text */}
                      <Text size="lead" tone="inherit" className="mb-5 line-clamp-4 min-w-0 break-words font-normal text-[#000000] max-xl:text-base max-xl:leading-[1.375rem]">
                        {stripHtml(card.description)}
                      </Text>
                    </div>

                    {/* IMAGE BOTTOM (Card 02 style: radius 10px) */}
                    <div className="w-full h-[15rem] sm:h-[16.875rem] xl:h-[18.125rem] rounded-[0.625rem] overflow-hidden shrink-0 mt-auto bg-gray-100">
                      <GlobalImage
                        src={imageSrc}
                        alt={card.image?.alternativeText || stripHtml(card.title)}
                        fill
                        sizes="(max-width: 1280px) 100vw, 34rem"
                        className="object-cover object-center transition-transform duration-500 hover:scale-105"
                        containerClassName="size-full"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* IMAGE TOP (Card 01 & 03 style: radius 10px) */}
                    <div className="w-full h-[15rem] sm:h-[16.875rem] xl:h-[18.125rem] rounded-[0.625rem] overflow-hidden shrink-0 mb-5 bg-gray-100">
                      <GlobalImage
                        src={imageSrc}
                        alt={card.image?.alternativeText || stripHtml(card.title)}
                        fill
                        sizes="(max-width: 1280px) 100vw, 34rem"
                        className="object-cover object-center transition-transform duration-500 hover:scale-105"
                        containerClassName="size-full"
                      />
                    </div>

                    {/* TEXT BLOCK BOTTOM (Card 01 & 03 style) */}
                    <div className="flex flex-col w-full mt-auto">
                      {/* Row: Title (Left) + Red Number Circle (Right) */}
                      <div className="flex items-start justify-between gap-3 mb-3 xl:mb-4">
                        <Heading
                          level={3}
                          size="subtitle"
                          tone="inherit"
                          className="flex-1 font-normal text-[#000000] text-[1.25rem]! leading-[1.625rem]! xl:text-[2.375rem]! xl:leading-[normal]!"
                        >
                          <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.title) }} />
                        </Heading>
                        {/* Red Number Circle */}
                        <div className="w-11 h-11 xl:w-12 xl:h-12 rounded-full bg-[#F01424] shrink-0 flex items-center justify-center shadow-sm">
                          <span className="font-sans font-bold text-white text-[1.125rem] xl:text-[1.5rem] leading-none">
                            {stepNum}
                          </span>
                        </div>
                      </div>

                      {/* Description Text */}
                      <Text size="lead" tone="inherit" className="line-clamp-4 min-w-0 break-words font-normal text-[#000000] max-xl:text-base max-xl:leading-[1.375rem]">
                        {stripHtml(card.description)}
                      </Text>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
