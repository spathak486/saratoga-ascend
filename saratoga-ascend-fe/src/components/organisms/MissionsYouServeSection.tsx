'use client';

import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { GlobalImage, Heading, Section, Text } from '../atoms';

export interface MissionsYouServeCard {
  id?: string | number | null;
  documentId?: string | null;
  number?: string | null;
  title: string;
  description: string;
  image?: {
    url?: string | null;
    alternativeText?: string | null;
  } | string | null;
}

export interface MissionsYouServeSectionProps {
  title?: string | null;
  highlightTitle?: string | null;
  description?: string | null;
  cards?: MissionsYouServeCard[] | null;
}

const DEFAULT_CARDS: MissionsYouServeCard[] = [
  {
    title: 'Federal Government',
    description:
      'Integrated healthcare, workforce, technology, contact center, and program administration support for federal environments.',
    image: '/images/phase4/market-federal-military.png',
  },
  {
    title: 'Defense & Military',
    description:
      'Capabilities aligned to prepared teams, coordinated operations, and reliable mission-support services.',
    image: '/images/Federal & Military.png',
  },
  {
    title: 'Veterans Affairs',
    description:
      'Respectful, responsive services supporting veteran communities and the teams responsible for their care.',
    image: '/images/supporting-missions-doctor.png',
  },
  {
    title: 'State & Local Government (SLED)',
    description:
      'Flexible support aligned to evolving public-service demands, workforce needs, and program priorities.',
    image: '/images/phase4/market-state-local.png',
  },
];

function normalizeImageSrc(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.saratogaascend.com';
    return `${base.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

function cardImage(card: MissionsYouServeCard, index: number): { src: string; alt: string } | null {
  const fromCard =
    typeof card.image === 'string'
      ? card.image
      : card.image && typeof card.image === 'object'
        ? card.image.url
        : null;
  const fallback = DEFAULT_CARDS[index % DEFAULT_CARDS.length]?.image;
  const fromFallback = typeof fallback === 'string' ? fallback : fallback?.url;
  // Live site pairs each CMS card with these photos. Use a CMS file when that card has no paired photo.
  const src = normalizeImageSrc(fromFallback || fromCard || '');
  if (!src) return null;
  const alt =
    typeof card.image === 'object' && card.image?.alternativeText
      ? card.image.alternativeText
      : card.title;
  return { src, alt };
}

/**
 * Built Around the Missions You Serve — Figma 38S6hot17hjBCnXF7CLVCj 2731:11598.
 * Desktop frame is 1920×930. The file has no tablet or mobile frame for this
 * section, and get_motion_context returned no tracks.
 */
export function MissionsYouServeSection({
  title = 'Built Around the Missions You Serve',
  highlightTitle = 'Missions You Serve',
  description = 'Explore the government environments we support and find the information most relevant to your mission.',
  cards,
}: MissionsYouServeSectionProps) {
  const displayCards: MissionsYouServeCard[] = cards && cards.length > 0 ? cards : DEFAULT_CARDS;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeMobileIndex, setActiveMobileIndex] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;

    if (maxScroll > 1) {
      setCanScrollLeft(scrollLeft > 1);
      setCanScrollRight(scrollLeft < maxScroll - 1);
    } else {
      setCanScrollLeft(false);
      setCanScrollRight(false);
    }

    const firstCard = el.querySelector<HTMLElement>('[data-mission-card]');
    if (firstCard) {
      const cardWidth = firstCard.offsetWidth + 16;
      const idx = Math.round(scrollLeft / cardWidth);
      setActiveMobileIndex(Math.max(0, Math.min(displayCards.length - 1, idx)));
    }
  }, [displayCards.length]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [displayCards, updateScrollState]);

  const handleScroll = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-mission-card]');
    const track = el.firstElementChild instanceof HTMLElement ? el.firstElementChild : el;
    const styles = window.getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || '16') || 16;
    const step = (card?.offsetWidth ?? el.clientWidth) + gap;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  const renderTitle = () => {
    const rawTitle = title?.trim() || '';
    const rawHighlight = highlightTitle?.trim() || '';

    if (!rawTitle) return null;

    if (!rawHighlight) {
      return rawTitle;
    }

    const escaped = rawHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'i');

    if (regex.test(rawTitle)) {
      const parts = rawTitle.split(regex);
      return parts.map((part, i) => {
        const text = part.trim();
        if (!text) return null;
        return text.toLowerCase() === rawHighlight.toLowerCase() ? (
          <span key={i} className="block text-brand-red">
            {text}
          </span>
        ) : (
          <span key={i} className="block text-black">
            {text}
          </span>
        );
      });
    }

    return (
      <>
        <span className="block text-black">{rawTitle}</span>
        <span className="block text-brand-red">{rawHighlight}</span>
      </>
    );
  };

  const titleNode = title ? (
    <span className="[&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit" dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title) }} />
  ) : null;

  return (
    <Section
      aria-labelledby={titleNode ? 'missions-you-serve-heading' : undefined}
      tone="surface"
      spacing="none"
      bleed
      className="overflow-x-clip bg-white py-5 xl:py-[40px]"
    >
      {/*
        Frame 2:1128. Top inset 80px, bottom inset 80px. Title starts 103px
        down (80 + 23). Cards start 163px down (80 + 83). Buttons sit 60px
        above the card bottoms. No tablet/mobile frame exists in the file.
      */}
      <div className="relative mx-auto w-full max-w-home overflow-x-clip">
        <div
          className="pointer-events-none absolute top-20 right-[-8.1875rem] hidden h-[39.3125rem] w-[49.6875rem] rounded-[2.6667rem] border-[1.5px] border-brand-red xl:block"
          aria-hidden="true"
        />

        <div className="relative z-10 xl:ps-[var(--spacing-gutter)]">
          <div className="flex flex-col gap-10 xl:grid xl:grid-cols-[minmax(0,clamp(16rem,41.06%,46.1875rem))_minmax(0,1fr)] xl:items-stretch xl:gap-x-[3.75rem]">
            <div className="flex min-w-0 flex-col ps-[var(--spacing-gutter)] pe-[var(--spacing-gutter)] xl:h-full xl:ps-0 xl:pe-0 xl:pt-[1.4375rem]">
              {titleNode ? (
                <Heading
                  id="missions-you-serve-heading"
                  level={2}
                  size="section"
                  tone="inherit"
                  className="max-w-[41.9375rem] text-black max-xl:text-[2rem] max-xl:leading-[2.5rem]"
                >
                  {titleNode}
                </Heading>
              ) : null}

              {description ? (
                <Text
                  as="p"
                  size="sectionLead"
                  tone="inherit"
                  className="mt-3 max-w-[40.25rem] font-normal text-black min-[120rem]:leading-[2.5rem] max-xl:text-base! max-xl:leading-[1.375rem]!"
                >
                  {stripHtml(description)}
                </Text>
              ) : null}

              <div className="mt-[3.75rem] h-[1.5px] w-60 bg-brand-red" aria-hidden="true" />

              <div className="hidden md:flex mt-8 items-center gap-5 xl:mt-auto xl:mb-[3.75rem] xl:self-end">
                <CarouselButton
                  direction="left"
                  label="Previous mission environment"
                  disabled={!canScrollLeft}
                  onClick={() => handleScroll('left')}
                />
                <CarouselButton
                  direction="right"
                  label="Next mission environment"
                  disabled={!canScrollRight}
                  onClick={() => handleScroll('right')}
                />
              </div>
            </div>

            <div className="min-w-0 max-lg:px-[var(--spacing-gutter)] lg:ps-[var(--spacing-gutter)] lg:pe-0 xl:ps-0 xl:pe-0 xl:pt-[5.1875rem]">
              <div
                ref={scrollContainerRef}
                className="@container w-full min-w-0 overflow-x-auto overflow-y-clip scroll-smooth motion-reduce:scroll-auto xl:min-h-[42.9375rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                tabIndex={0}
                aria-label="Government environments"
                onKeyDown={(event) => {
                  if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    handleScroll('right');
                  } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    handleScroll('left');
                  }
                }}
              >
                <div className="flex w-max min-w-full snap-x snap-mandatory items-stretch gap-4 lg:gap-[6px] xl:gap-4 xl:pe-[var(--spacing-gutter)]">
                {displayCards.map((card, idx) => {
                  const photo = cardImage(card, idx);
                  return (
                    <article
                      key={card.id ?? card.documentId ?? `mission-card-${idx}`}
                      data-mission-card
                      className="flex h-auto max-lg:w-[100cqw] shrink-0 snap-start flex-col self-stretch gap-8 rounded-panel border-[1.5px] border-brand-sky bg-[#f1f8ff] p-6 sm:p-8 lg:w-[calc((100cqw-18px)/3.164)] xl:w-[35.9375rem] xl:gap-8 xl:p-[3.375rem]"
                    >
                      <div className="flex min-w-0 flex-col gap-[1.3333rem]">
                        {/* 40px semibold has no Heading step. The section token caps at 72. */}
                        <h3 className="min-w-0 font-sans text-[clamp(1.625rem,1.15rem+1.15vw,2.5rem)] font-semibold break-words text-black">
                          <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.title) }} />
                        </h3>
                        <p
                          className="min-w-0 font-sans text-[clamp(1rem,0.9rem+0.4vw,1.5rem)] font-light break-words text-black"
                          style={{ lineHeight: 1.6667 }}
                        >
                          {stripHtml(card.description)}
                        </p>
                      </div>

                      {/*
                        Figma 2731:11613 — 467×317.333 plate, gradient + #2B88D9
                        ellipse peeking top-left, photo bottom-aligned at 82.275%.
                      */}
                      <div className="relative mt-auto aspect-[467/317.333] w-full shrink-0 overflow-hidden rounded-2xl isolation-isolate">
                        <div
                          className="absolute inset-0 rounded-2xl bg-white"
                          style={{
                            backgroundImage:
                              'linear-gradient(109.1deg, #9ED2FF 19.68%, rgba(192, 226, 255, 0.3) 65.6%, #F1F8FF 82.94%)',
                          }}
                          aria-hidden="true"
                        />
                        <div
                          className="pointer-events-none absolute z-[1] rounded-full bg-brand-sky"
                          style={{
                            width: '24.84%',
                            aspectRatio: '1',
                            left: '-10.57%',
                            top: '-18.49%',
                          }}
                          aria-hidden="true"
                        />
                        {photo ? (
                          <GlobalImage
                            src={photo.src}
                            alt={photo.alt}
                            fill
                            sizes="(max-width: 768px) 80vw, 467px"
                            rounded="2xl"
                            className="object-cover object-center mix-blend-multiply"
                            containerClassName="absolute inset-x-0 bottom-0 z-[2] h-[82.275%] w-full bg-transparent"
                          />
                        ) : null}
                      </div>
                    </article>
                  );
                })}
                </div>
              </div>

              {/* Mobile pagination dots (< md) */}
              {displayCards.length > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2 md:hidden" aria-label="Missions pagination">
                  {displayCards.map((_, dotIdx) => {
                    const isActive = dotIdx === activeMobileIndex;
                    return (
                      <button
                        key={`mission-dot-${dotIdx}`}
                        type="button"
                        aria-label={`Go to slide ${dotIdx + 1}`}
                        onClick={() => {
                          const el = scrollContainerRef.current;
                          if (!el) return;
                          const card = el.querySelector<HTMLElement>('[data-mission-card]');
                          const track = el.firstElementChild instanceof HTMLElement ? el.firstElementChild : el;
                          const styles = window.getComputedStyle(track);
                          const gap = Number.parseFloat(styles.columnGap || styles.gap || '16') || 16;
                          const cardW = (card?.offsetWidth ?? 280) + gap;
                          el.scrollTo({ left: dotIdx * cardW, behavior: 'smooth' });
                          setActiveMobileIndex(dotIdx);
                        }}
                        className={`transition-all duration-300 rounded-full focus:outline-none ${
                          isActive
                            ? 'h-2 w-6 bg-brand-red'
                            : 'h-2 w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function CarouselButton({
  direction,
  label,
  disabled,
  onClick,
}: {
  direction: 'left' | 'right';
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-[1.375px] border-black bg-white text-black shadow-[0_1.375px_1.375px_rgba(16,24,40,0.05)] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy enabled:hover:border-transparent enabled:hover:bg-[linear-gradient(91.647deg,var(--color-brand-cta-from)_0.475%,var(--color-brand-cta-to)_102.45%)] enabled:hover:text-white enabled:focus-visible:border-transparent enabled:focus-visible:bg-[linear-gradient(91.647deg,var(--color-brand-cta-from)_0.475%,var(--color-brand-cta-to)_102.45%)] enabled:focus-visible:text-white enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none sm:max-lg:size-[60px] lg:size-[4.125rem]"
    >
      <svg
        className="size-6 lg:size-[2.0625rem]"
        viewBox="0 0 33 33"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {direction === 'left' ? (
          <path d="M20 24.5L12 16.5L20 8.5" />
        ) : (
          <path d="M13 24.5L21 16.5L13 8.5" />
        )}
      </svg>
    </button>
  );
}

export default MissionsYouServeSection;
