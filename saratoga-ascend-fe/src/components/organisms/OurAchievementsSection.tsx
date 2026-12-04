'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import { Container, GlobalImage, Text } from '../atoms';
import {
  AchievementGlassCard,
  type AchievementGlassCardProps,
} from '../molecules/AchievementGlassCard';
import {
  CAROUSEL_SLIDE_CLASS,
  useCardCarousel,
  useDragToScroll,
  useWheelToScroll,
} from '../molecules/CardCarousel';
import { CountUpStat, useInViewReplay } from '../molecules/CountUpStat';
import type { StrapiImage } from '@/lib/schemas';

/** Exactly two plates fill the desktop viewport (one gutter between them).
 *  2px inset on each slide keeps the white stroke inside the overflow clip. */
/** 828 + 27 + 828 inside the 1683px track (Figma Homepage 2243:3498 / 2243:3505). */
const CARD_GAP = '1.6875rem';
const TWO_UP_SLIDE_CLASS = `${CAROUSEL_SLIDE_CLASS} box-border shrink-0 basis-[calc((100%-1.6875rem)/2)] p-[2px]`;
/** One full card per view on mobile. Tablet shows two cards. */
const MOBILE_SLIDE_CLASS = `${CAROUSEL_SLIDE_CLASS} box-border w-full min-w-full shrink-0 grow-0 basis-full md:w-auto md:min-w-0 md:basis-[calc((100%-1rem)/2)]`;
const ACHIEVEMENT_BG = '/images/bg-achievements.gif';
const INTRO_COPY =
  'Connecting cleared, credentialed healthcare professionals with government, military, and local facilities nationwide.';
const DESKTOP_OVERLAY =
  'linear-gradient(237.8deg, rgba(15, 61, 96, 0.8) 29.327%, rgba(240, 20, 36, 0.8) 100%)';
const MOBILE_OVERLAY =
  'linear-gradient(264.65deg, rgba(15, 61, 96, 0.8) 29.327%, rgba(240, 20, 36, 0.8) 100%)';

/** Figma 1899:2374 — 66px ring, 1.375px white stroke, 33px chevron.
 *  Hover fills the circle with the CTA stops reversed (blue at the left,
 *  red at the right) and keeps the chevron white. */
function BandArrow({
  direction,
  onClick,
  className = '',
}: {
  direction: 'prev' | 'next';
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={direction === 'prev' ? 'Previous achievement' : 'Next achievement'}
      onClick={onClick}
      onPointerDown={(event) => event.stopPropagation()}
      onPointerUp={(event) => event.stopPropagation()}
      className={`group flex cursor-pointer items-center justify-center rounded-full border-[1.375px] border-white bg-transparent text-white shadow-[0_1.375px_1.375px_rgba(16,24,40,0.05)] transition-[border-color] duration-200 ease-out hover:border-transparent focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(270deg,var(--color-brand-cta-from)_0.475%,var(--color-brand-cta-to)_102.45%)] opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
      />
      <svg
        width="19.25"
        height="11"
        viewBox="0 0 19.2502 11.0001"
        fill="none"
        className={`relative z-10 ${direction === 'next' ? '-rotate-90' : 'rotate-90'}`}
        aria-hidden="true"
      >
        <path
          d="M17.8751 1.37515C17.8751 1.37515 11.7991 9.62507 9.62503 9.62509C7.45099 9.62511 1.37509 1.37509 1.37509 1.37509"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function Backdrop({ overlay }: { overlay: string }) {
  return (
    <>
      <GlobalImage
        src={ACHIEVEMENT_BG}
        alt=""
        fill
        aria-hidden
        sizes="100vw"
        className="object-cover"
        containerClassName="pointer-events-none absolute inset-0 bg-transparent"
      />
      <div
        className="absolute inset-0"
        style={{ background: overlay }}
        aria-hidden="true"
      />
    </>
  );
}

function AwardsTrack({
  viewportRef,
  slideClassName,
  slides,
  onPrev,
  onNext,
  gap = CARD_GAP,
  dragHandlers,
  isDragging,
  /** When true, slides are direct flex children of the viewport so `min-w-full` = one card. */
  singleSlide = false,
}: {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  slideClassName: string;
  slides: Array<AchievementGlassCardProps & { key: string }>;
  onPrev: () => void;
  onNext: () => void;
  gap?: string;
  dragHandlers?: React.HTMLAttributes<HTMLDivElement>;
  isDragging?: boolean;
  singleSlide?: boolean;
}) {
  const slideNodes = slides.map((slide) => (
    <div
      key={slide.key}
      className={slideClassName}
      role="group"
      aria-roledescription="slide"
      data-carousel-slide
    >
      <AchievementGlassCard
        year={slide.year}
        title={slide.title}
        body={slide.body}
        badgeSrc={slide.badgeSrc}
        badgeAlt={slide.badgeAlt}
        badgeShape={slide.badgeShape}
      />
    </div>
  ));

  return (
    <div
      ref={viewportRef}
      className={`${singleSlide ? 'flex gap-0 md:gap-4' : ''} snap-x snap-mandatory scroll-smooth overflow-x-auto py-1 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden ${
        isDragging ? 'cursor-grabbing select-none' : dragHandlers ? 'cursor-grab' : ''
      }`.trim()}
      role="group"
      aria-roledescription="carousel"
      aria-label="Achievement awards"
      tabIndex={0}
      onDragStart={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          onPrev();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          onNext();
        }
      }}
      {...dragHandlers}
    >
      {singleSlide ? (
        slideNodes
      ) : (
        <div className="flex" style={{ gap }}>
          {slideNodes}
        </div>
      )}
    </div>
  );
}

export interface AchievementCardData {
  documentId?: string;
  referenceTitle?: string | null;
  card?: {
    year?: string | null;
    title?: string | null;
    description?: string | null;
    logo?: StrapiImage | null;
  } | null;
}

export interface AchievementCounterData {
  title?: string | null;
  counter?: string | null;
}

export interface OurAchievementsSectionProps {
  title?: string | null;
  bgImage?: string | null;
  counters?: AchievementCounterData[] | null;
  cards?: AchievementCardData[] | null;
}

/**
 * Achievements band — desktop Homepage 2243:3478 (1920×973), mobile
 * 2105:725 (430×710). Older artboard 2002:1028 was 1920×1334. CMS title,
 * counters, and cards stay as delivered. Backdrop is the local GIF; `bgImage`
 * stays on the props so the registry query is unchanged. Counters roll when
 * the achievements band enters view; they keep the final value while you
 * scroll inside the section (no 000 flash).
 */
export const OurAchievementsSection: React.FC<OurAchievementsSectionProps> = ({
  title,
  counters,
  cards,
}) => {
  const desktop = useCardCarousel({ loop: true });
  const mobile = useCardCarousel({ loop: true });
  const { isDragging, dragHandlers } = useDragToScroll(mobile.viewportRef);
  useWheelToScroll(mobile.viewportRef);
  const {
    ref: bandRef,
    inView: statsInView,
    playId: statsPlayId,
  } = useInViewReplay<HTMLDivElement>();
  const {
    ref: mobileStatsRef,
    inView: mobileStatsInView,
    playId: mobileStatsPlayId,
  } = useInViewReplay<HTMLDivElement>();

  const [activeMobileIndex, setActiveMobileIndex] = React.useState(0);
  const flushTop = usePathname() === '/about-us';

  const headingText = title?.trim() ? title : 'Our Achievements';

  const resolvedCards = React.useMemo<AchievementGlassCardProps[]>(() => {
    if (cards && cards.length > 0) {
      const mapped: AchievementGlassCardProps[] = [];
      for (let idx = 0; idx < cards.length; idx++) {
        const item = cards[idx];
        const c = item.card;
        if (!c && !item.referenceTitle) continue;
        const cleanDesc = c?.description
          ? c.description.replace(/<[^>]*>/g, '').trim()
          : null;
        if (!c?.title?.trim() && !item.referenceTitle) continue;
        mapped.push({
          year: c?.year?.trim() || null,
          title: c?.title?.trim() || item.referenceTitle || null,
          body: cleanDesc || null,
          badgeSrc: c?.logo?.url || null,
          badgeAlt: c?.logo?.alternativeText || c?.title || item.referenceTitle || 'Achievement badge',
          badgeShape: idx % 2 === 0 ? 'round' : 'portrait',
        });
      }
      return mapped;
    }
    return [];
  }, [cards]);

  // Track active slide index on mobile
  React.useEffect(() => {
    const vp = mobile.viewportRef.current;
    if (!vp) return;

    const handleScroll = () => {
      const slide = vp.querySelector<HTMLElement>('[data-carousel-slide]');
      if (!slide) return;
      const slideW = slide.offsetWidth || 1;
      const idx = Math.round(vp.scrollLeft / slideW);
      setActiveMobileIndex(Math.max(0, Math.min(resolvedCards.length - 1, idx % resolvedCards.length)));
    };

    vp.addEventListener('scroll', handleScroll, { passive: true });
    return () => vp.removeEventListener('scroll', handleScroll);
  }, [mobile.viewportRef, resolvedCards.length]);

  const scrollToMobileSlide = (idx: number) => {
    const vp = mobile.viewportRef.current;
    if (!vp) return;
    const slidesElements = vp.querySelectorAll<HTMLElement>('[data-carousel-slide]');
    if (slidesElements[idx]) {
      slidesElements[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      setActiveMobileIndex(idx % resolvedCards.length);
    }
  };

  const slides = React.useMemo(() => {
    if (resolvedCards.length === 1) {
      return [
        { ...resolvedCards[0], key: 'slide-0' },
        { ...resolvedCards[0], key: 'slide-0-dup' },
      ];
    }
    if (resolvedCards.length === 2) {
      return [
        { ...resolvedCards[0], key: 'slide-0' },
        { ...resolvedCards[1], key: 'slide-1' },
        { ...resolvedCards[0], key: 'slide-0-dup' },
        { ...resolvedCards[1], key: 'slide-1-dup' },
      ];
    }
    return resolvedCards.map((c, i) => ({ ...c, key: `slide-${i}` }));
  }, [resolvedCards]);

  const resolvedStats = React.useMemo(() => {
    if (counters && counters.length > 0) {
      return counters
        .filter((c) => Boolean(c.counter || c.title))
        .map((c) => ({
          value: c.counter || '0',
          label: c.title || '',
        }));
    }
    return [];
  }, [counters]);

  return (
    <section
      aria-labelledby="our-achievements-heading"
      className={
        flushTop
          ? 'relative isolate pb-5 xl:pb-[40px]'
          : 'relative isolate py-5 xl:py-[40px]'
      }
    >
      <h2 id="our-achievements-heading" className="sr-only">
        {stripHtml(headingText)}
      </h2>

      <div className="relative hidden w-full xl:flex xl:justify-center">
        <div className="absolute inset-0 w-full h-full">
          <Backdrop overlay={DESKTOP_OVERLAY} />
        </div>

        <div
          ref={bandRef}
          className="relative aspect-[1920/973] w-full max-w-[120rem]"
        >
          <p
            aria-hidden="true"
            className="absolute top-[8.22%] left-1/2 -translate-x-1/2 font-serif text-section whitespace-nowrap text-white [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
            dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(headingText) }}
          />

        <div className="absolute top-[23.43%] left-[6.406%] w-[87.656%] overflow-visible">
          <AwardsTrack
            viewportRef={desktop.viewportRef}
            slideClassName={TWO_UP_SLIDE_CLASS}
            slides={slides}
            onPrev={desktop.scrollPrev}
            onNext={desktop.scrollNext}
          />
        </div>

        <div className="absolute top-[73.69%] left-[6.25%] w-[87.5%]">
          <dl className="flex h-[11.4375rem] items-center justify-between">
            {resolvedStats.map((stat, idx) => (
              <React.Fragment key={`${stat.label}-${idx}`}>
                <div className="flex flex-col items-center text-center">
                  <dd className="font-serif text-[clamp(4rem,6.25vw,120px)] leading-[1.12] tracking-normal text-white">
                    <CountUpStat
                      value={stat.value}
                      active={statsInView}
                      playId={statsPlayId}
                    />
                  </dd>
                  <dt className="mt-4 font-sans text-[clamp(1.5rem,1.66vw,32px)] font-medium whitespace-nowrap text-white">
                    {stat.label}
                  </dt>
                </div>
                {idx < resolvedStats.length - 1 && (
                  <div className="h-[11.4375rem] w-[0.1875rem] bg-white opacity-50" />
                )}
              </React.Fragment>
            ))}
          </dl>
        </div>

          <BandArrow
            direction="prev"
            onClick={desktop.scrollPrev}
            className="absolute top-[41.93%] left-[1.1875rem] z-10 size-[4.125rem]"
          />
          <BandArrow
            direction="next"
            onClick={desktop.scrollNext}
            className="absolute top-[41.93%] right-[1.1875rem] z-10 size-[4.125rem]"
          />
        </div>
      </div>

      {/* Mobile / tablet — Figma 2105:725: pad 20, title↔copy 12, title block→cards 40 */}
      <div className="relative scroll-mt-24 xl:hidden">
        <Backdrop overlay={MOBILE_OVERLAY} />

        <Container className="relative max-sm:px-5! py-5">
          <div className="flex flex-col gap-3">
            <p
              aria-hidden="true"
              className="font-serif text-[2rem] leading-[2.5rem] text-white [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
              dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(headingText) }}
            />
            <Text as="p" size="body" tone="inherit" className="text-base leading-5 text-[#ebebeb] max-xl:leading-[1.375rem]">
              {INTRO_COPY}
            </Text>
          </div>

          <div className="relative mt-10">
            <AwardsTrack
              viewportRef={mobile.viewportRef}
              slideClassName={MOBILE_SLIDE_CLASS}
              slides={slides}
              onPrev={mobile.scrollPrev}
              onNext={mobile.scrollNext}
              gap="0px"
              singleSlide
              dragHandlers={dragHandlers}
              isDragging={isDragging}
            />
            {slides.length > 1 ? (
              <>
                {/* Navigation arrows hidden on mobile (< md), shown on tablet */}
                <BandArrow
                  direction="prev"
                  onClick={mobile.scrollPrev}
                  className="absolute top-[calc(2rem+7.5rem)] left-0 z-50 hidden size-12 -translate-y-1/2 md:top-[calc(4rem+5.625rem)] md:left-1 md:flex md:size-[3.4375rem]"
                />
                <BandArrow
                  direction="next"
                  onClick={mobile.scrollNext}
                  className="absolute top-[calc(2rem+7.5rem)] right-0 z-50 hidden size-12 -translate-y-1/2 md:top-[calc(4rem+5.625rem)] md:right-1 md:flex md:size-[3.4375rem]"
                />

                {/* Mobile Dots Pagination */}
                {resolvedCards.length > 1 && (
                  <div className="mt-5 flex items-center justify-center gap-2 md:hidden" aria-label="Achievements pagination">
                    {resolvedCards.map((_, dotIdx) => {
                      const isActive = dotIdx === activeMobileIndex;
                      return (
                        <button
                          key={`achieve-dot-${dotIdx}`}
                          type="button"
                          aria-label={`Go to slide ${dotIdx + 1}`}
                          aria-current={isActive ? 'true' : undefined}
                          onClick={() => scrollToMobileSlide(dotIdx)}
                          className={`transition-all duration-300 rounded-full focus:outline-none ${
                            isActive
                              ? 'h-2 w-6 bg-white'
                              : 'h-2 w-2 bg-white/40 hover:bg-white/70'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </>
            ) : null}
            {/* Stats Counter Section for Mobile / Tablet */}
            {resolvedStats.length > 0 && (
              <div ref={mobileStatsRef} className="mt-12 w-full pt-8 border-t border-white/20">
                <dl className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-6 text-center">
                  {resolvedStats.map((stat, idx) => (
                    <div key={`m-stat-${stat.label}-${idx}`} className="flex flex-col items-center">
                      <dd className="font-serif text-[clamp(2.5rem,8vw,3.5rem)] leading-none text-white tracking-normal font-normal">
                        <CountUpStat
                          value={stat.value}
                          active={mobileStatsInView}
                          playId={mobileStatsPlayId}
                        />
                      </dd>
                      <dt className="mt-2.5 font-sans text-sm sm:text-base font-medium text-white/90">
                        {stat.label}
                      </dt>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </Container>
      </div>
    </section>
  );
};
