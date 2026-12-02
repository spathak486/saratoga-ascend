'use client';

import React from 'react';
import Link from 'next/link';
import { GlobalImage } from '@/components/atoms';

export interface ProcurementAccessSectionProps {
  referenceTitle?: string | null;
  description?: string | null;
  pills?: Array<{ text?: string | null } | string> | null;
  cta?: {
    label?: string | null;
    title?: string | null;
    href?: string | null;
    isExternal?: boolean | null;
  } | null;
  bgMedia?: {
    url?: string | null;
    mime?: string | null;
    ext?: string | null;
    alternativeText?: string | null;
  } | string | null;
}

function normalizeImageSrc(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'https://cms.saratogaascend.com';
    return `${base.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

function isVideoUrl(url?: string | null, mime?: string | null, ext?: string | null): boolean {
  if (mime && mime.toLowerCase().startsWith('video/')) return true;
  if (ext && (ext.toLowerCase() === '.mp4' || ext.toLowerCase() === '.webm' || ext.toLowerCase() === '.ogg' || ext.toLowerCase() === '.mov')) return true;
  if (!url) return false;
  const lower = url.toLowerCase();
  return lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.ogg') || lower.endsWith('.mov');
}

export function ProcurementAccessSection({
  description,
  pills,
  cta,
  bgMedia,
}: ProcurementAccessSectionProps) {
  // STRICT RULE: If no content provided from CMS, render nothing
  const cleanDesc = description?.trim() || '';

  const pillList: string[] = Array.isArray(pills)
    ? pills
        .map((p) => (typeof p === 'string' ? p : p?.text || '').trim())
        .filter(Boolean)
    : [];

  const ctaLabel = cta?.label?.trim() || cta?.title?.trim() || '';
  const ctaHref = cta?.href?.trim() || '#';

  const rawBgUrl = typeof bgMedia === 'string' ? bgMedia : bgMedia?.url;
  const bgUrl = normalizeImageSrc(rawBgUrl);
  const bgMime = typeof bgMedia === 'object' ? bgMedia?.mime : null;
  const bgExt = typeof bgMedia === 'object' ? bgMedia?.ext : null;
  const isVideo = isVideoUrl(rawBgUrl, bgMime, bgExt);

  if (!cleanDesc && pillList.length === 0 && !ctaLabel) {
    return null;
  }

  return (
    <section className="relative w-full max-w-[120rem] mx-auto py-5 xl:pt-28 xl:pb-20 px-4 sm:px-6 md:px-8 xl:px-12 2xl:px-[7.5rem] overflow-hidden">
      {/* Outer Banner Card: Figma Group 2085665798 & Rectangle 40171 (1680px x 654px, bg #F1F8FF, border-radius 50px) */}
      <div className="box-border relative w-full max-w-[105rem] mx-auto min-h-[30rem] xl:min-h-[37.5rem] 2xl:min-h-[40.875rem] bg-[#F1F8FF] rounded-[2rem] sm:rounded-[2.5rem] 2xl:rounded-[3.125rem] overflow-hidden p-6 sm:p-10 md:p-12 xl:p-14 2xl:py-[3.75rem] 2xl:px-[4.625rem] flex flex-col justify-center items-center">
        
        {/* Background Media / Video / Pattern: Rectangle 40174 (opacity: 0.4, border-radius: 50px, matrix transform) */}
        {bgUrl ? (
          <div className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-40 overflow-hidden z-0">
            {isVideo ? (
              <video
                src={bgUrl}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover scale-y-[-1]"
              />
            ) : (
              <GlobalImage
                src={bgUrl}
                alt=""
                fill
                sizes="100vw"
                className="object-cover scale-y-[-1]"
                containerClassName="absolute inset-0 bg-transparent!"
              />
            )}
          </div>
        ) : (
          /* Subtle grid pattern when no background media uploaded */
          <div
            className="pointer-events-none select-none absolute inset-0 opacity-[0.12] z-0"
            style={{
              backgroundImage:
                'radial-gradient(#2B88D9 1.5px, transparent 1.5px), linear-gradient(to right, rgba(43,136,217,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(43,136,217,0.08) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
            aria-hidden="true"
          />
        )}

        {/* Content Container: Figma Frame 2147226559 (width 1533px, max-w-full) */}
        <div className="relative z-10 w-full max-w-[95.8125rem] flex flex-col items-center text-center">
          
          {/* CKEditor Description HTML: supports multiple paragraphs with Figma spacing */}
          {cleanDesc ? (
            <div
              className="max-w-[95.5rem] font-sans text-[1.5rem] font-normal leading-[2.25rem] text-[#000000] max-xl:text-base! max-xl:leading-[1.375rem]! [&_h1]:mb-5 [&_h1]:font-serif [&_h1]:text-section [&_h1]:font-normal [&_h1]:leading-[1.2] [&_h1]:max-xl:text-[2rem]! [&_h1]:max-xl:leading-[2.5rem]! [&_h2]:mb-5 [&_h2]:font-serif [&_h2]:text-section [&_h2]:font-normal [&_h2]:leading-[1.2] [&_h2]:max-xl:text-[2rem]! [&_h2]:max-xl:leading-[2.5rem]! [&_h3]:mb-5 [&_h3]:font-serif [&_h3]:text-section [&_h3]:font-normal [&_h3]:leading-[1.2] [&_h3]:max-xl:text-[2rem]! [&_h3]:max-xl:leading-[2.5rem]! [&_p]:mb-0 [&_p]:text-[1.5rem] [&_p]:leading-[2.25rem] [&_p]:max-xl:text-base! [&_p]:max-xl:leading-[1.375rem]! [&_span[style*='color']]:font-semibold"
              style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
              dangerouslySetInnerHTML={{ __html: cleanDesc }}
            />
          ) : null}

          {/* Feature Badges / Pills: Frame 2147226558 */}
          {pillList.length > 0 ? (
            <div className="mt-8 sm:mt-10 2xl:mt-[2.5rem] flex flex-wrap items-center justify-center gap-3.5 sm:gap-6 2xl:gap-[2.1875rem]">
              {pillList.map((pill, idx) => (
                <div
                  key={`procurement-pill-${idx}`}
                  className="box-border inline-flex items-center justify-center gap-2.5 h-[3rem] sm:h-[3.25rem] 2xl:h-[3.375rem] px-4 sm:px-5 2xl:px-[1.25rem] py-[0.375rem] bg-[#F1F8FE] border border-[#2B88D9] rounded-[3.75rem] shadow-xs"
                >
                  {/* Circular check icon (Ellipse 1334 & Vector 6662) */}
                  <span className="w-5 h-5 shrink-0 relative flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle cx="10" cy="10" r="8.5" stroke="#2B88D9" strokeWidth="1.5" />
                      <path
                        d="M6.5 10.2L8.8 12.5L13.5 7.8"
                        stroke="#2B88D9"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>

                  <span
                    className="font-sans font-medium text-[0.9375rem] sm:text-[1.0625rem] 2xl:text-[1.125rem] leading-none text-[#000000] whitespace-nowrap"
                    style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
                  >
                    {pill}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {/* Download / CTA Button: Figma _Button base width 468px, height 60px */}
          {ctaLabel ? (
            <div className="mt-8 sm:mt-10 2xl:mt-[2.625rem] flex justify-center w-full">
              <Link
                href={ctaHref}
                className="group inline-flex items-center justify-center gap-3 w-full sm:w-[26.25rem] 2xl:w-[29.25rem] min-h-[3.25rem] sm:h-[3.625rem] 2xl:h-[3.75rem] px-6 py-4 rounded-[0.5rem] text-white shadow-md transition-all duration-300 hover:shadow-lg hover:brightness-105 active:scale-98"
                style={{
                  background: 'linear-gradient(90.55deg, #D31E2D 0.47%, #2A91DC 102.45%)',
                }}
              >
                {/* File download icon */}
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 transition-transform duration-300 group-hover:translate-y-0.5"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>

                <span
                  className="font-sans font-medium text-[1rem] sm:text-[1.125rem] 2xl:text-[1.25rem] leading-[150%] text-white text-center"
                  style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
                >
                  {ctaLabel}
                </span>
              </Link>
            </div>
          ) : null}

        </div>

      </div>
    </section>
  );
}
