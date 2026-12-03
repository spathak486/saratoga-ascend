'use client';

import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';

import React, { useState, useEffect, useRef } from 'react';
import { GlobalImage } from '../atoms';

export interface MissionVisionPromiseCard {
  id?: string;
  title: string;
  description: string;
  isHighlighted?: boolean | null;
  icon?: { url: string; alternativeText?: string | null } | string | null;
}

export interface MissionVisionPromiseSectionProps {
  title?: string | null;
  highlightTitle?: string | null;
  description?: string | null;
  bgWatermarkImage?: string | null;
  cards?: MissionVisionPromiseCard[] | null;
}

function normalizeImageSrc(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.saratogaascend.com';
    return `${base.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

const DEFAULT_TITLE = 'Our Mission, Vision & Promise';
const DEFAULT_HIGHLIGHT = 'Mission, Vision & Promise';
const DEFAULT_DESCRIPTION =
  'What drives us, where we’re going, and how we deliver lasting impact for the communications we serve.';
const DEFAULT_BG = '/images/mission-vision-promise-bg.png';

const DEFAULT_CARDS: MissionVisionPromiseCard[] = [
  {
    id: 'mission',
    title: 'Our Mission',
    description:
      'To support healthcare and government organizations with capable people, connected services, and dependable execution—helping essential programs serve their communities with care and consistency.',
  },
  {
    id: 'vision',
    title: 'Our Vision',
    description:
      'To be a trusted partner known for bringing people and practical expertise together, adapting to evolving needs, and contributing to stronger, more responsive public and healthcare services.',
  },
  {
    id: 'promise',
    title: 'Our Promise',
    description:
      'We approach each responsibility with respect, transparency, and ownership. We listen, communicate clearly, and stay focused on the outcomes agreed with the organizations and people we support.',
  },
];

/* Figma Card 1 Icon: Mission Target / Bullseye (mission_1628579 1) in #2B88D9 */
function TargetIcon({ className = 'size-[clamp(44px,3.2vw,62px)] text-[#2B88D9]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} stroke="currentColor" strokeWidth="2.5">
      {/* Outer target ring */}
      <circle cx="24" cy="24" r="19" strokeLinecap="round" strokeWidth="2.2" opacity="0.6" />
      {/* Intermediate ring */}
      <circle cx="24" cy="24" r="13" strokeLinecap="round" strokeWidth="2.4" />
      {/* Bullseye inner ring */}
      <circle cx="24" cy="24" r="7" strokeLinecap="round" strokeWidth="2.4" />
      {/* Center point */}
      <circle cx="24" cy="24" r="2.5" fill="currentColor" />
      {/* Upper-right arrow notch */}
      <path d="M33 15L41 7M41 7H33M41 7V15" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.8" />
    </svg>
  );
}

/* Figma Card 2 Icon: Eye (eye_65000 1) in #2B88D9 */
function EyeIcon({ className = 'size-[clamp(44px,3.2vw,62px)] text-[#2B88D9]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} stroke="currentColor" strokeWidth="2.5">
      {/* Eye shape outline */}
      <path
        d="M5 24C10 14 16.5 9 24 9C31.5 9 38 14 43 24C38 34 31.5 39 24 39C16.5 39 10 34 5 24Z"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
      />
      {/* Iris */}
      <circle cx="24" cy="24" r="7.5" strokeLinecap="round" strokeWidth="2.5" />
      {/* Pupil */}
      <circle cx="24" cy="24" r="3.5" fill="currentColor" />
    </svg>
  );
}

/* Figma Card 3 Icon: Handshake (hand-shake_9139529 1) in #2B88D9 */
function HandshakeIcon({ className = 'size-[clamp(44px,3.2vw,62px)] text-[#2B88D9]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} stroke="currentColor" strokeWidth="2.4">
      {/* Left arm */}
      <path d="M7 21L14.5 15.5L22.5 21.5L18.5 25.5L13 21" strokeLinecap="round" strokeLinejoin="round" />
      {/* Right arm */}
      <path d="M41 21L33.5 15.5L25.5 21.5L29.5 25.5L35 21" strokeLinecap="round" strokeLinejoin="round" />
      {/* Clasped palms */}
      <path
        d="M18.5 25.5L23.5 30.5C24.3 31.3 25.7 31.3 26.5 30.5L31 26"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M21 21.5L25.5 26" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24.5 18L29 22.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Trust verification badge at top */}
      <circle cx="24" cy="10" r="5.5" strokeLinecap="round" fill="currentColor" fillOpacity="0.12" strokeWidth="2.2" />
      <path d="M21.5 10L23.5 12L26.5 8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
    </svg>
  );
}

function FallbackCardIcon({ index }: { index: number }) {
  if (index === 0) return <TargetIcon />;
  if (index === 1) return <EyeIcon />;
  return <HandshakeIcon />;
}

// Background colors from Figma Rectangle 40122:
const BADGE_BG_COLORS = ['#F8F4F7', '#E5F0FB', '#F8F4F7'];

function CardIconRenderer({
  iconUrl,
  altText,
  title,
  index,
}: {
  iconUrl: string;
  altText?: string | null;
  title: string;
  index: number;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [iconUrl]);

  if (!iconUrl || imgError) {
    return <FallbackCardIcon index={index} />;
  }

  return (
    <div className="relative size-[clamp(44px,3.2vw,62px)]">
      <GlobalImage
        src={iconUrl}
        alt={altText || title}
        fill
        unoptimized
        sizes="62px"
        className="object-contain!"
        containerClassName="size-full bg-transparent!"
        onError={() => setImgError(true)}
      />
    </div>
  );
}

export const MissionVisionPromiseSection: React.FC<MissionVisionPromiseSectionProps> = ({
  title,
  highlightTitle,
  description,
  bgWatermarkImage,
  cards,
}) => {
  if (!cards || cards.length === 0) {
    return null;
  }

  const finalTitle = title || '';
  const finalHighlight = highlightTitle || '';
  const finalDescription = description || '';

  const resolvedBg = normalizeImageSrc(bgWatermarkImage) || DEFAULT_BG;
  const [bgSrc, setBgSrc] = useState<string>(resolvedBg);

  // Dynamic hover state: tracks which card is currently hovered
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const mobileViewportRef = useRef<HTMLDivElement | null>(null);
  const [activeMobileIndex, setActiveMobileIndex] = useState(0);

  useEffect(() => {
    const vp = mobileViewportRef.current;
    if (!vp) return;
    const onScroll = () => {
      const slideW = vp.clientWidth || 1;
      const idx = Math.round(vp.scrollLeft / slideW);
      setActiveMobileIndex(Math.max(0, Math.min(cards.length - 1, idx)));
    };
    vp.addEventListener('scroll', onScroll, { passive: true });
    return () => vp.removeEventListener('scroll', onScroll);
  }, [cards.length]);

  const scrollToMobileCard = (idx: number) => {
    const vp = mobileViewportRef.current;
    if (!vp) return;
    vp.scrollTo({ left: idx * vp.clientWidth, behavior: 'smooth' });
    setActiveMobileIndex(idx);
  };

  useEffect(() => {
    setBgSrc(normalizeImageSrc(bgWatermarkImage) || DEFAULT_BG);
  }, [bgWatermarkImage]);

  // Render title with highlight: "Our " in #000000, "Mission, Vision & Promise" in #D31E2D
  const renderTitle = () => {
    const rawTitle = title?.trim() || '';
    const rawHighlight = highlightTitle?.trim() || '';

    if (!rawTitle && !rawHighlight) return null;

    if (!rawHighlight) {
      return rawTitle;
    }

    if (!rawTitle) {
      return <span className="text-[#D31E2D] font-normal">{rawHighlight}</span>;
    }

    const escapedHighlight = rawHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedHighlight})`, 'i');

    if (regex.test(rawTitle)) {
      const parts = rawTitle.split(regex);
      return parts.map((part, i) => {
        if (part.toLowerCase() === rawHighlight.toLowerCase()) {
          return (
            <span key={i} className="text-[#D31E2D] font-normal">
              {part}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      });
    }

    // If highlightTitle is separate from title (e.g. title: "Our", highlightTitle: "Mission, Vision & Promise")
    return (
      <>
        <span>{rawTitle} </span>
        <span className="text-[#D31E2D] font-normal">{rawHighlight}</span>
      </>
    );
  };

  return (
    <section
      aria-label={finalTitle}
      /* Figma: width: 1920px; height: 990px; background: #F6F6F6; */
      className="relative mx-auto my-0 flex w-full max-w-[120rem] flex-col justify-center overflow-hidden bg-[#F6F6F6] py-5 xl:py-[40px] lg:min-h-[clamp(850px,51.56vw,990px)]"
    >
      {/* Background Graphic: Figma ChatGPT Image Oct 5, 2026, 10_17_40 PM 1 */}
      <div className="absolute inset-0 w-full h-full pointer-events-none select-none z-0">
        <GlobalImage
          src={bgSrc}
          alt="Mission Vision & Promise background decoration"
          fill
          sizes="100vw"
          className="object-top lg:object-center opacity-85"
          containerClassName="size-full bg-transparent!"
          onError={() => {
            if (bgSrc !== DEFAULT_BG) {
              setBgSrc(DEFAULT_BG);
            }
          }}
        />
      </div>

      {/* Main Content Layout (1920px canvas, 120px side margins = 1680px width) */}
      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-[clamp(2.5rem,6.25vw,7.5rem)]">
        
        {/* Frame 2147226356 / Frame 610: Header Section */}
        <div className="mb-8 flex max-w-[105rem] flex-col items-start gap-3 lg:mb-[clamp(2rem,3.125vw,3.75rem)]">
          {/* Heading: Figma DM Serif Text, 72px, line-height: 120% (86px), color: #000000 */}
          <h2 className="font-serif font-normal text-section text-brand-navy tracking-tight max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit">
            <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? '') }} />
          </h2>

          {/* Subheading: Figma Google Sans Flex, 30px, line-height: 40px (133%), color: #000000, max-w: 917px */}
          {finalDescription && (
            <p className="max-w-[57.3125rem] font-sans text-section-lead font-normal text-black max-xl:text-base max-xl:leading-[1.375rem]">
              {finalDescription}
            </p>
          )}
        </div>

        {/* Group 2085665691: Mobile carousel (< md), Grid on md+ */}
        <div
          ref={mobileViewportRef}
          className="flex snap-x snap-mandatory overflow-x-auto gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 lg:gap-[clamp(1rem,1.35vw,1.625rem)] md:overflow-visible w-full max-w-[105.25rem]"
        >
          {cards.map((card, index) => {
            const iconUrl =
              typeof card.icon === 'string'
                ? normalizeImageSrc(card.icon)
                : card.icon?.url
                ? normalizeImageSrc(card.icon.url)
                : '';

            // Card is highlighted ONLY when hovered
            const isCardHighlighted = hoveredIndex === index;

            const badgeBgClass =
              index % 2 === 1 ? 'bg-[#E5F0FB]' : 'bg-[#F8F4F7]';

            return (
              /* Figma 2310:5627 / 2231:8635: 544×592, pad 60×49, icon→title 16, title→rule 9, rule→body 23 */
              <div
                key={card.id || `card-${index}`}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{
                  backdropFilter: isCardHighlighted ? 'none' : 'blur(15.5px)',
                  WebkitBackdropFilter: isCardHighlighted ? 'none' : 'blur(15.5px)',
                }}
                className={`group relative flex min-w-0 w-full max-md:min-w-full max-md:shrink-0 max-md:snap-center flex-col items-center justify-start overflow-hidden text-center min-h-[clamp(28.75rem,30.83vw,37rem)] py-[clamp(2.5rem,3.125vw,3.75rem)] px-[clamp(1.5rem,2.55vw,3.0625rem)] border-2 border-[#2B88D9] rounded-[2.1875rem] cursor-pointer transition-all duration-300 ease-out select-none ${
                  isCardHighlighted
                    ? 'bg-[#2B88D9] text-white shadow-[0_22px_55px_rgba(43,136,217,0.38)] -translate-y-2'
                    : 'bg-[rgba(249,251,254,0.7)] text-black shadow-[0_10px_35px_rgba(43,136,217,0.08)] translate-y-0'
                }`}
              >
                {/* Figma Rectangle 40122: ~121×121 circle, border 2.24px #2B88D9 */}
                <div
                  className={`mb-4 flex size-[clamp(5.625rem,6.3vw,7.5625rem)] shrink-0 items-center justify-center rounded-full border-[0.14rem] p-2 transition-all duration-300 ${
                    isCardHighlighted
                      ? 'scale-105 border-white bg-white shadow-md'
                      : `${badgeBgClass} scale-100 border-[#2B88D9]`
                  }`}
                >
                  <CardIconRenderer
                    iconUrl={iconUrl}
                    altText={typeof card.icon !== 'string' ? card.icon?.alternativeText : stripHtml(card.title)}
                    title={stripHtml(card.title)}
                    index={index}
                  />
                </div>

                {/* Title: DM Serif 52, tracking -1px */}
                <h3
                  className={`w-full min-w-0 break-words font-serif text-[clamp(2rem,2.7vw,3.25rem)] font-normal leading-normal tracking-[-0.0625rem] text-center transition-colors duration-300 xl:text-[3.25rem] ${
                    isCardHighlighted ? 'text-white' : 'text-[#2B88D9]'
                  }`}
                >
                  <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.title) }} />
                </h3>

                {/* Rectangle 40131: 146×4, radius 10 — 9px under title */}
                <div
                  className={`mt-[0.5625rem] h-1 shrink-0 rounded-[0.625rem] transition-all duration-300 ${
                    isCardHighlighted
                      ? 'w-[clamp(6.875rem,8.5vw,10.25rem)] bg-white'
                      : 'w-[clamp(5.625rem,7.6vw,9.125rem)] bg-[#2B88D9]'
                  }`}
                />

                {/* Body: 24px / 1.6 — 23px under rule */}
                <p
                  className={`mt-[1.4375rem] w-full min-w-0 break-words text-center font-sans text-[clamp(0.95rem,0.85rem+0.4vw,1.5rem)] font-normal leading-[1.6] transition-colors duration-300 max-xl:text-base! max-xl:leading-[1.375rem]! xl:text-[1.5rem] xl:leading-[1.6] ${
                    isCardHighlighted ? 'text-white' : 'text-black'
                  }`}
                >
                  {stripHtml(card.description)}
                </p>
              </div>
            );
          })}
        </div>

        {/* Mobile pagination dots */}
        {cards.length > 1 && (
          <div className="mt-5 flex items-center justify-center gap-2 md:hidden" aria-label="Mission, Vision & Promise pagination">
            {cards.map((_, dotIdx) => {
              const isActive = dotIdx === activeMobileIndex;
              return (
                <button
                  key={`mvp-dot-${dotIdx}`}
                  type="button"
                  aria-label={`Go to card ${dotIdx + 1}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => scrollToMobileCard(dotIdx)}
                  className={`transition-all duration-300 rounded-full focus:outline-none ${
                    isActive
                      ? 'h-2 w-6 bg-[#2B88D9]'
                      : 'h-2 w-2 bg-[#2B88D9]/35 hover:bg-[#2B88D9]/60'
                  }`}
                />
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
};

export default MissionVisionPromiseSection;
