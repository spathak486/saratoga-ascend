import React, { Suspense } from 'react';
import Link from 'next/link';
import { cleanHeadingHtml } from '@/lib/utils/text';
import { Container, GlobalImage, Heading, Section, Text } from '../atoms';
import { GeneralLink } from '../atoms/GeneralLink';
import { CtaButton } from '../molecules/CtaButton';
import { JobSearchHero } from './JobSearchHero';

const HERO_BG = '/images/hero-final-bg.png';

function normalizeImageSrc(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const base = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'http://localhost:1337';
    return `${base.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

function stripHtml(value?: string | null): string | null {
  if (!value) return null;
  const stripped = value.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').trim();
  return stripped || null;
}

function splitHeroTitle(title?: string | null) {
  if (!title?.trim()) {
    return null;
  }

  const lines = title
    .split(/[\n|]|<br\s*\/?>/i)
    .map((part) => part.trim())
    .filter(Boolean);

  if (lines.length >= 2) {
    return { line1: lines[0], line2: lines.slice(1).join(' ') };
  }

  const words = title.trim().split(/\s+/);
  if (words.length > 2) {
    return { line1: words.slice(0, 2).join(' '), line2: words.slice(2).join(' ') };
  }

  return { line1: title.trim(), line2: '' };
}

/** Newline, `<br>`, and `|` all become line breaks, matching `splitHeroTitle`. */
function normalizeBreaks(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\|/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ');
}

/**
 * Contact layout only. When the CMS title is one string, "Of Excellence"
 * would sit on the same line as "Decades". Keep the CMS words and put
 * "Of Excellence" on the next line. An existing break is left as-is.
 */
function withContactExcellenceBreak(title: string): string {
  const source = normalizeBreaks(title);
  return source.replace(
    /(\bDecades?)([^\S\n]+)(Of Excellence\b)/gi,
    (_match, decade: string, _space: string, phrase: string) => `${decade}\n${phrase}`,
  );
}

function titleWithAccent(title: string, accent?: string | null): React.ReactNode {
  const source = normalizeBreaks(title).trim();
  const phrase = accent ? normalizeBreaks(accent).replace(/\s+/g, ' ').trim() : '';
  const marks = [...source].map((ch) => ({ ch, red: false }));

  if (phrase) {
    const folded: string[] = [];
    const origin: number[] = [];
    let previousWasSpace = false;
    [...source].forEach((ch, index) => {
      if (/\s/.test(ch)) {
        if (!previousWasSpace) {
          folded.push(' ');
          origin.push(index);
          previousWasSpace = true;
        }
        return;
      }
      previousWasSpace = false;
      folded.push(ch);
      origin.push(index);
    });
    const at = folded.join('').toLowerCase().indexOf(phrase.toLowerCase());
    if (at >= 0) {
      const start = origin[at];
      const end = origin[at + phrase.length - 1] + 1;
      for (let index = start; index < end; index += 1) marks[index].red = true;
    }
  }

  const runs: { text: string; red: boolean }[] = [];
  marks.forEach((mark) => {
    const previous = runs[runs.length - 1];
    if (previous && previous.red === mark.red) {
      previous.text += mark.ch;
      return;
    }
    runs.push({ text: mark.ch, red: mark.red });
  });

  return runs.map((run, runIndex) =>
    run.text.split('\n').map((line, lineIndex, lines) => (
      <React.Fragment key={`${runIndex}-${lineIndex}`}>
        {line ? <span className={run.red ? 'text-brand-red' : undefined}>{line}</span> : null}
        {lineIndex < lines.length - 1 ? <br /> : null}
      </React.Fragment>
    )),
  );
}

export interface HeroSectionProps {
  /** Motion clip when available — kept for CMS video banners. */
  videoSrc?: string;
  helixSrc?: string;
  mediaAlt?: string;
  title?: string;
  subTitle?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  mediaMime?: string;
  mediaExt?: string;
  variant?:
    | 'homebanner'
    | 'homebanner_two_buttons'
    | 'default'
    | 'gradient'
    | 'blog'
    | 'banner_cta'
    | 'banner_job_search'
    | 'banner-job-search';
  authorName?: string;
  date?: string;
  readTime?: string | number;
  socialLinks?: Array<{
    platform?: string | null;
    title?: string | null;
    url?: string | null;
    icon?: { url?: string | null } | null;
  }>;
  /**
   * Page-specific composition. CMS still supplies the banner title, description,
   * image, and subtitle. The subtitle, when it appears inside the title, is the
   * red phrase. Homepage variants ignore this.
   * `contact` is Figma 2219:1455. `about` is Figma 2310:5553 / photo 2310:5554
   * (homebanner markup, 1920×723 band below sticky nav, top/bottom insets via
   * aboutCopyStyle, no contact wash). `who-we-serve` is Figma 2:1015.
   */
  layout?: 'contact' | 'about' | 'who-we-serve' | 'solutions' | 'federal';
  /** CMS page title for the Who We Serve breadcrumb. */
  breadcrumbLabel?: string;
}

/**
 * Homepage hero copy (Figma 1899:2103, 1920×900).
 * Title is DM Serif 90 / 1.15 (`size="hero"`). Lede is Google Sans Flex
 * Medium 24 / 1.6 (`size="lead"`). Title starts 340px from the page top;
 * the 60px utility band sits above this hero, so the copy inset is 280px.
 * The lede starts 47px below the two-line title (see `ledeStyle`).
 */
const copyStyle: React.CSSProperties = {
  paddingTop: 'clamp(1.5rem, 2.5vw, 2.5rem)',
  paddingBottom: 'clamp(1.5rem, 2.5vw, 2.5rem)',
};

/** Desktop homepage only. Mobile keeps `copyStyle` until its frame is supplied. */
const homeCopyClassName =
  'min-[90rem]:pt-[clamp(2.5rem,14.5833vw,17.5rem)] min-[90rem]:pb-[clamp(1.5rem,10vw,12rem)]';

/**
 * About banner copy (Figma 2310:5554 band inside 2310:5553).
 * At 1920: title starts ~164px below the photo top; lede ends ~153px above
 * the band bottom. Title→lede gap is 48px (see ledeStyle).
 */
const aboutCopyStyle: React.CSSProperties = {
  paddingTop: 'clamp(1.5rem, 8.5417vw, 10.25rem)',
  paddingBottom: 'clamp(1.5rem, 7.9688vw, 9.5625rem)',
};

const headingStyle: React.CSSProperties = {
  maxWidth: 'min(100%, 61.9375rem)',
};

const ledeStyle: React.CSSProperties = {
  marginTop: 'clamp(1.25rem, 2.448vw, 2.9375rem)',
  maxWidth: 'min(100%, 37.4375rem)',
};

/** About title→lede gap is 48px at 1920 (Figma 2310:5557 → 2310:5558). */
const aboutLedeStyle: React.CSSProperties = {
  marginTop: 'clamp(1.25rem, 2.5vw, 3rem)',
  maxWidth: 'min(100%, 37.4375rem)',
};

const ctaStyle: React.CSSProperties = {
  marginTop: 'clamp(1.5rem, 2.5vw, 2.5rem)',
};

/**
 * Primary rests pointing right and rotates 45° up-right on hover.
 * The requirements button stays up-right in both states.
 */
function ServiceHeroArrow({ fixedUpRight = false }: { fixedUpRight?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={
        fixedUpRight
          ? 'relative z-10 size-6 origin-center -rotate-45'
          : 'relative z-10 size-6 origin-center'
      }
    >
      <path
        d="M4.5 12H19.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M13.5 6L19.5 12L13.5 18"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Right-pointing arrow from Figma 1:721, turned up-right inside the 24px slot. */
function BannerCtaArrow() {
  return (
    <span className="inline-flex size-6 shrink-0 items-center justify-center origin-center rotate-0 transition-transform duration-300 ease-out group-hover:-rotate-45 group-focus-visible:-rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-focus-visible:rotate-0" aria-hidden="true">
      <svg
        width="19.1257"
        height="16.2918"
        viewBox="0 0 19.1257 16.2918"
        fill="none"
      >
        <path
          d="M18.0625 8.14596L1.0625 8.14596"
          stroke="currentColor"
          strokeWidth="2.12499"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.9799 15.2292C10.9799 15.2292 18.0632 10.0124 18.0632 8.14583C18.0632 6.27924 10.9799 1.06257 10.9799 1.06257"
          stroke="currentColor"
          strokeWidth="2.12499"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * Service-page hero actions (Figma 567:1861). Local to this section so the
 * shared CTA used by other sections keeps its own hover.
 * Primary: the arrow turns from right to up-right. Secondary: the outline
 * fills with the gradient, and its arrow stays up-right in both states.
 */
function ServiceHeroButton({
  href,
  children,
  tone,
}: {
  href: string;
  children: React.ReactNode;
  tone: 'primary' | 'secondary';
}) {
  const isExternal = /^(https?:)?\/\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:');
  const arrow = <ServiceHeroArrow fixedUpRight={tone === 'secondary'} />;
  const box =
    'relative inline-flex h-auto min-h-12 w-full max-w-full items-center justify-center gap-3 rounded-button px-5 py-3 font-sans text-button font-medium shadow-button focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy sm:w-auto sm:px-6 xl:min-h-[3.75rem] xl:px-6';
  const className =
    tone === 'primary'
      ? `hero-service-cta-primary ${box} bg-cta-gradient text-white xl:py-[0.9375rem]`
      : `hero-service-cta-secondary ${box} border border-brand-navy bg-white text-brand-navy xl:py-[calc(0.9375rem-1px)]`;
  const inner = (
    <>
      {tone === 'secondary' ? (
        <span aria-hidden="true" className="hero-service-cta-fill pointer-events-none absolute -inset-px rounded-button bg-cta-gradient" />
      ) : null}
      <span className="relative z-10">{children}</span>
      {arrow}
    </>
  );

  if (isExternal) {
    return (
      <a href={href} className={className}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

/**
 * Homepage hero (Figma 525:1346) — 1920×900, washed photo ground, two-line
 * serif title, navy lede. CMS title / description / CTA still drive copy.
 * `helixSrc` and video props stay on the interface so GraphQL banners
 * validate; the visible background is the local hero plate.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  videoSrc,
  helixSrc,
  mediaAlt,
  title,
  subTitle,
  description,
  ctaLabel,
  ctaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
  mediaMime,
  mediaExt,
  variant = 'homebanner',
  authorName,
  date,
  readTime,
  socialLinks,
  layout,
  breadcrumbLabel,
}) => {
  const heading = splitHeroTitle(title);
  const lede = stripHtml(description);
  const isCmsVideo =
    mediaMime?.startsWith('video/') ||
    mediaExt === '.mp4' ||
    mediaExt === '.webm' ||
    mediaExt === '.mov';
  const resolvedVideoSrc = videoSrc || (isCmsVideo ? helixSrc : undefined);

  if (layout === 'contact') {
    const photoAlt = mediaAlt || '';
    const contactTitle = title ? withContactExcellenceBreak(title).trim() : '';

    return (
      <Section
        aria-labelledby={contactTitle ? 'contact-hero-heading' : undefined}
        aria-label={contactTitle ? undefined : 'Contact'}
        tone="surface"
        spacing="none"
        bleed
        className="overflow-hidden"
      >
        {/*
          Min height follows the 1920×723 photo. The band may grow with the
          copy, and object-contain keeps the whole photo on the wash.
          pt-24 below xl clears the fixed nav pill; desktop has no extra offset.
        */}
        <div className="relative flex min-h-[calc(100vw*723/1920)] items-center bg-[#eaf4fb] max-xl:pt-28">
          <div className="pointer-events-none absolute inset-0" aria-hidden={photoAlt ? undefined : true}>
            {resolvedVideoSrc ? (
              <video
                className="absolute inset-0 size-full object-contain object-right"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              >
                <source src={resolvedVideoSrc} type={mediaMime || 'video/mp4'} />
              </video>
            ) : helixSrc ? (
              <GlobalImage
                src={helixSrc}
                alt={photoAlt}
                fill
                priority
                sizes="100vw"
                className="object-contain object-right"
                containerClassName="absolute inset-0 bg-transparent"
              />
            ) : null}
          </div>
          {/* Figma 2219:1457 — #EAF4FB wash, local to this frame. */}
          <div
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(89.55deg,#eaf4fb_5.95%,rgba(234,244,251,0)_128%)]"
            aria-hidden="true"
          />
          <Container className="relative z-10 flex flex-col items-start gap-6 py-[clamp(1.5rem,6.5625vw,7.875rem)] xl:gap-12">
            {contactTitle ? (
              <Heading
                id="contact-hero-heading"
                level={1}
                size="hero"
                tone="ink"
                className="max-w-[min(100%,64.5625rem)] tracking-normal max-xl:text-[32px]! max-xl:leading-[1.15]!"
              >
                {titleWithAccent(contactTitle, stripHtml(subTitle))}
              </Heading>
            ) : null}
            {lede ? (
              <Text
                size="lead"
                tone="navy"
                className="max-w-[min(100%,48.6875rem)] font-sans font-medium tracking-normal max-xl:text-[20px]! max-xl:leading-[1.6]!"
              >
                {lede}
              </Text>
            ) : null}
          </Container>
        </div>
      </Section>
    );
  }

  if (layout === 'who-we-serve') {
    /*
      Desktop copy uses the solutions hero band (`min-h-hero-min`, vertically
      centered) so the space above the heading matches /solutions.
      Copy stays in flow so a longer CMS title can grow the band. Below xl the
      photo sits above the copy: the floating nav would otherwise cover the
      title, and the left wash does not cover a full-width line.
      get_motion_context returned no tracks for this node.
      The frame has no button, so CMS CTAs are not shown here.
    */
    const photoAlt = mediaAlt || '';
    const serveTitle = title ? normalizeBreaks(title).trim() : '';
    const accent = stripHtml(subTitle);

    return (
      <Section
        aria-labelledby={serveTitle ? 'who-we-serve-hero-heading' : undefined}
        aria-label={!serveTitle && breadcrumbLabel ? breadcrumbLabel : undefined}
        tone="surface"
        spacing="none"
        bleed
        className="bg-white"
      >
        {breadcrumbLabel ? (
          <Container className="pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-4 xl:pt-4 xl:pb-6">
            <nav aria-label="Breadcrumb">
              <p className="font-sans text-sm font-medium leading-normal text-black">
                <GeneralLink
                  href="/"
                  variant="unstyled"
                  className="rounded-sm hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                >
                  Home
                </GeneralLink>
                <span aria-hidden="true"> / </span>
                <span aria-current="page">{breadcrumbLabel}</span>
              </p>
            </nav>
          </Container>
        ) : (
          <div className="pt-[calc(6rem+env(safe-area-inset-top,0px))] xl:hidden" aria-hidden="true" />
        )}

        <div className="relative mx-auto w-full max-w-home bg-[#eaf4fb] xl:flex xl:min-h-hero-min xl:items-center">
          <div className="relative h-[clamp(14rem,52vw,22rem)] overflow-hidden xl:absolute xl:inset-0 xl:h-auto">
            {resolvedVideoSrc ? (
              <video
                className="absolute inset-0 size-full object-cover object-right"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              >
                <source src={resolvedVideoSrc} type={mediaMime || 'video/mp4'} />
              </video>
            ) : helixSrc ? (
              <GlobalImage
                src={helixSrc}
                alt={photoAlt}
                fill
                priority
                sizes="100vw"
                className="object-cover object-right"
                containerClassName="absolute inset-0 bg-transparent"
              />
            ) : null}
            <div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(234,244,251,0)_88%,#eaf4fb_100%)] xl:bg-[linear-gradient(90.01deg,#eaf4fb_29.688%,rgba(234,244,251,0)_128.33%)]"
              aria-hidden="true"
            />
          </div>

          <Container className="relative z-10 flex min-w-0 flex-col items-start py-5 xl:py-[clamp(1.5rem,2.5vw,2.5rem)]">
            {serveTitle ? (
              <Heading
                id="who-we-serve-hero-heading"
                level={1}
                size="hero"
                tone="ink"
                className="max-w-[min(100%,64.5625rem)] min-w-0 font-normal tracking-normal break-words max-xl:text-[2rem] max-xl:leading-[2.5rem]"
              >
                {titleWithAccent(title ?? '', accent)}
              </Heading>
            ) : null}
            {lede ? (
              <Text
                size="lead"
                tone="navy"
                className="mt-5 max-w-[min(100%,48.6875rem)] min-w-0 font-medium tracking-normal break-words max-xl:text-[1.25rem]! max-xl:font-normal! max-xl:leading-[1.625rem]! xl:mt-10"
              >
                {lede}
              </Text>
            ) : null}
          </Container>
        </div>
      </Section>
    );
  }

  if (variant === 'banner_job_search' || variant === 'banner-job-search') {
    return (
      <Suspense fallback={null}>
        <JobSearchHero
          title={title || 'Find Your Next Opportunity'}
          description={
            stripHtml(description) ||
            'Explore open positions across healthcare, technology, science and operations.'
          }
          imageSrc={helixSrc}
          imageAlt={mediaAlt}
        />
      </Suspense>
    );
  }

  if (variant === 'banner_cta') {
    /* Group 2085665783: 1920x640px, Modern Healthcare Team Banner */
    const rawTitle = title || 'Build the workforce your mission requires.';
    const rawDesc = stripHtml(description) || 'Tell us about your staffing needs, program requirements, workforce gaps, or upcoming contract demands. Saratoga Ascend can help shape a practical, scalable workforce solution.';
    const primaryHref = ctaHref || '#';
    const primaryLabel = ctaLabel || 'Discuss Your Requirements';
    const secondaryHref = secondaryCtaHref || '#';
    const secondaryLabel = secondaryCtaLabel || 'Contact Saratoga Ascend';
    const bannerImgSrc = helixSrc || '/images/modern-healthcare-team-banner.png';

    // Highlight logic: if subTitle is provided, highlight that; otherwise highlight "mission requires."
    const highlightTarget = subTitle?.trim() || 'mission requires.';
    const renderCtaTitle = () => {
      const escaped = highlightTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const locked = rawTitle.match(new RegExp(`^(.*?)(${escaped})\\s*$`, 'i'));
      if (locked && locked[1].trim()) {
        return (
          <>
            <span className="block text-black">{locked[1].trim()}</span>
            <span className="block text-brand-red">{locked[2]}</span>
          </>
        );
      }

      const parts = rawTitle.split(new RegExp(`(${escaped})`, 'i'));
      if (parts.length > 1) {
        return parts.map((part, idx) =>
          part.toLowerCase() === highlightTarget.toLowerCase() ? (
            <span key={idx} className="text-brand-red">
              {part}
            </span>
          ) : (
            <span key={idx} className="text-black">
              {part}
            </span>
          ),
        );
      }
      return <span className="text-black">{rawTitle}</span>;
    };

    const buttonClass =
      'box-border inline-flex h-12 w-full items-center justify-center gap-3 rounded-button px-6 py-3 text-center font-sans text-button font-medium leading-[1.5] transition-[opacity,background-color,color] duration-300 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto xl:h-[clamp(3rem,3.125vw,3.75rem)]';

    return (
      <section
        aria-labelledby="workforce-cta-heading"
        className="relative mx-auto w-full max-w-[120rem] overflow-hidden bg-[#f4f8fc]"
      >
        {/*
          Figma 1:712 is 1920×640. From xl the band keeps that ratio so the
          portrait and the left wash stay in frame. Below xl the photo sits
          above the copy so the type is not painted on the faces.
        */}
        <div className="xl:relative xl:flex xl:min-h-[clamp(26.6875rem,33.333vw,40rem)] xl:items-center">
          {resolvedVideoSrc ? (
            <video
              className="h-52 w-full object-cover object-right sm:h-64 md:h-80 xl:absolute xl:inset-0 xl:h-full xl:object-center"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            >
              <source src={resolvedVideoSrc} type={mediaMime || 'video/mp4'} />
            </video>
          ) : (
            <GlobalImage
              src={bannerImgSrc}
              alt={mediaAlt || ''}
              fill
              priority
              sizes="100vw"
              className="object-cover object-right xl:object-center"
              containerClassName="h-52 w-full bg-transparent sm:h-64 md:h-80 xl:absolute xl:inset-0 xl:h-full"
            />
          )}

          <div className="relative z-10 px-page py-5 max-sm:px-6! xl:w-full xl:py-[40px]">
            <div className="flex w-full max-w-[58.1875rem] flex-col">
              <Heading
                id="workforce-cta-heading"
                level={2}
                size="section"
                tone="inherit"
                className="tracking-tight text-black max-xl:text-[2rem] max-xl:leading-[2.5rem]"
              >
                {renderCtaTitle()}
              </Heading>

              <Text
                size="sectionLead"
                tone="inherit"
                className="mt-5 max-w-[58.1875rem] font-normal text-black max-xl:text-[1.25rem]! max-xl:leading-[1.625rem]! min-[120rem]:leading-[2.5rem] xl:mt-[1.875rem]"
              >
                {rawDesc}
              </Text>

              <div className="mt-6 flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-center xl:mt-[clamp(1.5rem,2.083vw,2.5rem)] xl:gap-[clamp(1rem,1.5625vw,1.875rem)]">
                <GeneralLink
                  href={primaryHref}
                  variant="unstyled"
                  rightIcon={<BannerCtaArrow />}
                  className={`group ${buttonClass} bg-cta-gradient text-white hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-white`}
                >
                  {primaryLabel}
                </GeneralLink>
                <GeneralLink
                  href={secondaryHref}
                  variant="unstyled"
                  rightIcon={
                    <span className="inline-flex size-6 shrink-0 items-center justify-center -rotate-45" aria-hidden="true">
                      <svg width="19.1257" height="16.2918" viewBox="0 0 19.1257 16.2918" fill="none">
                        <path d="M18.0625 8.14596L1.0625 8.14596" stroke="currentColor" strokeWidth="2.12499" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M10.9799 15.2292C10.9799 15.2292 18.0632 10.0124 18.0632 8.14583C18.0632 6.27924 10.9799 1.06257 10.9799 1.06257" stroke="currentColor" strokeWidth="2.12499" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  }
                  className={`${buttonClass} border border-brand-navy bg-white/80 text-brand-navy hover:bg-brand-navy hover:text-white focus-visible:outline-brand-navy`}
                >
                  {secondaryLabel}
                </GeneralLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'default') {
    /* Service / solutions hero (Figma 2633:8907 / 567:1855): breadcrumb above
       (2633:8906 — Home / page title), then 1920×853 band. */
    const photo = helixSrc ? `url(${JSON.stringify(helixSrc)})` : 'none';
    const crumbLabel =
      breadcrumbLabel ||
      (layout === 'solutions' ? stripHtml(title) || 'Solutions' : undefined);

    return (
      <div className="bg-white">
        {crumbLabel ? (
          <Container className="pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-4 xl:pt-4 xl:pb-[0.875rem]">
            <nav aria-label="Breadcrumb">
              <p className="font-sans text-sm font-medium leading-normal text-black">
                <GeneralLink
                  href="/"
                  variant="unstyled"
                  className="rounded-sm hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                >
                  Home
                </GeneralLink>
                <span aria-hidden="true"> / </span>
                <span aria-current="page">{crumbLabel}</span>
              </p>
            </nav>
          </Container>
        ) : (
          <div className="pt-[calc(6rem+env(safe-area-inset-top,0px))] xl:hidden" aria-hidden="true" />
        )}

        <section
          aria-labelledby={title ? 'service-hero-heading' : undefined}
          aria-label={title ? undefined : 'Healthcare workforce solutions'}
          className="relative flex w-full flex-col overflow-hidden bg-[#eaf4fb] px-page py-5 max-xl:min-h-[28rem] max-sm:px-6! xl:min-h-[clamp(36rem,44.427vw,53.3125rem)] xl:py-[40px]"
        >
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-right"
            style={{
              backgroundImage: `linear-gradient(89.95deg, #eaf4fb 13.3%, rgba(234, 244, 251, 0) 128%), ${photo}`,
            }}
            role={mediaAlt ? 'img' : undefined}
            aria-label={mediaAlt || undefined}
            aria-hidden={mediaAlt ? undefined : true}
          />
          <div className="relative z-10 mx-auto flex w-full min-w-0 max-w-[105rem] flex-col items-start gap-5 xl:gap-10">
            {title ? (
              <Heading
                id="service-hero-heading"
                level={1}
                size="hero"
                tone="ink"
                className="max-w-[min(100%,64.5625rem)] font-normal tracking-normal max-xl:text-[2rem]! max-xl:leading-[2.5rem]!"
              >
                {titleWithAccent(title, stripHtml(subTitle))}
              </Heading>
            ) : null}
            {lede || subTitle ? (
              <p className="max-w-[min(100%,48.6875rem)] min-w-0 font-sans text-body-lg font-medium text-brand-navy max-xl:text-[1.25rem]! max-xl:font-normal! max-xl:leading-[1.625rem]!">
                {lede || stripHtml(subTitle)}
              </p>
            ) : null}
            {(ctaLabel && ctaHref) || (secondaryCtaLabel && secondaryCtaHref) ? (
              <div className="flex w-full min-w-0 flex-col items-stretch gap-[0.5rem]! sm:flex-row sm:flex-wrap sm:items-center sm:gap-3! xl:gap-[1.875rem]!">
                {ctaLabel && ctaHref ? (
                  <ServiceHeroButton href={ctaHref} tone="primary">
                    {ctaLabel}
                  </ServiceHeroButton>
                ) : null}
                {secondaryCtaLabel && secondaryCtaHref ? (
                  <ServiceHeroButton href={secondaryCtaHref} tone="secondary">
                    {secondaryCtaLabel}
                  </ServiceHeroButton>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    );
  }

  if (variant === 'gradient') {
    /*
      The title stays one line from xl. A fixed 21.75rem column wrapped it.
      The description column shrinks instead. Below xl the title may wrap.
      Media stays clipped to the radius; copy can grow.
    */
    // Figma 2633:8906 — 14px medium, 16px under the header, 20px before the hero.
    // get_motion_context returned no tracks for this text node.
    const crumbLabel =
      layout === 'solutions'
        ? breadcrumbLabel || stripHtml(title) || 'Solutions'
        : undefined;

    return (
      <>
        {crumbLabel ? (
          <Container className="pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-5 xl:pt-4">
            <nav aria-label="Breadcrumb">
              <p className="font-sans text-sm font-medium leading-normal text-black">
                <GeneralLink
                  href="/"
                  variant="unstyled"
                  className="rounded-sm hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                >
                  Home
                </GeneralLink>
                <span aria-hidden="true"> / </span>
                <span aria-current="page">{crumbLabel}</span>
              </p>
            </nav>
          </Container>
        ) : null}
      <section className="w-full">
        <div
          className="mx-auto w-full max-w-home px-page py-5 xl:py-[40px]"
        >
          {/* Figma 1899:2241 Group 262: 1680×868, radius 26px; text frame bottom inset ~30.5px.
              xl min-height is Figma 868px (54.25rem) — do not cap with dvh (that made local shorter). */}
          <div className="relative isolate flex w-full flex-col justify-end rounded-[1.25rem] bg-neutral-900 shadow-lg sm:rounded-[1.625rem] min-h-[min(22rem,70dvh)] md:min-h-[min(32rem,75dvh)] xl:min-h-[54.25rem]">
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
              {resolvedVideoSrc ? (
                <video
                  src={resolvedVideoSrc}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 size-full object-cover object-center"
                />
              ) : helixSrc ? (
                <GlobalImage
                  src={helixSrc}
                  alt=""
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-center"
                  containerClassName="absolute inset-0"
                />
              ) : null}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_46.5%,#000000_106.95%)]" />
            </div>

            {/* Figma Frame 2147226373: Auto layout, row, align-center, gap 54px (3.375rem), w 1338px (83.625rem), min-h 122.5px */}
            <div className="relative z-10 mx-auto flex w-full min-w-0 max-w-[83.625rem] flex-col gap-5 px-5 pt-5 pb-10 text-white sm:gap-6 md:px-12 xl:flex-row xl:items-center xl:gap-[3.375rem] xl:px-0 xl:pt-8 xl:pb-[1.90625rem]">
              {title ? (
                <Heading
                  level={2}
                  size="feature"
                  tone="onDark"
                  className="min-w-0 max-w-full break-words xl:w-max xl:shrink-0 xl:whitespace-nowrap xl:break-normal [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
                >
                  <span
                    dangerouslySetInnerHTML={{
                      __html: cleanHeadingHtml(title).replace(/<br\s*\/?>/gi, ' '),
                    }}
                  />
                </Heading>
              ) : null}
              {title && lede ? (
                <div
                  className="hidden h-[7.65625rem] w-0 shrink-0 border-l-[0.1875rem] border-white xl:block"
                  aria-hidden="true"
                />
              ) : null}
              {/* Figma 1899:2246 — 28px / 38px, the cardCopy step. */}
              {lede ? (
                <Text
                  size="cardCopy"
                  tone="onDark"
                  className="min-w-0 break-words xl:max-w-[55.125rem] xl:flex-1"
                >
                  {lede}
                </Text>
              ) : null}
            </div>
          </div>
        </div>
      </section>
      </>
    );
  }

  if (variant === 'blog') {
    const formattedDate = date
      ? new Date(date).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      : null;
    const displayAuthor = authorName?.trim() || null;
    const displayReadTime = readTime
      ? `${typeof readTime === 'string' && readTime.toLowerCase().includes('read') ? readTime : `${readTime} min Read`}`
      : null;
    const hasMeta = Boolean(displayAuthor || formattedDate || displayReadTime);
    const shareFocusClass =
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy';

    return (
      <section className="relative flex w-full justify-center overflow-hidden bg-white px-page py-5 xl:py-[40px]">
        {/* Figma 563:1383 Frame 2147225834: 1680×654, radius 40, inset ~54. Stack meta under title through tablet. */}
        <div className="relative flex min-h-[20rem] w-full max-w-[105rem] flex-col justify-end overflow-hidden rounded-[1.5rem] p-5 shadow-sm sm:min-h-[26rem] sm:rounded-[2rem] sm:p-8 md:min-h-[34rem] md:p-10 xl:min-h-[40.875rem] xl:rounded-[2.5rem] xl:p-[3.375rem]">
          {/* Background image & Fallback */}
          {resolvedVideoSrc ? (
            <video
              src={resolvedVideoSrc}
              autoPlay
              muted
              loop
              playsInline
              aria-hidden="true"
              className="absolute inset-0 size-full object-cover object-center"
            />
          ) : (
            <GlobalImage
              src={helixSrc || '/images/healthcare-team.png'}
              alt={mediaAlt || title || 'Blog Banner'}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
              containerClassName="absolute inset-0"
            />
          )}

          {/* Rectangle 40128: linear-gradient(180deg, rgba(203, 213, 225, 0) 50%, #CBD5E1 83.79%) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(203, 213, 225, 0) 35%, rgba(203, 213, 225, 0.7) 65%, #CBD5E1 90%)',
            }}
            aria-hidden="true"
          />

          {/* Bottom Content Area: Title on Left, Meta & Social Share on Right */}
          <div className="relative z-10 flex w-full flex-col justify-between gap-5 sm:gap-6 xl:flex-row xl:items-end xl:gap-8">
            {/* Left: How we support state and local agencies / Title */}
            <div className="max-w-[55.5rem] flex-1">
              <Heading
                level={1}
                size="hero"
                tone="inherit"
                className="tracking-tight text-[#000000] max-xl:leading-[2.5rem]"
              >
                {title || 'How we support state and local agencies'}
              </Heading>
            </div>

            {/* Divider (Figma: Rectangle 40129: width: 3px, height: 110px, background: #8C8C8C) */}
            <div
              className="mx-2 hidden h-[6.875rem] w-[0.1875rem] shrink-0 bg-[#8C8C8C] xl:block"
              aria-hidden="true"
            />

            {/* Right: Author, Date, Read Time Pills & Share Icons */}
            <div className="flex max-w-full shrink-0 flex-col gap-4 sm:gap-5 xl:gap-6">
              {/* Meta Pills (Group 2085665607) — only CMS-backed fields */}
              {hasMeta ? (
                <div className="flex flex-wrap items-center gap-2 text-[#022E4C] sm:gap-3 xl:gap-4">
                  {displayAuthor ? (
                    <div className="flex h-10 items-center gap-2 rounded-[1.25rem] bg-[#F2F6F9] px-3 py-2 sm:h-[2.75rem] sm:px-4 sm:py-2.5">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#141B34"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0"
                        aria-hidden="true"
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <span className="whitespace-nowrap font-serif text-[0.9375rem] leading-[1.375rem] sm:text-[1.125rem]">
                        {displayAuthor}
                      </span>
                    </div>
                  ) : null}

                  {formattedDate ? (
                    <div className="flex h-10 items-center gap-2 rounded-[1.25rem] bg-[#F2F6F9] px-3 py-2 sm:h-[2.75rem] sm:px-4 sm:py-2.5">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#141B34"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0"
                        aria-hidden="true"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span className="whitespace-nowrap font-serif text-[0.9375rem] leading-[1.375rem] sm:text-[1.125rem]">
                        {formattedDate}
                      </span>
                    </div>
                  ) : null}

                  {displayReadTime ? (
                    <div className="flex h-10 items-center gap-2 rounded-[1.25rem] bg-[#F2F6F9] px-3 py-2 sm:h-[2.75rem] sm:px-4 sm:py-2.5">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#022E4C"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span className="whitespace-nowrap font-serif text-[0.9375rem] leading-[1.375rem] sm:text-[1.125rem]">
                        {displayReadTime}
                      </span>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Share Row (Frame 2147226424) */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <div className="flex select-none items-center gap-2 font-serif text-[1rem] leading-[1.375rem] text-[#022E4C] sm:text-[1.125rem]">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#1E1E1E"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  <span>Share :</span>
                </div>

                {/* Social Share Icons */}
                <div className="flex items-center gap-2">
                  {socialLinks && socialLinks.length > 0 ? (
                    socialLinks.map((item, sIdx) => {
                      const platform = item.platform?.toLowerCase() || '';
                      const href = item.url || '#';
                      const iconUrl = item.icon?.url;

                      return (
                        <a
                          key={sIdx}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={item.title || item.platform || `Social link ${sIdx + 1}`}
                          className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-gray-300 bg-white/70 shadow-sm transition-colors hover:bg-white sm:h-11 sm:w-11 ${shareFocusClass}`}
                        >
                          {iconUrl ? (
                            <GlobalImage
                              src={normalizeImageSrc(iconUrl)}
                              alt={item.title || item.platform || 'social icon'}
                              width={20}
                              height={20}
                              className="h-5 w-5 object-contain"
                              containerClassName="h-5 w-5 bg-transparent"
                            />
                          ) : platform.includes('twitter') || platform.includes('x') ? (
                            <svg className="w-4 h-4 fill-black" viewBox="0 0 24 24">
                              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                          ) : platform.includes('instagram') ? (
                            <svg
                              className="w-4 h-4 stroke-black fill-none"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              viewBox="0 0 24 24"
                            >
                              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                            </svg>
                          ) : platform.includes('linkedin') ? (
                            <svg className="w-4 h-4 fill-black" viewBox="0 0 24 24">
                              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                            </svg>
                          ) : platform.includes('facebook') ? (
                            <svg className="w-4 h-4 fill-black" viewBox="0 0 24 24">
                              <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.6 5H18V0h-3.808C10.592 0 9 1.583 9 4.615V8z" />
                            </svg>
                          ) : (
                            <span className="font-sans text-xs font-semibold text-black">
                              {(item.platform || item.title || 'S').slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </a>
                      );
                    })
                  ) : (
                    <>
                      {/* Twitter / X */}
                      <a
                        href="https://twitter.com/intent/tweet"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Share on X (Twitter)"
                        className={`flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white/70 shadow-sm transition-colors hover:bg-white sm:h-11 sm:w-11 ${shareFocusClass}`}
                      >
                        <svg className="w-4 h-4 fill-black" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      </a>

                      {/* Instagram */}
                      <a
                        href="https://instagram.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Share on Instagram"
                        className={`flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white/70 shadow-sm transition-colors hover:bg-white sm:h-11 sm:w-11 ${shareFocusClass}`}
                      >
                        <svg
                          className="w-4 h-4 stroke-black fill-none"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          viewBox="0 0 24 24"
                        >
                          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                        </svg>
                      </a>

                      {/* LinkedIn */}
                      <a
                        href="https://www.linkedin.com/sharing/share-offsite"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Share on LinkedIn"
                        className={`flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white/70 shadow-sm transition-colors hover:bg-white sm:h-11 sm:w-11 ${shareFocusClass}`}
                      >
                        <svg className="w-4 h-4 fill-black" viewBox="0 0 24 24">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                        </svg>
                      </a>

                      {/* Facebook */}
                      <a
                        href="https://facebook.com/sharer/sharer.php"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Share on Facebook"
                        className={`flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white/70 shadow-sm transition-colors hover:bg-white sm:h-11 sm:w-11 ${shareFocusClass}`}
                      >
                        <svg className="w-4 h-4 fill-black" viewBox="0 0 24 24">
                          <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.6 5H18V0h-3.808C10.592 0 9 1.583 9 4.615V8z" />
                        </svg>
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* About keeps homebanner CMS title/lede/CTA; only band height/centering differs. */
  const isAboutHero = layout === 'about';
  const isSolutionsHero = layout === 'solutions';
  const isHomeHero = !layout;
  // Figma 2633:8906 — 14px medium, 16px under the header, 20px before the hero.
  // get_motion_context returned no tracks for this text node.
  const crumbLabel = isSolutionsHero
    ? breadcrumbLabel || 'Solutions'
    : undefined;

  return (
    <>
      {crumbLabel ? (
        <Container className="bg-white pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-5 xl:pt-4">
          <nav aria-label="Breadcrumb">
            <p className="font-sans text-sm font-medium leading-normal text-black">
              <GeneralLink
                href="/"
                variant="unstyled"
                className="rounded-sm hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
              >
                Home
              </GeneralLink>
              <span aria-hidden="true"> / </span>
              <span aria-current="page">{crumbLabel}</span>
            </p>
          </nav>
        </Container>
      ) : null}
    <Section
      id="overview"
      aria-labelledby="hero-heading"
      tone="surface"
      spacing="none"
      bleed
      className={`overflow-hidden ${isAboutHero || isSolutionsHero ? '' : 'min-[90rem]:-mt-nav-h'}`}
    >
      {/*
        Homepage: underlap nav. At 90rem the title inset is 280px (Figma
        1899:2108 at y=340, below the 60px utility band) and the band is
        840px (900px frame minus that utility). About sits below the sticky
        header. Figma 2310:5553 is 899 including nav; the photo band
        (2310:5554) is 1920×723. aboutCopyStyle pins the 164px / 153px
        insets at 1920. Mobile nav clearance stays on the outer wrapper.
      */}
      <div className={isSolutionsHero ? '' : 'max-xl:pt-28'}>
        <div
          className={
            isAboutHero
              ? 'relative flex min-h-[clamp(28rem,calc(100vw*723/1920),45.1875rem)] flex-col justify-start max-xl:justify-end max-xl:pb-10'
              : isHomeHero
                ? 'relative flex min-h-hero-min flex-col justify-center max-xl:justify-end max-xl:pb-5 min-[90rem]:min-h-[clamp(32rem,43.75vw,52.5rem)] min-[90rem]:justify-start'
                : isSolutionsHero
                  ? 'relative flex min-h-hero-min flex-col justify-center max-xl:justify-end max-xl:pb-10'
                  : 'relative flex min-h-hero-min flex-col justify-center max-xl:justify-end max-xl:pb-10 min-[90rem]:pt-nav-h'
          }
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {resolvedVideoSrc ? (
              <video
                className="absolute inset-0 size-full object-cover object-right"
                poster={HERO_BG}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              >
                <source src={resolvedVideoSrc} type={mediaMime || 'video/mp4'} />
              </video>
            ) : (
              <GlobalImage
                src={helixSrc || HERO_BG}
                alt={mediaAlt || ''}
                fill
                priority
                sizes="100vw"
                className="object-cover object-right"
                containerClassName="absolute inset-0 bg-transparent"
              />
            )}
          </div>
          {/* Homepage only: scrim when object-cover crops the baked wash. Not on About. */}
          {!isAboutHero ? (
            <div
              className="bg-hero-scrim pointer-events-none absolute inset-0 min-[90rem]:hidden"
              aria-hidden="true"
            />
          ) : null}

          <Container
            className={`relative z-10 flex w-full min-w-0 flex-col items-start ${isHomeHero ? homeCopyClassName : ''}`}
            style={isAboutHero ? aboutCopyStyle : isHomeHero ? undefined : copyStyle}
          >
            {heading ? (
              <Heading
                id="hero-heading"
                level={1}
                size="hero"
                tone="inherit"
                className="min-w-0 max-w-full tracking-normal max-xl:text-[2rem]! max-xl:leading-[2.5rem]! [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
                style={headingStyle}
              >
                <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? '') }} />
              </Heading>
            ) : null}

            {lede ? (
              <Text
                size="lead"
                tone="navy"
                className="min-w-0 font-medium tracking-normal max-xl:text-[1.25rem]! max-xl:font-normal! max-xl:leading-[1.625rem]!"
                style={isAboutHero ? aboutLedeStyle : ledeStyle}
              >
                {lede}
              </Text>
            ) : null}

          {(ctaLabel && ctaHref) || (secondaryCtaLabel && secondaryCtaHref) ? (
            <div
              style={ctaStyle}
              className="flex flex-wrap items-center gap-[1.875rem]"
            >
              {ctaLabel && ctaHref ? (
                layout === 'solutions' ? (
                  <ServiceHeroButton href={ctaHref} tone="primary">
                    {ctaLabel}
                  </ServiceHeroButton>
                ) : (
                  <CtaButton href={ctaHref} className="self-start">
                    {ctaLabel}
                  </CtaButton>
                )
              ) : null}

              {(variant === 'homebanner_two_buttons' || secondaryCtaLabel) && secondaryCtaHref && secondaryCtaLabel ? (
                layout === 'solutions' ? (
                  <ServiceHeroButton href={secondaryCtaHref} tone="secondary">
                    {secondaryCtaLabel}
                  </ServiceHeroButton>
                ) : (
                  <CtaButton
                    href={secondaryCtaHref}
                    buttonVariant="outlineNavy"
                    className="self-start"
                  >
                    {secondaryCtaLabel}
                  </CtaButton>
                )
              ) : null}
            </div>
            ) : null}
          </Container>
        </div>
      </div>
    </Section>
    </>
  );
};
