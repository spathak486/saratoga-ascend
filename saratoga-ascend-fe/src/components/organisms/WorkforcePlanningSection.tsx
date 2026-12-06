'use client';

import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import { GlobalImage, Heading, Text } from '@/components/atoms';

import React, { useEffect, useRef, useState } from 'react';

export interface WorkflowCardItem {
  id?: string | number | null;
  documentId?: string | null;
  number?: string | null;
  title: string;
  description: string;
  isHighlighted?: boolean | null;
  actionTone?: 'sky' | 'red' | string | null;
  icon?: {
    url?: string | null;
    alternativeText?: string | null;
  } | null;
}

export interface WorkforcePlanningSectionProps {
  title?: string | null;
  highlightTitle?: string | null;
  variant?: 'orbital' | 'accordion' | null;
  centerImage?: {
    url?: string | null;
    alternativeText?: string | null;
  } | null;
  cards?: WorkflowCardItem[] | null;
}

// Fallback Default Data if CMS cards aren't fully configured yet
const DEFAULT_STEPS: WorkflowCardItem[] = [
  {
    number: '01',
    title: 'Understand',
    description: 'Assess workforce demand, clinical requirements, locations, timelines, and mission priorities.',
    actionTone: 'sky',
  },
  {
    number: '02',
    title: 'Plan',
    description: 'Develop a staffing and engagement model aligned with role requirements and operational needs.',
    actionTone: 'red',
  },
  {
    number: '03',
    title: 'Deploy',
    description: 'Coordinate qualified professionals, readiness activities, onboarding, scheduling, and placement.',
    actionTone: 'sky',
  },
  {
    number: '04',
    title: 'Support',
    description: 'Maintain communication, performance visibility, continuity, and workforce improvement.',
    actionTone: 'red',
  },
];

/** 01 and 03 are blue, 02 and 04 are red, unless the card sets a tone. */
function toneFor(card: WorkflowCardItem, index: number): 'sky' | 'red' {
  if (card.actionTone === 'red' || card.actionTone === 'sky') {
    return card.actionTone;
  }
  return index % 2 === 0 ? 'sky' : 'red';
}

/**
 * Four steps read clockwise: top-left, top-right, bottom-right, bottom-left.
 * Other counts keep the first half on the left and the rest on the right.
 */
function orbitalColumns(cards: WorkflowCardItem[]) {
  if (cards.length === 4) {
    return {
      left: [cards[0], cards[3]],
      right: [cards[1], cards[2]],
    };
  }
  const leftCount = Math.ceil(cards.length / 2);
  return {
    left: cards.slice(0, leftCount),
    right: cards.slice(leftCount),
  };
}

function StepIcon({ number, tone, iconUrl, title }: { number: string; tone: 'sky' | 'red'; iconUrl?: string | null; title?: string }) {
  if (iconUrl) {
    return (
      <GlobalImage
        src={iconUrl}
        alt={title || 'Icon'}
        fill
        sizes="80px"
        className="object-contain"
        containerClassName="size-full bg-transparent"
      />
    );
  }

  const color = tone === 'red' ? '#F01424' : '#2B88D9';
  const numInt = parseInt(number.replace(/\D/g, '') || '1', 10);
  const iconClass = 'size-full';
  const stroke = {
    fill: 'none' as const,
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  if (numInt % 4 === 1) {
    return (
      <svg className={iconClass} viewBox="0 0 48 48" aria-hidden="true">
        <rect x="13" y="10" width="22" height="28" rx="3" {...stroke} />
        <path d="M19 10.5h10a2 2 0 0 1 2 2V16H17v-3.5a2 2 0 0 1 2-2z" {...stroke} />
        <path d="M19 23h10M19 28h10M19 33h7" {...stroke} />
      </svg>
    );
  }

  if (numInt % 4 === 2) {
    return (
      <svg className={iconClass} viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="11" r="3.2" {...stroke} />
        <circle cx="12" cy="31" r="3.2" {...stroke} />
        <circle cx="36" cy="31" r="3.2" {...stroke} />
        <path d="M24 14.2v5.2M15.2 29.2 21.2 20.4M32.8 29.2 26.8 20.4M15.2 31h17.6" {...stroke} />
      </svg>
    );
  }

  if (numInt % 4 === 3) {
    return (
      <svg className={iconClass} viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="17" cy="16" r="3" {...stroke} />
        <circle cx="31" cy="16" r="3" {...stroke} />
        <circle cx="24" cy="13" r="3.4" {...stroke} />
        <path d="M8 34c.6-4 4-6.5 9-6.5 2.2 0 4 .6 5.4 1.6" {...stroke} />
        <path d="M40 34c-.6-4-4-6.5-9-6.5-2.2 0-4 .6-5.4 1.6" {...stroke} />
        <path d="M14.5 34.5c.8-4.2 4-7 9.5-7s8.7 2.8 9.5 7" {...stroke} />
      </svg>
    );
  }

  return (
    <svg className={iconClass} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M14 28c1.2 5 6 8 10 8s8.8-3 10-8" {...stroke} />
      <path d="M12 26c-3 2-4 6-2.2 8.2M36 26c3 2 4 6 2.2 8.2" {...stroke} />
      <rect x="16" y="10" width="16" height="12" rx="3" {...stroke} />
      <path d="M20 16h8M20 19h5" {...stroke} />
    </svg>
  );
}

function OrbitRing() {
  const cx = 200;
  const cy = 200;
  const radius = 176;
  const point = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + radius * Math.sin(rad),
      y: cy - radius * Math.cos(rad),
    };
  };
  const arcPath = (from: number, to: number) => {
    const start = point(from);
    const end = point(to);
    const large = ((to - from + 360) % 360) > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${large} 1 ${end.x} ${end.y}`;
  };
  /*
   * Strokes are 5px. Dots do not join the open top and bottom arcs.
   * Top: left blue ends in a dot, open blue arc, right red starts at a dot.
   * Bottom: lower-right blue ends in a dot, open red arc, lower-left red ends in a dot.
   */
  const arcs: { from: number; to: number; color: string; dot?: number }[] = [
    { from: 252, to: 312, color: '#2B88D9', dot: 312 },
    { from: 336, to: 24, color: '#2B88D9' },
    { from: 48, to: 108, color: '#F01424', dot: 48 },
    { from: 128, to: 164, color: '#2B88D9', dot: 164 },
    { from: 172, to: 210, color: '#F01424' },
    { from: 224, to: 248, color: '#F01424', dot: 224 },
  ];

  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" aria-hidden="true">
      {arcs.map((arc) => {
        const dot = arc.dot === undefined ? null : point(arc.dot);
        return (
          <g key={`${arc.color}-${arc.from}`}>
            <path d={arcPath(arc.from, arc.to)} stroke={arc.color} strokeWidth="5" strokeLinecap="round" fill="none" />
            {dot ? <circle cx={dot.x} cy={dot.y} r="10" fill={arc.color} /> : null}
          </g>
        );
      })}
    </svg>
  );
}

function OrbitPill({
  card,
  index,
  iconSide,
}: {
  card: WorkflowCardItem;
  index: number;
  iconSide: 'left' | 'right';
}) {
  const stepNum = card.number || (index < 9 ? `0${index + 1}` : `${index + 1}`);
  const tone = toneFor(card, index);
  const isRed = tone === 'red';
  // Figma 2633:9114 — 150px icon disc, 80px glyph, pill radius 120.5px, min height 241px
  const icon = (
    <div
      className={`flex size-[4.5rem] shrink-0 items-center justify-center rounded-full sm:size-[5.5rem] xl:size-[9.375rem] ${
        isRed ? 'bg-[#FFD8DB]' : 'bg-[#C8E7FB]'
      }`}
    >
      <div className="flex size-10 items-center justify-center sm:size-12 xl:size-20">
        <StepIcon number={stepNum} tone={tone} iconUrl={card.icon?.url} title={stripHtml(card.title)} />
      </div>
    </div>
  );

  return (
    <div
      className={`flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-[7.53125rem] border border-solid px-4 py-4 transition-shadow duration-300 ease-out hover:shadow-sm motion-reduce:transition-none sm:gap-5 sm:px-5 sm:py-5 xl:min-h-[15.0625rem] xl:gap-[1.3125rem] xl:px-8 xl:py-9 ${
        isRed ? 'border-[#F01424] bg-[#FFF5F6]' : 'border-[#2B88D9] bg-[#EEF7FE]'
      }`}
    >
      {iconSide === 'left' ? icon : null}
      <div
        className={`min-w-0 flex-1 overflow-hidden ${
          iconSide === 'left' ? 'pr-3 sm:pr-5 xl:pr-8' : 'pl-3 sm:pl-5 xl:pl-8'
        }`}
      >
        {/* Figma: Google Sans Flex Bold 24px; 20px gap to title at 1920 */}
        <span
          className={`mb-2 block font-sans text-base font-bold sm:text-lg xl:mb-3 xl:text-[1.5rem] ${
            isRed ? 'text-[#F01424]' : 'text-[#2B88D9]'
          }`}
        >
          {stepNum}
        </span>
        {/* Figma: Google Sans Flex Bold 28px / 28px */}
        <h3
          className={`min-w-0 break-words font-sans text-lg font-bold leading-[1.75rem] sm:text-xl xl:text-[1.75rem] ${
            isRed ? 'text-[#F01424]' : 'text-[#2B88D9]'
          }`}
        >
          <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.title) }} />
        </h3>
        {/* Figma: Google Sans Flex Regular 20px / 28px, Off Black #212121 */}
        <p className="mt-1 line-clamp-3 min-w-0 break-words font-sans text-sm font-normal leading-[20px] text-[#212121] sm:text-base xl:mt-2 xl:text-[1.25rem] xl:font-light xl:leading-7">
          {stripHtml(card.description)}
        </p>
      </div>
      {iconSide === 'right' ? icon : null}
    </div>
  );
}

export function WorkforcePlanningSection({
  title = 'From Workforce Planning to Ongoing Support',
  highlightTitle = 'From Workforce Planning',
  variant = 'orbital',
  centerImage,
  cards,
}: WorkforcePlanningSectionProps) {
  const displayCards: WorkflowCardItem[] =
    cards && cards.length > 0 ? cards : DEFAULT_STEPS;

  const [activeIndex, setActiveIndex] = useState(0);

  // Render title with highlight (highlight in #F01424 Red, non-highlighted in #000000 Black)
  const renderTitle = () => {
    const rawTitle = title?.trim() || 'From Workforce Planning to Ongoing Support';
    const rawHighlight = highlightTitle?.trim() || '';

    if (!rawHighlight) {
      return <span className="text-[#F01424] font-normal">{rawTitle}</span>;
    }

    if (!rawTitle) {
      return <span className="text-[#F01424] font-normal">{rawHighlight}</span>;
    }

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
        return (
          <span key={i} className="text-[#000000] font-normal">
            {part}
          </span>
        );
      });
    }

    return (
      <>
        <span className="text-[#F01424] font-normal">{rawHighlight} </span>
        <span className="text-[#000000] font-normal">{rawTitle}</span>
      </>
    );
  };

  const resolvedCenterImage =
    centerImage?.url || '/images/confident-healthcare-team.png';

  // --- 1. ACCORDION VARIANT (Figma 2310:5769) ---

  if (variant === 'accordion') {
    return (
      <section className="relative mx-auto flex w-full max-w-[120rem] flex-col justify-between overflow-hidden bg-white px-6 py-5 xl:min-h-0 xl:py-[40px] sm:px-8 lg:min-h-[43.125rem] lg:px-[7.5rem]">
        <div className="w-full">
          {/* Figma: DM Serif Text Regular 72 / 1.2 */}
          <div className="mb-14 max-w-[54.875rem] sm:mb-16 lg:mb-20">
            <h2 className="font-serif text-section font-normal tracking-normal text-black max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit">
              <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? 'From Workforce Planning to Ongoing Support') }} />
            </h2>
          </div>
          {/* Mobile Healthcare Clinical Timeline (< lg) */}
          <div className="relative flex flex-col gap-5 before:absolute before:top-14 before:bottom-14 before:left-[1.375rem] before:w-0.5 before:bg-gradient-to-b before:from-[#2B88D9]/40 before:via-[#2B88D9]/25 before:to-transparent lg:hidden">
            {displayCards.map((card, index) => {
              const stepNum = card.number || (index < 9 ? `0${index + 1}` : `${index + 1}`);
              const isRed = toneFor(card, index) === 'red';
              return (
                <div
                  key={card.id ?? card.documentId ?? `m-step-${index}`}
                  className="relative flex items-center gap-3.5"
                >
                  <span
                    className={`relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full font-serif text-lg font-normal text-white ring-4 shadow-sm ${
                      isRed ? 'bg-brand-red ring-brand-red/15' : 'bg-[#2B88D9] ring-[#2B88D9]/15'
                    }`}
                  >
                    {stepNum}
                  </span>
                  <div
                    className={`flex-1 rounded-2xl border border-[#E2E8F0] border-l-4 bg-white p-4 shadow-[0_2px_10px_rgba(15,61,96,0.05)] ${
                      isRed ? 'border-l-brand-red' : 'border-l-[#2B88D9]'
                    }`}
                  >
                    <Heading level={3} size="subtitle" tone="inherit" className="mb-1.5 font-normal text-[#0F172A] uppercase">
                      <span
                        dangerouslySetInnerHTML={{
                          __html: cleanHeadingHtml(card.title),
                        }}
                      />
                    </Heading>
                    <Text size="body" tone="inherit" className="text-[#475569]">
                      {stripHtml(card.description)}
                    </Text>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Figma: 94px column gap; active 602 / inactive 205 */}
          <div className="hidden w-full flex-col items-start gap-8 overflow-x-auto pb-4 pt-2 scrollbar-none sm:gap-10 lg:flex lg:flex-row lg:gap-[5.875rem]">
            {displayCards.map((card, index) => {
              const isActive = activeIndex === index;
              const stepNum = card.number || (index < 9 ? `0${index + 1}` : `${index + 1}`);
              return (
                <div
                  key={card.id ?? card.documentId ?? `step-${index}`}
                  onClick={() => setActiveIndex(index)}
                  className={`group flex shrink-0 cursor-pointer flex-col pt-0 transition-all duration-500 ease-in-out motion-reduce:transition-none ${
                    isActive ? 'w-full lg:w-[37.625rem]' : 'w-full lg:w-[12.8125rem]'
                  }`}
                >
                  <div className="mb-6 h-px w-full bg-[#bbbbbb]" />
                  <div className="flex h-auto flex-row items-center gap-4 overflow-hidden sm:gap-6 lg:h-[17.375rem] lg:gap-[2.6875rem]">
                    {/* Figma: DM Serif Text Regular 358; active #F01424, rest #CCC */}
                    <span
                      className={`font-serif text-[5.5rem] leading-none font-normal transition-colors duration-300 motion-reduce:transition-none lg:text-[22.375rem] ${
                        isActive ? 'text-brand-red' : 'text-[#ccc] hover:text-brand-red/70'
                      }`}
                    >
                      {stepNum}
                    </span>
                    {isActive ? (
                      <div className="flex max-w-[24.875rem] flex-col justify-center">
                        {/* Figma 2308:5399 — DM Serif Text 38px, line-height normal. */}
                        <Heading level={3} size="subtitle" tone="inherit" className="mb-[2.125rem] font-normal text-black uppercase text-[2.375rem]! leading-normal!">
                          <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.title) }} />
                        </Heading>
                        {/* Figma 2308:5400 — Google Sans Flex 24px / 35px. */}
                        <Text size="body" tone="inherit" className="line-clamp-4 min-w-0 break-words font-medium text-black text-[1.5rem]! min-[120rem]:leading-[2.5rem]">
                          {stripHtml(card.description)}
                        </Text>
                      </div>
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

  // Clockwise around the portrait: 01 top-left, 02 top-right, 03 bottom-right, 04 bottom-left.
  const { left: leftCards, right: rightCards } = orbitalColumns(displayCards);
  const cardIndex = (card: WorkflowCardItem) => {
    const index = displayCards.indexOf(card);
    return index < 0 ? 0 : index;
  };

  return (
    <section
      aria-label={stripHtml(title) || 'From Workforce Planning to Ongoing Support'}
      className="relative mx-auto w-full max-w-home overflow-x-clip bg-white px-page py-5 max-sm:px-6! xl:py-[40px]"
    >
      {/* Title — Figma 72px DM Serif; 80px gap to orbital content */}
      <div className="mb-8 w-full text-center sm:mb-10 xl:mb-20">
        <Heading level={2} size="section" tone="inherit" className="mx-auto max-w-[90.125rem] font-normal text-black max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit">
          <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? 'From Workforce Planning to Ongoing Support') }} />
        </Heading>
      </div>

      {/* Figma: ~608px pills + 422px portrait; cards meet the ring via negative column gap */}
      <div
        className="relative mx-auto hidden w-full min-w-0 max-w-home items-center xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(16rem,26.375rem)_minmax(0,1fr)] xl:[column-gap:calc(var(--orbit-ring-inset)*-1)]"
        style={{ '--orbit-ring-inset': 'clamp(0.96rem, 1.32vw, 1.59rem)' } as React.CSSProperties}
      >
        {/* Vertical gap Figma: 589 − 259 − 241 ≈ 89px */}
        <div className="relative z-10 flex min-w-0 flex-col justify-center gap-8 xl:gap-[5.5625rem]">
          {leftCards.map((card) => (
            <OrbitPill
              key={card.id ?? card.documentId ?? card.title}
              card={card}
              index={cardIndex(card)}
              iconSide="left"
            />
          ))}
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[26.375rem]">
          <OrbitRing />
          <div className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[0.375rem] border-white shadow-md">
            <GlobalImage
              src={resolvedCenterImage}
              alt={centerImage?.alternativeText || 'Healthcare Team'}
              fill
              sizes="(max-width: 1280px) 26rem, 422px"
              className="object-cover object-center"
              containerClassName="size-full"
            />
          </div>
        </div>

        <div className="relative z-10 flex min-w-0 flex-col justify-center gap-8 xl:gap-[5.5625rem]">
          {rightCards.map((card) => (
            <OrbitPill
              key={card.id ?? card.documentId ?? card.title}
              card={card}
              index={cardIndex(card)}
              iconSide="right"
            />
          ))}
        </div>
      </div>

      <div className="mx-auto flex w-full min-w-0 max-w-[45rem] flex-col gap-4 sm:gap-5 xl:hidden">
        <div className="mx-auto my-2 size-40 overflow-hidden rounded-full border-4 border-white shadow-md sm:my-3 sm:size-56 md:size-64">
          <GlobalImage
            src={resolvedCenterImage}
            alt={centerImage?.alternativeText || 'Healthcare Team'}
            fill
            sizes="(max-width: 768px) 10rem, 16rem"
            className="object-cover object-center"
            containerClassName="size-full"
          />
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          {displayCards.map((card, index) => (
            <OrbitPill
              key={card.id ?? card.documentId ?? `step-${index}`}
              card={card}
              index={index}
              iconSide="left"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
