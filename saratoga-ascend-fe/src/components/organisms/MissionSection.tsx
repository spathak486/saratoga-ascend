'use client';

import React from 'react';
import { cleanHeadingHtml } from '@/lib/utils/text';
import { GlobalImage, Heading, Section } from '../atoms';
import { GeneralLink } from '../atoms/GeneralLink';
import { ArrowUpRightIcon } from '../atoms/icons';
import { MediaFrame } from '../atoms/MediaFrame';

export interface MissionSectionProps {
  title?: string;
  description?: string;
  /** Kept so the CMS image mapping stays intact. The band shows the local butterfly GIF. */
  imageSrc?: string;
  shieldIconSrc?: string;
  pulseIconSrc?: string;
  highlights?: { text: string; subtext?: string | null }[];
  heartSrc?: string;
  cta?: {
    label: string;
    href: string;
    target?: string;
    isExternal?: boolean;
  };
}

const BUTTERFLY_SRC = '/images/four-decades.gif';
const ACCENT = 'Military & Federal';
const FEDERAL_HREF = '/federal';

function accentSegment(text: string): React.ReactNode {
  const index = text.indexOf(ACCENT);
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className="text-brand-cta-from">{ACCENT}</span>
      {text.slice(index + ACCENT.length)}
    </>
  );
}

/** Break after the first sentence so the second line starts cleanly after the period. */
function titleWithAccent(title: string): React.ReactNode {
  const match = title.match(/^([\s\S]+?\.)\s+([\s\S]+)$/);
  if (!match) return accentSegment(title);
  return (
    <>
      {accentSegment(match[1])}
      <br />
      {accentSegment(match[2])}
    </>
  );
}

function FeatureCheck() {
  return (
    <span
      className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#fff1f2]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 14 14" className="size-3.5" fill="none">
        <path
          d="M2.6 7.2 5.5 10.1 11.4 3.9"
          stroke="#d31e2d"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function GlassTile({
  src,
  className,
}: {
  src: string;
  className: string;
}) {
  return (
    <div
      className={`absolute aspect-square overflow-hidden border border-white bg-white/80 ${className}`}
    >
      <span className="absolute inset-[12%]">
        <MediaFrame
          src={src}
          alt=""
          pendingLabel="icon"
          unoptimized
          sizes="120px"
          imageClassName="object-contain!"
          className="size-full border-0 !bg-transparent"
        />
      </span>
    </div>
  );
}

/**
 * The GIF is 1920×1080 with the butterfly in the middle. Desktop % values
 * fit that mark in the 641×707 plate. Mobile keeps the smaller centered
 * crop; tablet (md–xl) uses a larger scale.
 */
function ButterflyMark({ src }: { src?: string }) {
  return (
    <GlobalImage
      src={src || BUTTERFLY_SRC}
      alt=""
      fill
      sizes="(max-width: 1280px) 100vw, 900px"
      className="object-fill"
      containerClassName="pointer-events-none absolute max-w-none left-[-53.59%] top-[-4.46%] h-[106.51%] w-[208.74%] bg-transparent max-md:left-[-77.9%] max-md:top-[-17.2%] max-md:h-[134.4%] max-md:w-[257.3%] md:max-xl:left-[-99.3%] md:max-xl:top-[-28.4%] md:max-xl:h-[156.8%] md:max-xl:w-[300.2%]"
    />
  );
}

/**
 * Four Decades band — desktop Homepage 1899:2269 (pad 30/30).
 * Title is 72 / 1.2. Lede is 26px / 36px, #475569. Mobile frame was not
 * on the supplied homepage, so the smaller padding stays as it was.
 * CMS title, description, highlights, and glass icons stay as delivered.
 * The butterfly is the local GIF.
 */
export const MissionSection: React.FC<MissionSectionProps> = ({
  title,
  description,
  imageSrc,
  shieldIconSrc = '/images/about/icon-shield.svg',
  pulseIconSrc = '/images/about/icon-pulse.svg',
  highlights,
  cta,
}) => {
  const items = highlights ?? [];

  return (
    <Section
      aria-labelledby={title ? 'about-us-heading' : undefined}
      aria-label={title ? undefined : 'Four decades of healthcare solutions'}
      tone="surface"
      spacing="none"
      className="overflow-hidden py-5 xl:py-[40px] max-xl:bg-[linear-gradient(to_bottom,#f2f5f9_38.935%,#ffccd1_100%)]"
      style={{ backgroundColor: '#ffe6e8' }}
    >
      <div className="grid grid-cols-1 items-start gap-10 max-xl:gap-[1.875rem] xl:grid-cols-[minmax(0,960fr)_minmax(0,641fr)] xl:gap-[4.9375rem]">
        <div className="flex min-w-0 flex-col gap-[1.875rem] max-xl:gap-5">
          {title ? (
            <Heading
              id="about-us-heading"
              level={2}
              size="section"
              tone="inherit"
              className="text-black max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
            >
              <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title) }} />
            </Heading>
          ) : null}

          {description ? (
            <div
              className="font-sans text-[clamp(1.125rem,0.95rem+0.7vw,1.625rem)] font-normal text-[#475569] max-xl:text-base max-xl:leading-[1.375rem] min-[120rem]:leading-[2.5rem] [&_p]:m-0"
              dangerouslySetInnerHTML={{ __html: description }}
            />
          ) : null}

          {/* Butterfly Graphic on Mobile (< xl) — Rendered right between Description and Highlights/Cards */}
          <div
            data-butterfly-stage
            className="relative mx-auto my-3 aspect-[390/420] w-full max-w-[min(100%,22.5rem)] overflow-hidden xl:hidden"
          >
            <ButterflyMark src={imageSrc} />
            <GlassTile
              src={shieldIconSrc}
              className="top-[3.262%] left-[2.07%] z-[1] w-[24%] rounded-[10.6%] backdrop-blur-[0.625rem]"
            />
            <GlassTile
              src={pulseIconSrc}
              className="top-[76.52%] left-[78%] z-[1] w-[16.45%] rounded-[25%] backdrop-blur-[1.0625rem]"
            />
          </div>

          {items.length > 0 ? (
            <div className="flex w-full flex-col gap-6 xl:gap-8">
              <ul className="grid grid-cols-1 gap-3 xl:grid-cols-2 xl:gap-[1.875rem]">
                {items.map((item, index) => {
                  const text = item.text.trim();
                  if (!text) return null;
                  const detail = item.subtext?.trim();
                  return (
                    <li
                      key={`${index}-${text}`}
                      className="flex items-start gap-3 rounded-2xl border border-[#ffe4e6] bg-white p-3 max-xl:flex-col sm:p-4"
                    >
                      <FeatureCheck />
                      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3">
                        <p className="font-serif text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] text-[#1e293b] max-xl:text-[1.5rem]!">
                          {text}
                        </p>
                        {detail ? (
                          <p className="font-sans text-[clamp(1.0625rem,0.98rem+0.35vw,1.25rem)] text-[#64748b] max-xl:text-[1.1875rem]!">
                            {detail}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="flex justify-center">
                <GeneralLink
                  href={cta?.href || FEDERAL_HREF}
                  target={cta?.target || '_self'}
                  variant="unstyled"
                  rightIcon={<ArrowUpRightIcon className="size-6" />}
                  className="inline-flex w-fit items-center gap-3 rounded-button bg-cta-gradient px-6 py-3 font-sans text-button font-medium text-white shadow-button transition-opacity duration-200 hover:opacity-90 max-xl:w-full max-xl:max-w-md max-xl:justify-center max-xl:text-sm max-xl:leading-[1.125rem] max-xl:font-normal"
                >
                  {cta?.label || 'Explore Federal Solutions'}
                </GeneralLink>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <GeneralLink
                href={cta?.href || FEDERAL_HREF}
                target={cta?.target || '_self'}
                variant="unstyled"
                rightIcon={<ArrowUpRightIcon className="size-6" />}
                className="inline-flex w-fit items-center gap-3 rounded-button bg-cta-gradient px-6 py-3 font-sans text-button font-medium text-white shadow-button transition-opacity duration-200 hover:opacity-90 max-xl:w-full max-xl:max-w-md max-xl:justify-center max-xl:text-sm max-xl:leading-[1.125rem] max-xl:font-normal"
              >
                {cta?.label || 'Explore Federal Solutions'}
              </GeneralLink>
            </div>
          )}
        </div>

        {/* Desktop-only butterfly stage on the right column */}
        <div
          data-butterfly-stage
          className="relative hidden aspect-[641/707] w-full max-w-[40.0625rem] overflow-hidden xl:block xl:mx-0 xl:max-w-none"
        >
          <ButterflyMark src={imageSrc} />
          <GlassTile
            src={shieldIconSrc}
            className="top-[3.262%] left-[14.041%] z-[1] w-[17.773%] rounded-[12.3%] backdrop-blur-[0.75rem]"
          />
          <GlassTile
            src={pulseIconSrc}
            className="top-[76.52%] left-[85.101%] z-[1] w-[12.48%] rounded-[25%] backdrop-blur-[1.0625rem]"
          />
        </div>
      </div>
    </Section>
  );
};
