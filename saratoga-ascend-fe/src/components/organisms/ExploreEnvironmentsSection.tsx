'use client';

import { stripHtml } from '@/lib/utils/text';
import React from 'react';
import { GlobalImage, Heading } from '@/components/atoms';

export interface EnvironmentCardItem {
  id?: string | number | null;
  documentId?: string | null;
  number?: string | null;
  title: string;
  description: string;
  actionLabel?: string | null;
  href?: string | null;
}

export interface ExploreEnvironmentsSectionProps {
  title?: string | null;
  description?: string | null;
  cards?: EnvironmentCardItem[] | null;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'div';
}

/**
 * Cleanly unwrap block wrapper tags (<p>, <h2>, <div>) output by CKEditor so they can
 * be placed inside an actual native heading tag (<h2>) without invalid HTML nesting or hydration mismatch.
 */
function cleanHeadingHtml(html: string): string {
  if (!html) return '';
  return html
    .trim()
    .replace(/<\/\s*p\s*>\s*<\s*p(\s+[^>]*)?>/gi, '<br/>')
    .replace(/^<\s*(p|div|h[1-6])(\s+[^>]*)?>/i, '')
    .replace(/<\/\s*(p|div|h[1-6])\s*>$/i, '')
    .trim();
}

export function ExploreEnvironmentsSection({
  title,
  description,
  cards,
  as: HeadingTag = 'h2',
}: ExploreEnvironmentsSectionProps) {
  // STRICT RULE: If no cards from CMS, render nothing
  if (!cards || cards.length === 0) {
    return null;
  }

  const rawTitle = title?.trim() || '';
  const cleanTitle = rawTitle ? cleanHeadingHtml(rawTitle) : '';
  const desc = description?.trim() || '';

  return (
    <section
      aria-label={cleanTitle ? cleanTitle.replace(/<[^>]*>/g, '') : 'Explore Environments'}
      className="relative mx-auto flex w-full max-w-[120rem] flex-col bg-white px-page py-5 xl:py-[40px]"
    >
      {(cleanTitle || desc) && (
        <div className="mb-10 w-full max-w-[80.625rem] xl:mb-[3.75rem]">
          {cleanTitle && (
            <HeadingTag
              className="max-w-[69.3125rem] font-serif text-section font-normal text-black [&_span[style*='color']]:font-normal max-xl:text-[2rem] max-xl:leading-[2.5rem]"
              dangerouslySetInnerHTML={{ __html: cleanTitle }}
            />
          )}

          {desc && (
            <p className="mt-3 max-w-[80.625rem] font-sans text-section-lead font-normal min-[120rem]:leading-[2.5rem] text-black max-xl:text-base max-xl:leading-[1.375rem]">
              {desc}
            </p>
          )}
        </div>
      )}

      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
        {cards.map((card, idx) => {
          const stepNumber = card.number || `0${idx + 1}`;
          const actionText = card.actionLabel?.trim() || '';
          const targetHref = card.href?.trim() || '#';

          return (
            <div
              key={card.id ?? card.documentId ?? `env-card-${idx}`}
              className="relative flex min-h-0 flex-col overflow-hidden rounded-[1.746625rem] border-[1.747px] border-[#D7E2EB] bg-[#F2F7FA] px-5 py-5 transition-[border-color,box-shadow] duration-300 hover:border-[#95C3EC] hover:shadow-lg motion-reduce:transition-none xl:min-h-[17.6875rem] xl:px-[clamp(1.25rem,2vw,2.2875rem)] xl:py-[clamp(1.5rem,2vw,2.1875rem)]"
            >
              <span
                className="pointer-events-none absolute top-4 right-4 z-0 select-none font-serif text-[3rem] font-normal leading-none text-brand-sky opacity-10 xl:top-0 xl:right-[clamp(0.25rem,1.5vw,1rem)] xl:text-[clamp(4.5rem,6.1046vw,7.325625rem)] xl:leading-[1.2]"
                aria-hidden="true"
              >
                {stepNumber}
              </span>

              <div className="relative z-10 flex min-w-0 flex-1 flex-col xl:pr-[clamp(3.5rem,8vw,7.5rem)]">
                <div className="flex min-w-0 items-start gap-3 pr-16 xl:items-center xl:gap-7 xl:pr-0">
                  <GlobalImage
                    src="/images/explore-environments/star.svg"
                    alt=""
                    width={20.632}
                    height={20.632}
                    unoptimized
                    className="object-contain"
                    containerClassName="mt-1 shrink-0 bg-transparent xl:mt-0"
                  />
                  {card.title && (
                    <Heading
                      level={3}
                      size="subtitle"
                      tone="inherit"
                      className="min-w-0 font-normal text-black xl:text-[2.375rem]! xl:leading-[normal]!"
                    >
                      <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.title) }} />
                    </Heading>
                  )}
                </div>

                {card.description && (
                  <p className="mt-4 max-w-[43.75rem] font-sans text-card-copy font-normal text-black max-xl:text-base! max-xl:leading-[1.375rem]! xl:mt-[1.625rem] xl:pl-[calc(1.2895rem+1.75rem)] xl:leading-[2.5rem]!">
                    {stripHtml(card.description)}
                  </p>
                )}

                {actionText && (
                  <div className="mt-auto pt-5 xl:pt-6 xl:pl-[calc(1.2895rem+1.75rem)]">
                    <a
                      href={targetHref}
                      className="group inline-flex items-start gap-3 text-brand-sky transition-colors duration-200 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-sky motion-reduce:transition-none"
                    >
                      <span className="font-sans text-base font-semibold leading-[1.375rem] xl:text-[clamp(1.125rem,1rem+0.4167vw,1.5rem)] xl:leading-[calc(5/3)]">
                        {actionText}
                      </span>
                      <span
                        className="mt-1 inline-flex size-7 shrink-0 items-center justify-center transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                        aria-hidden="true"
                      >
                        <span className="inline-flex rotate-90">
                          <GlobalImage
                            src="/images/explore-environments/arrow.svg"
                            alt=""
                            width={14.1667}
                            height={20.9303}
                            unoptimized
                            className="object-contain"
                            containerClassName="bg-transparent"
                          />
                        </span>
                      </span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default ExploreEnvironmentsSection;
