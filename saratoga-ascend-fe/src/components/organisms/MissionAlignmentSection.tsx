'use client';

import React from 'react';
import Image from 'next/image';

export interface MissionAlignmentCardItem {
  id?: string | number | null;
  title?: string | null;
  description?: string | null;
  icon?: {
    url?: string | null;
    alternativeText?: string | null;
  } | string | null;
}

export interface MissionAlignmentSectionProps {
  cards?: MissionAlignmentCardItem[] | null;
}

function normalizeImageSrc(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.saratogaascend.com';
    return `${base.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

function DefaultMissionIcon({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2L15 8.5L22 9.3L17 14L18.5 21L12 17.5L5.5 21L7 14L2 9.3L9 8.5L12 2Z" />
      </svg>
    );
  }
  return (
    <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}

export function MissionAlignmentSection({ cards }: MissionAlignmentSectionProps) {
  if (!cards || cards.length === 0) {
    return null;
  }

  return (
    <section className="relative w-full py-12 sm:py-16 xl:py-20 overflow-hidden">
      <div className="mx-auto w-full max-w-[120rem] px-4 sm:px-6 md:px-8 xl:px-12 2xl:px-[7.5rem]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-16 xl:gap-5 max-w-[105rem] mx-auto">
          {cards.map((card, idx) => {
            const cardTitle = card.title?.trim() || '';
            const cardDesc = card.description?.trim() || '';
            const rawIconUrl = typeof card.icon === 'string' ? card.icon : card.icon?.url;
            const iconUrl = normalizeImageSrc(rawIconUrl);

            return (
              <div
                key={card.id ?? `mission-alignment-card-${idx}`}
                className="relative w-full pt-[4.875rem] flex flex-col items-center"
              >
                {/* Floating Top Circular Badge (Figma: ~156px diameter, bg #2B88D9) */}
                <div className="absolute top-0 z-20 w-[7.5rem] h-[7.5rem] 2xl:w-[9.75rem] 2xl:h-[9.75rem] rounded-full bg-[#2B88D9] flex items-center justify-center shadow-sm">
                  {iconUrl ? (
                    <div className="relative w-[3.5rem] h-[3.5rem] 2xl:w-[4.5rem] 2xl:h-[4.5rem]">
                      <Image
                        src={iconUrl}
                        alt={cardTitle || 'Mission icon'}
                        fill
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    <DefaultMissionIcon index={idx} />
                  )}
                </div>

                {/* Card Body (Figma: bg #F9F9F9, border 1.275px solid #2B88D9, rounded-[15.296px]) */}
                <div className="box-border w-full flex-1 min-h-[24rem] 2xl:min-h-[26.375rem] bg-[#F9F9F9] border-[1.275px] border-[#2B88D9] rounded-[0.956rem] pt-[5.5rem] pb-8 px-6 flex flex-col items-center text-center">
                  {cardTitle ? (
                    <h3 className="font-serif text-[1.75rem] sm:text-[2rem] 2xl:text-[2.375rem] font-normal leading-[1.35] 2xl:leading-[3.346rem] text-black max-w-[15.625rem]">
                      {cardTitle}
                    </h3>
                  ) : null}

                  <div className="my-5 w-[10rem] 2xl:w-[12.8125rem] h-[2px] bg-[#2B88D9]" aria-hidden="true" />

                  {cardDesc ? (
                    <p className="font-sans text-[1.125rem] sm:text-[1.25rem] 2xl:text-[1.5rem] font-normal leading-[1.55] 2xl:leading-[2.5rem] text-black max-w-[17.9375rem]">
                      {cardDesc}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default MissionAlignmentSection;

