'use client';

import { stripHtml } from '@/lib/utils/text';
import React, { useState } from 'react';
import { cleanHeadingHtml } from '@/lib/utils/text';
import { Heading, Text } from '@/components/atoms';

export interface NumberedCardItem {
  id?: string;
  number?: string | null;
  title: string;
  description: string;
  isHighlighted?: boolean | null;
}

export interface BuiltAroundMissionsSectionProps {
  layout?: 'side-by-side' | 'grid' | string | null;
  title?: string | null;
  highlightTitle?: string | null;
  description?: string | null;
  calloutHighlight?: string | null;
  calloutText?: string | null;
  cards?: NumberedCardItem[] | null;
}

export const BuiltAroundMissionsSection: React.FC<BuiltAroundMissionsSectionProps> = ({
  layout = 'side-by-side',
  title,
  highlightTitle,
  description,
  calloutHighlight,
  calloutText,
  cards,
}) => {
  const [activeCard, setActiveCard] = useState<number | null>(null);

  if (!cards || cards.length === 0) {
    return null;
  }

  const finalTitle = title || '';
  const finalHighlight = highlightTitle || '';
  const finalDescription = description || '';
  const finalCalloutHighlight = calloutHighlight || '';
  const finalCalloutText = calloutText || '';

  // Render title with highlight or HTML
  const renderTitle = () => {
    const rawTitle = title?.trim() || '';
    const rawHighlight = highlightTitle?.trim() || '';

    if (!rawTitle && !rawHighlight) return null;

    // If title contains rich text HTML tags (e.g., from CKEditor)
    if (/<[a-z][\s\S]*>/i.test(rawTitle)) {
      return <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(rawTitle) }} />;
    }

    if (!rawHighlight) {
      return rawTitle;
    }

    if (!rawTitle) {
      return <span className="text-[#F01424] font-normal">{rawHighlight}</span>;
    }

    // Check if rawHighlight is contained in rawTitle (case-insensitive)
    const escapedHighlight = rawHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedHighlight})`, 'i');

    if (regex.test(rawTitle)) {
      const parts = rawTitle.split(regex);
      return parts.map((part, i) => {
        if (part.toLowerCase() === rawHighlight.toLowerCase()) {
          return (
            <span key={i} className="text-[#F01424] font-normal">
              {part}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      });
    }

    // If highlightTitle is separate from title
    return (
      <>
        <span>{rawTitle} </span>
        <span className="text-[#F01424] font-normal">{rawHighlight}</span>
      </>
    );
  };

  const isGridVariant = layout === 'grid';

  /* ------------------------------------------------------------- */
  /* VARIANT 1: GRID (Figma Frame 2147226562 - Why Contract Style) */
  /* ------------------------------------------------------------- */
  if (isGridVariant) {
    return (
      <section
        aria-label={finalTitle || 'Why Contract'}
        className="relative mx-auto my-0 flex w-full max-w-[120rem] flex-col justify-center overflow-hidden bg-white py-5 xl:py-[40px]"
      >
        <div className="relative z-10 w-full px-6 sm:px-10 lg:px-16 xl:px-[clamp(3.5rem,6.25vw,7.5rem)]">
          {/* Top Title */}
          <div className="mb-10 sm:mb-12 lg:mb-14 xl:mb-16 max-w-[90rem]">
            <Heading level={2} size="section" tone="inherit" className="font-normal tracking-tight text-black max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit">
              <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? '') }} />
            </Heading>
            {finalDescription && (
              <p className="mt-4 max-w-[75rem] font-sans text-section-lead font-normal text-[#212121] max-xl:text-base! max-xl:leading-[1.375rem]! min-[120rem]:leading-[2.5rem]">
                {finalDescription}
              </p>
            )}
          </div>

          {/* 2x2 Grid Layout — rest light; blue fill only on hover/focus (Figma middle-card state) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[20px] lg:gap-8 xl:gap-[1.875rem] w-full max-w-[101.125rem]">
            {cards.map((card, idx) => {
              const cardNumber = card.number || `0${idx + 1}`;
              const active = activeCard === idx;

              return (
                <div
                  key={card.id || `card-${idx}`}
                  tabIndex={0}
                  onMouseEnter={() => setActiveCard(idx)}
                  onMouseLeave={() => setActiveCard(null)}
                  onFocus={() => setActiveCard(idx)}
                  onBlur={() => setActiveCard(null)}
                  className={`box-border flex w-full max-w-[49.625rem] cursor-pointer items-center gap-[1.1875rem] rounded-[1.25rem] border border-brand-sky py-6 pl-5 pr-5 transition-colors duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy motion-reduce:transition-none sm:py-[2.125rem] sm:pr-[1.875rem] lg:min-h-[14.5rem] ${
                    active ? 'bg-brand-sky text-white' : 'bg-[#F3F9FF] text-[#212121]'
                  }`}
                >
                  <span className="flex w-10 shrink-0 items-center justify-center font-sans text-[1.75rem] font-bold leading-none text-inherit xl:w-[3.625rem] xl:text-[2.25rem] xl:leading-normal">
                    {cardNumber}
                  </span>

                  <div
                    className="h-16 w-0 shrink-0 border-l-2 border-current lg:h-[9.25rem]"
                    aria-hidden="true"
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    <h3 className="mb-2 font-sans text-[1.25rem] font-bold leading-[1.625rem] text-inherit xl:text-[1.75rem] xl:leading-none">
                      {stripHtml(card.title)}
                    </h3>
                    <p className="font-sans text-base font-light leading-[1.375rem] text-inherit xl:text-[1.5rem] xl:leading-10">
                      {stripHtml(card.description)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  /* ------------------------------------------------------------- */
  /* VARIANT 2: SIDE-BY-SIDE (About Page Original Layout)          */
  /* ------------------------------------------------------------- */
  return (
    <section
      aria-label={finalTitle}
      className="relative mx-auto my-0 flex w-full max-w-[120rem] flex-col justify-center overflow-hidden bg-white py-5 xl:py-[40px] lg:min-h-[clamp(720px,41.6vw,799px)]"
    >
      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-[clamp(2.5rem,6.25vw,7.5rem)]">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-14 xl:gap-[clamp(3rem,6.3vw,7.56rem)]">
          {/* Left Column: Title, Description, Callout */}
          <div className="w-full lg:flex-1 lg:max-w-[59.375rem] flex flex-col justify-center">
            <Heading level={2} size="section" tone="inherit" className="mb-5 max-w-[54.875rem] font-normal tracking-tight text-[#000000] max-xl:text-[2rem] max-xl:leading-[2.5rem]">
              {renderTitle()}
            </Heading>

            {finalDescription && (
              <p className="mb-10 max-w-[57.3125rem] font-sans text-section-lead font-normal text-[#0A0A0A] max-xl:text-base max-xl:leading-[1.375rem]">
                {finalDescription}
              </p>
            )}

            {(finalCalloutHighlight || finalCalloutText) && (
              <div className="relative w-full max-w-[59.375rem] min-h-[clamp(120px,9.375vw,180px)] rounded-[1.25rem] bg-[#F01424] p-0 flex items-stretch overflow-hidden shadow-[0_6px_24px_rgba(240,20,36,0.08)]">
                <div
                  style={{
                    background: 'linear-gradient(90.52deg, #F2E2E5 0.45%, #E8F2F9 99.6%)',
                  }}
                  className="ml-[0.4375rem] w-[calc(100%-7px)] rounded-r-[1.25rem] rounded-l-[0.25rem] p-6 sm:p-7 lg:py-[clamp(1.5rem,1.7vw,2rem)] lg:px-[clamp(1.5rem,2.1vw,2.5rem)] flex items-center"
                >
                  <p className="max-w-[55.25rem] font-sans text-base font-normal leading-[1.375rem] text-[#0A0A0A] xl:text-section-lead xl:font-medium xl:leading-[2.5rem]!">
                    {finalCalloutHighlight && (
                      <span className="font-semibold text-[#0A0A0A] mr-1.5">
                        {finalCalloutHighlight}
                      </span>
                    )}
                    {finalCalloutText}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Stacked Cards — Figma shows 02 as hover example; no card stays blue */}
          <div className="w-full lg:w-[clamp(340px,27.24vw,523px)] flex flex-col gap-[20px] xl:gap-[clamp(1rem,1.56vw,1.875rem)] shrink-0">
            {cards.map((card, idx) => {
              const cardNumber = card.number || `0${idx + 1}`;

              return (
                <div
                  key={card.id || `card-${idx}`}
                  tabIndex={0}
                  className="group relative box-border flex w-full min-h-0 cursor-pointer items-center gap-3 rounded-[20px] border border-[#2B88D9] bg-[#F3F9FF] py-5 pl-4 pr-4 text-[#212121] shadow-[0_4px_20px_rgba(43,136,217,0.06)] transition-[background-color,box-shadow,color] duration-300 ease-out hover:bg-[#2B88D9] hover:text-white hover:shadow-[0_8px_30px_rgba(43,136,217,0.28)] focus-visible:bg-[#2B88D9] focus-visible:text-white focus-visible:shadow-[0_8px_30px_rgba(43,136,217,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy motion-reduce:transition-none xl:min-h-[193px] xl:gap-5 xl:py-[34px] xl:pl-5 xl:pr-[30px]"
                >
                  <span className="shrink-0 font-sans text-[1.75rem] font-bold leading-none text-[#212121] transition-colors duration-300 group-hover:text-white group-focus-visible:text-white motion-reduce:transition-none xl:text-[36px] xl:leading-normal">
                    {cardNumber}
                  </span>

                  <div
                    className="h-16 w-0 shrink-0 border-l-2 border-[#000000] transition-colors duration-300 group-hover:border-white group-focus-visible:border-white motion-reduce:transition-none xl:h-[122px]"
                    aria-hidden="true"
                  />

                  <div className="flex min-w-0 flex-1 flex-col">
                    <Heading
                      level={3}
                      size="subtitle"
                      font="sans"
                      tone="inherit"
                      className="mb-2 font-sans! text-[1.25rem]! font-bold! leading-[1.625rem]! text-[#212121] transition-colors duration-300 group-hover:text-white group-focus-visible:text-white motion-reduce:transition-none xl:mb-[14px] xl:text-[24px]! xl:leading-[28px]!"
                    >
                      {stripHtml(card.title)}
                    </Heading>

                    <Text
                      size="body"
                      tone="inherit"
                      className="min-w-0 break-words font-sans text-base! font-light! leading-[1.375rem]! text-[#212121] transition-colors duration-300 group-hover:text-white group-focus-visible:text-white motion-reduce:transition-none xl:text-[20px]! xl:leading-[28px]!"
                    >
                      {stripHtml(card.description)}
                    </Text>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BuiltAroundMissionsSection;
