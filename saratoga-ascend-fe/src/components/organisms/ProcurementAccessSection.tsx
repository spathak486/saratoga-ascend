'use client';

import React from 'react';
import Link from 'next/link';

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

/** Local isometric loop used when the CMS does not send background media. */
const LOCAL_BACKGROUND_VIDEO = '/images/GettyImages-1162260385.mov.mp4';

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
  const cmsIsVideo = Boolean(bgUrl) && isVideoUrl(rawBgUrl, bgMime, bgExt);
  const mediaSrc = cmsIsVideo ? bgUrl : LOCAL_BACKGROUND_VIDEO;
  const videoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (query.matches) {
        node.pause();
        if (node.currentTime < 0.5) node.currentTime = 1;
      } else {
        void node.play().catch(() => undefined);
      }
    };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, [mediaSrc]);

  if (!cleanDesc && pillList.length === 0 && !ctaLabel) {
    return null;
  }

  return (
    <section className="relative w-full max-w-[120rem] mx-auto py-5 xl:py-[40px] px-4 sm:px-6 md:px-8 xl:px-12 2xl:px-[7.5rem] overflow-hidden">
      {/* Figma 2765:9559 — 1680×654, 50px radius, 2px red-to-blue stroke, video behind a light wash. */}
      <div className="mx-auto w-full max-w-[105rem] rounded-[2rem] bg-cta-gradient p-0.5 sm:rounded-[2.5rem] xl:rounded-[3.125rem]">
        <div className="relative flex min-h-[22rem] w-full flex-col items-center justify-center overflow-hidden rounded-[calc(2rem-2px)] bg-[#F1F8FF] px-5 py-8 sm:min-h-[26rem] sm:rounded-[calc(2.5rem-2px)] sm:px-8 sm:py-10 md:px-12 xl:min-h-[32rem] xl:rounded-[calc(3.125rem-2px)] xl:px-[4.625rem] xl:py-[3.75rem]">
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            <video
              ref={videoRef}
              src={mediaSrc}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover contrast-125"
            />
            <div className="absolute inset-0 bg-[#F1F8FF] mix-blend-multiply" />
          </div>

          <div className="relative z-10 flex w-full max-w-[95.8125rem] flex-col items-center text-center">
            {cleanDesc ? (
              <div
                className="max-w-[95.5rem] font-sans text-body-lg font-normal text-black max-xl:leading-[24px]! [&_*]:font-sans! [&_p]:m-0 [&_p]:text-inherit [&_p]:leading-inherit max-xl:[&_p]:leading-[24px]! [&_p+p]:mt-6 xl:[&_p+p]:mt-10"
                dangerouslySetInnerHTML={{ __html: cleanDesc }}
              />
            ) : null}

            {pillList.length > 0 ? (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10 sm:gap-6 xl:mt-10 xl:gap-[2.1875rem]">
                {pillList.map((pill, idx) => (
                  <div
                    key={`procurement-pill-${idx}`}
                    className="inline-flex max-w-full items-center justify-center gap-2.5 rounded-[3.75rem] border border-brand-sky bg-[#F1F8FE] px-4 py-1.5 sm:px-5"
                  >
                    <span className="relative flex size-5 shrink-0 items-center justify-center">
                      <svg className="size-5 text-brand-sky" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.5" />
                        <path
                          d="M6.5 10.2L8.8 12.5L13.5 7.8"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="font-sans text-nav font-medium leading-10 text-black">
                      {pill}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {ctaLabel ? (
              <div className="mt-8 flex w-full justify-center sm:mt-10 xl:mt-[2.625rem]">
                <Link
                  href={ctaHref}
                  className="inline-flex w-auto max-w-full items-center justify-center gap-2 rounded-button bg-cta-gradient px-4 py-3 text-center font-sans text-button font-medium text-white shadow-button transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy motion-reduce:transition-none sm:gap-3 sm:whitespace-nowrap sm:px-6 sm:py-4"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5 shrink-0 sm:size-6"
                    aria-hidden="true"
                  >
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z" />
                    <path d="M14 3v5h5" />
                    <path d="M12 11v6" />
                    <path d="M9.5 14.5 12 17l2.5-2.5" />
                  </svg>
                  <span>{ctaLabel}</span>
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
