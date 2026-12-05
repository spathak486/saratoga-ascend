'use client';

import React from 'react';
import { GlobalImage } from '@/components/atoms';

export interface BenefitCardItem {
  title?: string | null;
  icon?: {
    url?: string | null;
    alternativeText?: string | null;
  } | string | null;
}

export interface DirectAccessSectionProps {
  referenceTitle?: string | null;
  title?: string | null;
  description?: string | null;
  callout?: string | null;
  cards?: BenefitCardItem[] | null;
}

function normalizeImageSrc(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.saratogaascend.com';
    return `${base.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

function cleanHeadingHtml(html: string): string {
  if (!html) return '';
  return html
    .trim()
    .replace(/<\/\s*p\s*>\s*<\s*p(\s+[^>]*)?>/gi, '<br/>')
    .replace(/^<\s*(p|div|h[1-6])(\s+[^>]*)?>/i, '')
    .replace(/<\/\s*(p|div|h[1-6])\s*>$/i, '')
    .trim();
}

// Built-in SVG fallbacks for the 4 standard card icons from Figma if none uploaded in CMS
function DefaultBenefitIcon({ index }: { index: number }) {
  if (index === 0) {
    // reduce procurement timelines (clock / timer)
    return (
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    );
  }
  if (index === 1) {
    // ensure regulatory compliance (clipboard check)
    return (
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
        <polyline points="9 14 11 16 15 11" />
      </svg>
    );
  }
  if (index === 2) {
    // control costs (dollar / settings)
    return (
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    );
  }
  // simplify vendor selection (user check / list)
  return (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <polyline points="16 11 18 13 22 9" />
    </svg>
  );
}

export function DirectAccessSection({
  title,
  description,
  callout,
  cards,
}: DirectAccessSectionProps) {
  const rawTitle = title?.trim() || '';
  const cleanTitle = rawTitle ? cleanHeadingHtml(rawTitle) : '';
  const cleanDesc = description?.trim() || '';
  const cleanCallout = callout?.trim() || '';

  const cardList = cards && cards.length > 0 ? cards : [];

  // Zero-fallback: if no content provided at all, render nothing
  if (!cleanTitle && !cleanDesc && cardList.length === 0 && !cleanCallout) {
    return null;
  }

  return (
    <section className="relative w-full bg-[#FAFAFA] py-5 xl:py-[40px] overflow-hidden">
      <div className="mx-auto w-full max-w-[120rem] px-4 sm:px-6 md:px-8 xl:px-12 2xl:px-[7.5rem]">
        
        {/* Header Block: Group 2085665802 (Title + Description CKEditor) */}
        <div className="w-full max-w-[94.5rem] flex flex-col">
          {cleanTitle ? (
            <h2
              className="font-serif text-section font-normal tracking-tight text-brand-red [&_*]:font-serif! [&_p]:m-0 [&_p]:font-inherit [&_p]:text-inherit max-xl:text-[2rem]! max-xl:leading-[2.5rem]!"
              dangerouslySetInnerHTML={{ __html: cleanTitle }}
            />
          ) : null}

          {cleanDesc ? (
            <div
              className="mt-3 max-w-[84rem] font-sans text-section-lead font-normal text-black max-xl:text-base! max-xl:leading-[1.375rem]! [&_*]:font-sans! [&_p]:mb-4 [&_p]:font-inherit [&_p]:text-inherit [&_p]:max-xl:text-base! [&_p]:max-xl:leading-[1.375rem]! last:[&_p]:mb-0"
              dangerouslySetInnerHTML={{ __html: cleanDesc }}
            />
          ) : null}
        </div>

        {/* 4 Cards Row: Group 2085664502 (410px width each, 241px height with top floating 116px circular badge) */}
        {cardList.length > 0 ? (
          <div className="mt-12 sm:mt-16 xl:mt-20 2xl:mt-[4.75rem] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-16 xl:gap-6 2xl:gap-[1.25rem] max-w-[105rem]">
            {cardList.map((card, idx) => {
              const cardTitle = card.title?.trim() || '';
              const iconUrl = typeof card.icon === 'string' ? card.icon : card.icon?.url;
              const fullIconUrl = normalizeImageSrc(iconUrl);

              return (
                <div
                  key={`direct-access-card-${idx}`}
                  className="relative flex w-full flex-col items-center pt-[3.125rem] xl:pt-[3.625rem]"
                >
                  {/* Center of the 100px / 116px disc sits on the card's top edge at every width. */}
                  <div className="absolute left-1/2 top-[3.125rem] z-20 flex size-[6.25rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-sky xl:top-[3.625rem] xl:size-[7.25rem]">
                    {fullIconUrl ? (
                      <div className="relative size-10 xl:size-[3.25rem]">
                        <GlobalImage
                          src={fullIconUrl}
                          alt={card.title || 'Benefit icon'}
                          fill
                          sizes="52px"
                          className="object-contain!"
                          containerClassName="size-full bg-transparent!"
                        />
                      </div>
                    ) : (
                      <span className="[&_svg]:size-9 xl:[&_svg]:size-11">
                        <DefaultBenefitIcon index={idx} />
                      </span>
                    )}
                  </div>

                  <div className="box-border flex min-h-[10rem] w-full items-center justify-center rounded-[0.9563rem] border-[1.27px] border-brand-sky bg-white px-4 pt-[3.125rem] pb-6 text-center sm:px-6 xl:min-h-[11.3125rem] xl:pt-[3.625rem]">
                    {cardTitle ? (
                      <h3 className="max-w-[18.6875rem] font-serif text-[1.75rem] font-normal leading-none text-black">
                        {cardTitle}
                      </h3>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* Bottom Callout Banner: Frame 2147226561 (Gradient 10% red to 10% blue, rounded 10px) */}
        {cleanCallout ? (
          <div className="mx-auto mt-10 flex w-full max-w-[95.5625rem] items-center justify-center rounded-[0.625rem] border border-brand-cta-from bg-[linear-gradient(99.46deg,rgba(211,30,45,0.1)_0.47%,rgba(42,145,220,0.1)_102.45%)] px-4 py-4 text-center sm:mt-12 sm:px-6 xl:mt-[3.75rem] xl:px-[1.875rem] xl:py-[1.4375rem]">
            <div
              className="max-w-[91.6875rem] font-sans text-body-lg font-normal text-black xl:leading-10 [&_*]:font-sans! [&_p]:m-0"
              dangerouslySetInnerHTML={{ __html: cleanCallout }}
            />
          </div>
        ) : null}

      </div>
    </section>
  );
}

