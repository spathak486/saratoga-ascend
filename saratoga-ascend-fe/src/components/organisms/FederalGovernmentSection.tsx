'use client';

import { stripHtml } from '@/lib/utils/text';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { GlobalImage, Heading, Text } from '../atoms';

export interface FederalGovernmentTag {
  text?: string | null;
  title?: string | null;
}

export interface FederalGovernmentCta {
  label?: string | null;
  href?: string | null;
  target?: string | null;
  isExternal?: boolean | null;
}

export interface FederalGovernmentCard {
  id?: string | number | null;
  documentId?: string | null;
  stepNumber?: string | null;
  title?: string | null;
  subheading?: string | null;
  description?: string | null;
  image?: { url?: string | null; alternativeText?: string | null } | string | null;
  tags?: Array<FederalGovernmentTag | string> | null;
  cta?: FederalGovernmentCta | null;
}

export interface FederalGovernmentSectionProps {
  referenceTitle?: string | null;
  title?: string | null;
  cards?: FederalGovernmentCard[] | null;
}

function mediaUrl(image: FederalGovernmentCard['image']): string {
  const raw = typeof image === 'string' ? image : image?.url || '';
  if (!raw) return '';
  if (raw.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.saratogaascend.com';
    return `${base.replace(/\/+$/, '')}${raw}`;
  }
  return raw;
}

function tagLabel(tag: FederalGovernmentTag | string): string {
  return typeof tag === 'string' ? tag : tag.text || tag.title || '';
}

/** Incoming CMS titles may wrap content in p/div tags. */
function cleanHeadingHtml(html: string): string {
  if (!html) return '';
  return html
    .trim()
    .replace(/<\/\s*p\s*>\s*<\s*p(\s+[^>]*)?>/gi, '<br/>')
    .replace(/^<\s*(p|div|h[1-6])(\s+[^>]*)?>/i, '')
    .replace(/<\/\s*(p|div|h[1-6])\s*>$/i, '')
    .trim();
}

/**
 * Stuck cards share one top under the header. A taller card behind the
 * current one is clipped to the current card, so bottoms do not fan out
 * over the next section. Left edges step in by 37.33px. The stack leaves
 * together as the section ends.
 */
const STACK_LEFT_BASE_PX = 0;
const STACK_STEP_PX = 37.333;
const STACK_TOP_FALLBACK_PX = 114;

function headerClearance() {
  const header = document.querySelector('header');
  if (header) {
    const box = header.getBoundingClientRect();
    if (box.height > 0 && getComputedStyle(header).display !== 'none') {
      return Math.round(Math.min(box.height, Math.max(box.bottom, 0)));
    }
  }

  let bottom = 0;
  document.querySelectorAll('div.fixed.top-0').forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    if (getComputedStyle(node).display === 'none') return;
    const pill = node.firstElementChild?.getBoundingClientRect();
    if (pill && pill.height > 0) bottom = Math.max(bottom, pill.bottom);
  });
  return Math.round(bottom || STACK_TOP_FALLBACK_PX);
}

type CardPin = {
  mode: 'flow' | 'fixed';
  top: number;
  left: number;
  width: number;
  height: number;
  maxHeight: number;
};

function pinsEqual(current: CardPin[], next: CardPin[]) {
  if (current.length !== next.length) return false;
  return current.every((pin, index) => {
    const other = next[index];
    return (
      pin.mode === other.mode &&
      Math.abs(pin.top - other.top) < 0.5 &&
      Math.abs(pin.left - other.left) < 0.5 &&
      Math.abs(pin.width - other.width) < 0.5 &&
      Math.abs(pin.height - other.height) < 0.5 &&
      Math.abs(pin.maxHeight - other.maxHeight) < 0.5
    );
  });
}

function OverviewCard({
  card,
  index,
  total,
  pin,
  frameRef,
  cardRef,
}: {
  card: FederalGovernmentCard;
  index: number;
  total: number;
  pin?: CardPin;
  frameRef: (node: HTMLDivElement | null) => void;
  cardRef: (node: HTMLElement | null) => void;
}) {
  const src = mediaUrl(card.image);
  const tags = (card.tags || []).map(tagLabel).filter(Boolean);
  const cta = card.cta;

  const stepCurrent = String(index + 1).padStart(2, '0');
  const stepTotal = String(total).padStart(2, '0');
  const stepParts = card.stepNumber?.includes('/')
    ? card.stepNumber.split('/')
    : null;
  const displayCurrent = stepParts?.[0]?.trim() || stepCurrent;
  const displayTotal = stepParts?.[1]?.trim() || stepTotal;
  const cleanTitle = card.title ? cleanHeadingHtml(card.title) : '';

  const stackLeft = STACK_LEFT_BASE_PX + STACK_STEP_PX * index;
  const pinned = pin?.mode === 'fixed';

  return (
    <div
      ref={frameRef}
      className="relative w-full"
      style={pinned ? { height: pin.height } : undefined}
    >
    <article
      ref={cardRef}
      className="box-border flex max-w-[93.375rem] flex-col overflow-hidden rounded-[1.625rem] border border-brand-sky sm:rounded-[2.625rem]"
      style={
        pinned
          ? {
              position: 'fixed',
              top: pin.top,
              left: pin.left,
              width: pin.width,
              maxHeight: pin.maxHeight > 0 ? pin.maxHeight : undefined,
              zIndex: index + 1,
              background:
                'linear-gradient(90deg, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)), #91CCFF',
            }
          : {
              position: 'relative',
              marginLeft: stackLeft,
              width: `calc(100% - ${stackLeft}px)`,
              zIndex: index + 1,
              background:
                'linear-gradient(90deg, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)), #91CCFF',
            }
      }
    >
          <div className="flex w-full flex-col gap-4 p-4 sm:gap-8 sm:p-8 xl:gap-0 xl:px-0 xl:pt-16 xl:pr-[3.6875rem] xl:pb-16 xl:pl-20">
            <div className="inline-flex h-10 w-fit items-center justify-center rounded-[4.1667rem] border-[1.333px] border-[#fff7e4] bg-[#212121] px-4 py-1.5 sm:h-[3.1875rem] sm:px-[1.333rem] sm:py-2">
              <span className="font-sans text-xl leading-7 font-medium text-white sm:text-[1.75rem] sm:leading-[2.1875rem]">
                {displayCurrent}
              </span>
              <span className="font-sans text-xl leading-7 text-white sm:text-[1.75rem] sm:leading-[2.1875rem]">
                /
              </span>
              <span className="font-sans text-xl leading-7 text-[#767676] sm:text-[1.75rem] sm:leading-[2.1875rem]">
                {displayTotal}
              </span>
            </div>

            {/* Badge→title ≈ 24.7px; title→media/subhead ≈ 60px; media 653×499 */}
            <div className="grid w-full grid-cols-1 gap-4 sm:gap-8 xl:mt-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,min(40.8125rem,48%))] xl:items-start xl:gap-x-6 xl:gap-y-0">
              {cleanTitle ? (
                <Heading
                  level={2}
                  size="subtitle"
                  tone="inherit"
                  className="min-w-0 text-[#212121] max-xl:text-[1.25rem] max-xl:leading-[1.625rem] xl:col-start-1 xl:row-start-1 xl:self-center xl:text-[2.75rem] xl:leading-[1.2] [&_span[style*='color']]:font-semibold"
                >
                  <span dangerouslySetInnerHTML={{ __html: cleanTitle }} />
                </Heading>
              ) : (
                <div className="xl:col-start-1 xl:row-start-1" />
              )}

              <div
                className="hidden min-w-0 items-center xl:col-start-2 xl:row-start-1 xl:flex xl:self-center"
                aria-hidden="true"
              >
                <span className="size-[0.889rem] shrink-0 rounded-full bg-brand-sky" />
                <span className="h-[0.1669rem] min-w-0 flex-1 bg-brand-sky" />
              </div>

              <div className="flex min-w-0 flex-col xl:col-start-1 xl:row-start-2 xl:mt-[3.75rem]">
                {card.subheading ? (
                  <h3 className="max-w-[42.4375rem] font-sans text-[1.125rem] font-semibold leading-6 text-[#212121] lg:max-w-full xl:max-w-[42.4375rem] xl:text-[clamp(1.5rem,1.1rem+1.1vw,2.375rem)] xl:leading-[1.2]">
                    {card.subheading}
                  </h3>
                ) : null}
                {card.description ? (
                  <Text
                    size="lead"
                    tone="inherit"
                    className="mt-3 line-clamp-5 max-w-[40.25rem] font-normal leading-[2.5rem] text-black max-xl:text-base max-xl:leading-[1.375rem] sm:mt-5 lg:max-w-full xl:max-w-[40.25rem] xl:line-clamp-none"
                  >
                    {stripHtml(card.description)}
                  </Text>
                ) : null}
                {tags.length > 0 ? (
                  <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-3 sm:mt-8 sm:gap-y-4 xl:mt-auto xl:pt-8">
                    {tags.map((tag, tagIndex) => (
                      <span
                        key={`${tag}-${tagIndex}`}
                        className="inline-flex items-center justify-center rounded-[3.75rem] border border-brand-sky bg-[rgba(43,136,217,0.03)] px-5 py-1.5 font-sans text-nav leading-[2.222] font-medium text-black transition-colors duration-200 hover:bg-brand-sky hover:text-white"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : cta?.label || cta?.href ? (
                  <a
                    href={cta.href || '/solutions'}
                    target={cta.target || '_self'}
                    rel={cta.isExternal ? 'noopener noreferrer' : undefined}
                    className="group mt-4 inline-flex items-center gap-3 text-brand-sky transition-colors duration-200 hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy sm:mt-8 xl:mt-auto xl:pt-8"
                  >
                    <span className="font-sans text-[1.25rem] leading-[2.5rem] font-bold sm:text-[1.5rem]">
                      {cta.label || 'Explore Relevant Capabilities'}
                    </span>
                    <svg
                      width="30"
                      height="30"
                      viewBox="0 0 30 30"
                      fill="none"
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-2 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    >
                      <path
                        d="M5 15H25M25 15L17.5 7.5M25 15L17.5 22.5"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                ) : null}
              </div>

              {src ? (
                <div className="relative aspect-[3/2] w-full min-w-0 overflow-hidden rounded-[1.5rem] border-[1.333px] border-brand-sky sm:aspect-[653/499] sm:rounded-[2.5rem] lg:aspect-[3/2] xl:aspect-[653/499] xl:col-start-2 xl:row-start-2 xl:mt-[3.75rem]">
                  <GlobalImage
                    src={src}
                    alt={
                      card.image && typeof card.image === 'object'
                        ? card.image.alternativeText || card.title || ''
                        : card.title || ''
                    }
                    fill
                    sizes="(max-width: 1280px) 100vw, 653px"
                    className="object-cover"
                    containerClassName="absolute inset-0"
                  />
                </div>
              ) : (
                <div
                  className="hidden aspect-[653/499] w-full xl:col-start-2 xl:row-start-2 xl:mt-[3.75rem] xl:block"
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
    </article>
    </div>
  );
}

function CardStack({ slides }: { slides: FederalGovernmentCard[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const frames = useRef<Array<HTMLDivElement | null>>([]);
  const cardNodes = useRef<Array<HTMLElement | null>>([]);
  const [pins, setPins] = useState<CardPin[]>([]);

  useLayoutEffect(() => {
    const measure = () => {
      const section = sectionRef.current;
      if (!section) return;
      const count = slides.length;
      const heights = cardNodes.current.map((node) => node?.scrollHeight ?? 0);
      const clearance = headerClearance();
      let front = -1;
      for (let index = 0; index < count; index += 1) {
        const frame = frames.current[index];
        if (!frame) continue;
        if (frame.getBoundingClientRect().top <= clearance + 1) front = index;
      }

      const frontHeight = heights[Math.max(front, 0)] || 0;
      const anchor = clearance + frontHeight;
      const release = Math.max(0, anchor - section.getBoundingClientRect().bottom);
      const top = clearance - release;

      const next: CardPin[] = slides.map((_, index) => {
        const frame = frames.current[index];
        const stackLeft = STACK_LEFT_BASE_PX + STACK_STEP_PX * index;
        const height = heights[index] || 0;
        const maxHeight = front > index ? frontHeight : 0;
        if (!frame) {
          return { mode: 'flow', top, left: 0, width: 0, height, maxHeight: 0 };
        }
        const frameRect = frame.getBoundingClientRect();
        const width = Math.max(0, frame.clientWidth - stackLeft);
        const left = frameRect.left + stackLeft;
        if (front >= index && frameRect.top <= clearance + 1) {
          return { mode: 'fixed', top, left, width, height, maxHeight };
        }
        return { mode: 'flow', top, left, width, height, maxHeight: 0 };
      });

      setPins((current) => (pinsEqual(current, next) ? current : next));
    };

    let frameId = 0;
    const onScroll = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = 0;
        measure();
      });
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onScroll);
    const section = sectionRef.current;
    const observer = new ResizeObserver(onScroll);
    if (section) observer.observe(section);

    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
      observer.disconnect();
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [slides.length]);

  return (
    <div ref={sectionRef} className="relative w-full">
      {slides.map((card, index) => (
        <OverviewCard
          key={card.documentId || card.id || `${stripHtml(card.title)}-${index}`}
          card={card}
          index={index}
          total={slides.length}
          pin={pins[index]}
          frameRef={(node) => {
            frames.current[index] = node;
          }}
          cardRef={(node) => {
            cardNodes.current[index] = node;
          }}
        />
      ))}
    </div>
  );
}

export function FederalGovernmentSection({
  title,
  cards,
}: FederalGovernmentSectionProps) {
  const slides = (cards || []).filter((card) => card.title || card.description);
  if (slides.length === 0) return null;

  return (
    <section
      aria-label={title || 'Federal Government Mission Overview'}
      className="relative mx-auto w-full max-w-home overflow-visible bg-transparent px-page py-5 xl:py-[40px]"
    >
      {title ? (
        <div className="mb-5 max-w-[93.375rem] text-center xl:mb-[3.75rem] xl:text-left">
          <h2 className="font-serif text-section font-normal text-[#212121] max-xl:text-[2rem] max-xl:leading-[2.5rem]">
            {stripHtml(title)}
          </h2>
        </div>
      ) : null}
      <CardStack slides={slides} />
    </section>
  );
}

export default FederalGovernmentSection;
