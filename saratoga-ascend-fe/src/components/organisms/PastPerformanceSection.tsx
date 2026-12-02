'use client';

import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import React, { useEffect, useState } from 'react';
import { Heading, Section, Text } from '../atoms';
import {
  CAROUSEL_SLIDE_CLASS,
  useCardCarousel,
  useDragToScroll,
} from '../molecules/CardCarousel';
import { CircleControl } from '../molecules/CircleControl';
import { PastPerformanceCard } from '../molecules/PastPerformanceCard';

function normalizeImageSrc(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'http://localhost:1337';
    return `${base.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

/** Four 411px plates and three 12px gaps fill the 1680px row. Mobile: 380px
 *  plates with a 10px peek of the next card (Figma 2105:768). */
const SLIDE_CLASS = `${CAROUSEL_SLIDE_CLASS} box-border basis-full md:basis-[calc((100%-0.75rem)/2)] xl:basis-[calc((100%-2.25rem)/4)] max-xl:!w-[min(23.75rem,calc(100vw-3.125rem))] max-xl:!basis-[min(23.75rem,calc(100vw-3.125rem))] max-xl:!shrink-0`;

export interface PastPerformanceCaseStudy {
  id?: string;
  documentId?: string;
  title: string;
  slug?: string;
  summary?: string | null;
  body?: string;
  imageSrc?: string;
  image?: { url: string; alternativeText?: string | null } | null;
  href?: string;
}

export interface PastPerformanceSectionProps {
  heading?: string | null;
  subheading?: string | null;
  caseStudies?: PastPerformanceCaseStudy[] | null;
}

/**
 * Past Performance (Figma 2002:1085 / mobile 2105:764).
 * Completely dynamic section driven by Strapi CMS Case Studies.
 */
export const PastPerformanceSection: React.FC<PastPerformanceSectionProps> = ({
  heading,
  subheading,
  caseStudies,
}) => {
  const { viewportRef, scrollPrev, scrollNext } = useCardCarousel({
    loop: true,
  });
  const { isDragging, dragHandlers } = useDragToScroll(viewportRef);
  const [active, setActive] = useState(0);

  const slides = React.useMemo(() => {
    if (!caseStudies || caseStudies.length === 0) return [];
    const formatted = caseStudies.map((cs, idx) => ({
      id: cs.documentId || cs.slug || cs.id || `cs-${idx}`,
      title: cs.title,
      body: cs.summary || cs.body || '',
      imageSrc: normalizeImageSrc(cs.image?.url || cs.imageSrc),
      href: cs.href || (cs.slug ? (cs.slug.startsWith('/') ? cs.slug : `/${cs.slug}`) : undefined),
      key: `cs-${idx}`,
    }));
    return formatted;
  }, [caseStudies]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const syncActive = () => {
      const slideNodes = Array.from(
        viewport.querySelectorAll<HTMLElement>('[data-carousel-slide]'),
      );
      if (slideNodes.length === 0) return;
      const origin = viewport.getBoundingClientRect().left;
      let best = 0;
      let bestDist = Infinity;
      slideNodes.forEach((slide, index) => {
        const dist = Math.abs(slide.getBoundingClientRect().left - origin);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      setActive(best);
    };

    syncActive();
    viewport.addEventListener('scroll', syncActive, { passive: true });
    window.addEventListener('resize', syncActive);
    return () => {
      viewport.removeEventListener('scroll', syncActive);
      window.removeEventListener('resize', syncActive);
    };
  }, [viewportRef, slides]);

  if (!heading && slides.length === 0) {
    return null;
  }

  return (
    <Section
      aria-labelledby="past-performance-heading"
      tone="surface"
      spacing="none"
      className="py-5 xl:mb-[2.125rem] xl:py-10"
      containerClassName="max-sm:px-5!"
    >
      <div className="flex flex-col gap-10 max-xl:gap-[1.875rem]">
        {(heading || subheading) && (
          <div className="flex flex-col gap-3">
            {heading && (
              <Heading
                id="past-performance-heading"
                level={2}
                size="section"
                tone="inherit"
                className="text-brand-cta-from max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
              >
                <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(heading) }} />
              </Heading>
            )}
            {subheading && (
              <Text
                size="sectionLead"
                tone="inherit"
                className="text-ink max-xl:text-base max-xl:leading-[1.375rem]"
              >
                {subheading}
              </Text>
            )}
          </div>
        )}

        {slides.length > 0 && (
          <>
            <div
              ref={viewportRef}
              className={`snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy [&::-webkit-scrollbar]:hidden max-sm:-mr-5 ${
                isDragging ? 'cursor-grabbing select-none' : 'max-xl:cursor-grab'
              }`}
              role="group"
              aria-roledescription="carousel"
              aria-label="Past performance projects"
              tabIndex={0}
              onDragStart={(event) => event.preventDefault()}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft') {
                  event.preventDefault();
                  scrollPrev();
                } else if (event.key === 'ArrowRight') {
                  event.preventDefault();
                  scrollNext();
                }
              }}
              {...dragHandlers}
            >
              <div className="flex items-start gap-3 max-xl:gap-[1.125rem]">
                {slides.map((slide, index) => (
                  <div
                    key={slide.key}
                    className={SLIDE_CLASS}
                    role="group"
                    aria-roledescription="slide"
                    data-carousel-slide
                  >
                    <PastPerformanceCard
                      title={slide.title}
                      body={slide.body}
                      imageSrc={slide.imageSrc}
                      href={slide.href}
                      expanded={index === active}
                    />
                  </div>
                ))}
              </div>
            </div>

            {slides.length > 1 && (
              <>
                {/* Desktop / Tablet Circle Controls: hidden on mobile */}
                <div className="hidden md:flex justify-center gap-6 max-xl:gap-[1.875rem]">
                  <CircleControl
                    label="Previous project"
                    direction="prev"
                    tone="iconPlay"
                    onClick={scrollPrev}
                    className="transition-transform duration-150 hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100"
                  />
                  <CircleControl
                    label="Next project"
                    direction="next"
                    tone="iconPlay"
                    onClick={scrollNext}
                    className="transition-transform duration-150 hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100"
                  />
                </div>

                {/* Mobile Pagination Dots */}
                <div className="mt-2 flex items-center justify-center gap-2 md:hidden" aria-label="Past performance pagination">
                  {caseStudies && caseStudies.map((_, dotIdx) => {
                    const isActive = dotIdx === (active % caseStudies.length);
                    return (
                      <button
                        key={`past-perf-dot-${dotIdx}`}
                        type="button"
                        aria-label={`Go to slide ${dotIdx + 1}`}
                        onClick={() => {
                          const vp = viewportRef.current;
                          if (!vp) return;
                          const slide = vp.querySelector<HTMLElement>('[data-carousel-slide]');
                          if (slide) {
                            const slideW = slide.offsetWidth + 18;
                            vp.scrollTo({ left: dotIdx * slideW, behavior: 'smooth' });
                            setActive(dotIdx);
                          }
                        }}
                        className={`transition-all duration-300 rounded-full focus:outline-none ${
                          isActive
                            ? 'h-2 w-6 bg-brand-cta-from'
                            : 'h-2 w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                        }`}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Section>
  );
};
