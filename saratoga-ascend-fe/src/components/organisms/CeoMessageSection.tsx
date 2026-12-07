'use client';

import React from 'react';
import { GlobalImage, Heading } from '@/components/atoms';
import { cleanHeadingHtml } from '@/lib/utils/text';

export interface CeoMessageSectionProps {
  title?: string;
  highlightTitle?: string;
  description?: string;
  authorName?: string;
  authorRole?: string;
  imageSrc?: string;
  watermarkSrc?: string;
}

const DEFAULT_TITLE = 'A Message from';
const DEFAULT_HIGHLIGHT = 'Our CEO';
const DEFAULT_AUTHOR_NAME = 'Jenny Wilson';
const DEFAULT_AUTHOR_ROLE = 'CEO of Saratoga Ascend';
const DEFAULT_IMAGE_SRC = '/images/ceo-portrait.jpg';

function renderHeading(title?: string, highlight?: string) {
  const rawTitle = title?.trim() || '';
  const rawHighlight = highlight?.trim() || '';

  if (!rawTitle && !rawHighlight) {
    return null;
  }

  if (!rawHighlight) {
    return (
      <Heading level={2} size="section" tone="inherit" className="tracking-[-0.01em] text-[#000000] max-xl:text-[2rem] max-xl:leading-[2.5rem]">
        {rawTitle}
      </Heading>
    );
  }

  if (!rawTitle) {
    return (
      <Heading level={2} size="section" tone="inherit" className="tracking-[-0.01em] text-[#000000] max-xl:text-[2rem] max-xl:leading-[2.5rem]">
        <span className="text-[#F01424]">{rawHighlight}</span>
      </Heading>
    );
  }

  const escapedHighlight = rawHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedHighlight})`, 'i');

  if (regex.test(rawTitle)) {
    const parts = rawTitle.split(regex);
    return (
      <Heading level={2} size="section" tone="inherit" className="tracking-[-0.01em] text-[#000000] max-xl:text-[2rem] max-xl:leading-[2.5rem]">
        {parts.map((part, i) =>
          part.toLowerCase() === rawHighlight.toLowerCase() ? (
            <span key={i} className="text-[#F01424]">{part}</span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </Heading>
    );
  }

  return (
    <Heading level={2} size="section" tone="inherit" className="tracking-[-0.01em] text-[#000000] max-xl:text-[2rem] max-xl:leading-[2.5rem]">
      <span>{rawTitle} </span>
      <span className="text-[#F01424]">{rawHighlight}</span>
    </Heading>
  );
}

function normalizeImageSrc(url?: string | null): string {
  if (!url) return DEFAULT_IMAGE_SRC;
  if (url.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'http://localhost:1337';
    return `${base.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

export const CeoMessageSection: React.FC<CeoMessageSectionProps> = ({
  title,
  highlightTitle,
  description,
  authorName,
  authorRole,
  imageSrc,
  watermarkSrc,
}) => {
  if (!title && !description && !authorName) {
    return null;
  }

  const [imgSrc, setImgSrc] = React.useState<string>(() => normalizeImageSrc(imageSrc));
  const [wmSrc, setWmSrc] = React.useState<string>(() => normalizeImageSrc(watermarkSrc || imageSrc));

  React.useEffect(() => {
    setImgSrc(normalizeImageSrc(imageSrc));
  }, [imageSrc]);

  React.useEffect(() => {
    setWmSrc(normalizeImageSrc(watermarkSrc || imageSrc));
  }, [watermarkSrc, imageSrc]);

  return (
    <section
      aria-label="CEO Message"
      className="relative w-full overflow-hidden bg-[#E4EBF1]"
      style={{
        backgroundColor: '#E4EBF1',
      }}
    >
      {/* Background dot grid pattern from Figma (1243x838 at opacity 0.1) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 select-none opacity-10 mix-blend-multiply"
        style={{
          backgroundImage: "url('/images/ceo-dots-pattern.jpg')",
          backgroundRepeat: 'repeat',
          backgroundSize: '1243px 838px',
          backgroundPosition: 'left top',
        }}
        aria-hidden="true"
      />

      {/* Main: stack on mobile/tablet; desktop height */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1920px] flex-col overflow-hidden lg:min-h-[720px] lg:flex-row lg:items-center xl:min-h-[780px] 2xl:h-[838px]">
        {/* Left Content Area (Figma Group 2085665634: left 135px, top 87px) */}
        <div className="relative z-10 flex w-full flex-col justify-start px-5 py-5 sm:px-8 md:px-10 lg:max-w-[50vw] lg:min-h-[546px] lg:px-[6vw] xl:py-[40px] xl:pl-[var(--spacing-gutter)] 2xl:max-w-[927px] 2xl:pr-4">
          {title && (
            <div className="mb-5 max-w-[831px] xl:mb-10">
              <Heading level={2} size="section" tone="inherit" className="text-black max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit">
                <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title) }} />
              </Heading>
            </div>
          )}

          {description && (
            <div
              className="prose max-w-[927px] space-y-5 font-sans text-section-lead font-normal text-[#5A5A5A] max-xl:text-base max-xl:leading-[1.375rem] min-[120rem]:leading-[2.5rem] [&_p]:mb-5 [&_p]:text-section-lead [&_p]:max-xl:text-base [&_p]:max-xl:leading-[1.375rem] [&_p]:min-[120rem]:leading-[2.5rem] [&_p:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}

          {(authorName || authorRole) && (
            /* Jenny Wilson CEO of Saratoga Ascend: width: 273px; height: 77px; left: 135px; top: 673px; font-family: DM Serif Text; font-size: 36px; line-height: 36px; color: #F01424 */
            <div className="mt-6 flex flex-col items-start lg:mt-8 2xl:mt-auto 2xl:pt-8">
              {authorName && (
                <span className="font-serif text-[clamp(1.5rem,1.25rem+0.75vw,2.25rem)] 2xl:text-[36px] font-normal leading-none 2xl:leading-[36px] text-[#F01424]">
                  {authorName}
                </span>
              )}
              {authorRole && (
                <span className="mt-2 font-sans text-[clamp(0.9375rem,0.85rem+0.25vw,1.25rem)] 2xl:text-[20px] font-normal leading-normal text-[#1E293B]">
                  {authorRole}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Desktop portraits — Figma left 1015 / watermark 1302 */}
        <div className="pointer-events-none absolute inset-0 z-0 hidden overflow-visible select-none lg:block">
          
          {/* Black and white 1 (Figma node 2463:4671): width 618px, height 838px, left 1302px, top 0px, opacity 0.4 */}
          <div
            className="absolute top-0 z-[1] opacity-40 grayscale contrast-125 overflow-hidden right-0 w-[clamp(380px,32vw,618px)] h-full 2xl:right-auto 2xl:left-[1302px] 2xl:w-[618px] 2xl:h-[838px]"
            style={{
              opacity: 0.4,
              transform: 'rotate(0deg)',
            }}
            aria-hidden="true"
          >
            <GlobalImage
              src={wmSrc}
              alt=""
              fill
              sizes="(max-width: 1536px) 40vw, 618px"
              className="pointer-events-none select-none object-cover"
              containerClassName="pointer-events-none absolute top-[0.36%] left-[-0.02%] h-[156.13%] w-[145.68%] max-w-none bg-transparent"
              onError={() => setWmSrc(DEFAULT_IMAGE_SRC)}
            />
          </div>

          {/* Foreground Portrait */}
          <div className="absolute top-0 right-[6vw] xl:right-[8vw] 2xl:right-auto 2xl:left-[1015px] bottom-0 z-[2] aspect-[717/838] h-full 2xl:w-[717px]">
            <GlobalImage
              src={imgSrc}
              alt={`${authorName} - ${authorRole}`}
              fill
              sizes="(max-width: 1536px) 640px, 717px"
              priority
              className="object-bottom drop-shadow-sm"
              containerClassName="size-full bg-transparent!"
              onError={() => setImgSrc(DEFAULT_IMAGE_SRC)}
            />
          </div>
        </div>

        {/* Mobile / tablet portrait under copy */}
        <div className="relative mt-2 flex w-full items-end justify-center overflow-hidden select-none pointer-events-none lg:hidden min-h-[22rem] sm:min-h-[28rem]">
          <div
            className="absolute right-0 bottom-0 z-[1] h-[20rem] w-[16rem] translate-x-4 opacity-40 grayscale contrast-125 sm:h-[26rem] sm:w-[22rem] sm:translate-x-6"
            aria-hidden="true"
          >
            <GlobalImage
              src={wmSrc}
              alt=""
              fill
              sizes="(max-width: 768px) 256px, 352px"
              priority
              className="object-bottom"
              containerClassName="size-full bg-transparent!"
              onError={() => setWmSrc(DEFAULT_IMAGE_SRC)}
            />
          </div>
          <div className="relative z-[2] h-[22rem] w-[17rem] shrink-0 sm:h-[28rem] sm:w-[24rem]">
            <GlobalImage
              src={imgSrc}
              alt={`${authorName} - ${authorRole}`}
              fill
              sizes="(max-width: 768px) 272px, 384px"
              priority
              className="object-bottom drop-shadow-sm"
              containerClassName="size-full bg-transparent!"
              onError={() => setImgSrc(DEFAULT_IMAGE_SRC)}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CeoMessageSection;
