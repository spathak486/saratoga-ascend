'use client';

import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import { GlobalImage } from '@/components/atoms';

export interface CriticalMissionCard {
  id?: string | number | null;
  documentId?: string | null;
  number?: string | null;
  title: string;
  description: string;
  isHighlighted?: boolean | null;
  icon?: {
    url?: string | null;
    alternativeText?: string | null;
  } | null;
}

export interface CriticalMissionsSectionProps {
  title?: string | null;
  highlightTitle?: string | null;
  description?: string | null;
  cards?: CriticalMissionCard[] | null;
}

// Default 6 items matching exact Figma Frame 2147226540 specs
const DEFAULT_MISSIONS: CriticalMissionCard[] = [
  {
    number: '01',
    title: 'Workforce shortages',
    description: 'Address gaps in qualified healthcare professionals across clinical, public health, and specialized environments.',
  },
  {
    number: '02',
    title: 'Coverage continuity',
    description: 'Maintain seamless care delivery during transitions, leave periods, seasonal fluctuations, and unexpected staffing disruptions.',
  },
  {
    number: '03',
    title: 'Specialized expertise',
    description: 'Access hard-to-find clinical and administrative skill sets required for niche programs, patient populations, and compliance needs.',
  },
  {
    number: '04',
    title: 'Surge requirements',
    description: 'Quickly mobilize personnel and resources to address sudden spikes in patient volume, public health emergencies, or mission shifts.',
  },
  {
    number: '05',
    title: 'Operational complexity',
    description: 'Navigate strict federal and clinical regulations, credentialing standards, multi-facility coordination, and reporting demands.',
  },
  {
    number: '06',
    title: 'Mission readiness',
    description: 'Ensure healthcare teams are fully vetted, trained, and prepared to deliver uninterrupted care in high-stakes environments.',
  },
];

// Inline vector fallback icons matching Figma's icon box
function MissionCardIcon({ index, iconUrl, title }: { index: number; iconUrl?: string | null; title?: string }) {
  if (iconUrl) {
    return (
      <GlobalImage
        src={iconUrl}
        alt={title || 'Icon'}
        width={48}
        height={48}
        className="h-[2.25rem] w-[2.25rem] object-contain sm:h-[3rem] sm:w-[3rem]"
        containerClassName="bg-transparent"
      />
    );
  }

  // 6 distinctive medical / operational vector designs corresponding to the 6 cards in Figma
  switch (index % 6) {
    case 0:
      return (
        <svg className="w-8 h-8 sm:w-11 sm:h-11" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 1:
      return (
        <svg className="w-8 h-8 sm:w-11 sm:h-11" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 2:
      return (
        <svg className="w-8 h-8 sm:w-11 sm:h-11" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </svg>
      );
    case 3:
      return (
        <svg className="w-8 h-8 sm:w-11 sm:h-11" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
    case 4:
      return (
        <svg className="w-8 h-8 sm:w-11 sm:h-11" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    default:
      return (
        <svg className="w-8 h-8 sm:w-11 sm:h-11" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      );
  }
}

export function CriticalMissionsSection({
  title = 'Supporting the people behind critical healthcare missions.',
  highlightTitle,
  description = 'Healthcare organizations need more than access to candidates. They need dependable workforce planning, qualified professionals, operational readiness, and delivery models that can adapt to changing mission requirements.',
  cards,
}: CriticalMissionsSectionProps) {
  const displayCards: CriticalMissionCard[] = cards && cards.length > 0 ? cards : DEFAULT_MISSIONS;

  // Title rendering with optional highlightTitle in Brand Red if configured
  const renderTitle = () => {
    const rawTitle = title?.trim() || 'Supporting the people behind critical healthcare missions.';
    const rawHighlight = highlightTitle?.trim() || '';

    if (!rawHighlight) {
      return <span className="text-[#000000]">{rawTitle}</span>;
    }

    const escaped = rawHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'i');

    if (regex.test(rawTitle)) {
      const parts = rawTitle.split(regex);
      return parts.map((part, i) =>
        part.toLowerCase() === rawHighlight.toLowerCase() ? (
          <span key={i} className="text-[#F01424]">
            {part}
          </span>
        ) : (
          <span key={i} className="text-[#000000]">
            {part}
          </span>
        )
      );
    }

    return (
      <>
        <span className="text-[#F01424]">{rawHighlight} </span>
        <span className="text-[#000000]">{rawTitle}</span>
      </>
    );
  };

  return (
    <section
      aria-label={title || 'Critical Healthcare Missions'}
      className="isolate relative mx-auto w-full max-w-[120rem] bg-white"
    >
      <div className="px-6 py-5 sm:px-6 lg:px-10 xl:pt-[7.375rem] xl:pb-20 2xl:px-[7.5rem]">
        <div className="mx-auto flex w-full max-w-[105rem] flex-col items-start justify-between gap-8 sm:gap-10 xl:flex-row xl:gap-8 2xl:gap-[3.75rem]">
          <div className="w-full min-w-0 xl:sticky xl:top-[calc(var(--spacing-nav-h)+1.5rem)] xl:max-w-[53.125rem] xl:flex-1 xl:self-start 2xl:max-w-[56.5rem]">
            <h2 className="font-serif text-section font-normal tracking-tight text-brand-navy max-xl:text-[2rem] max-xl:leading-[2.5rem] [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit">
              <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title ?? '') }} />
            </h2>
            {description && (
              <p className="mt-3 max-w-[51.25rem] font-sans text-[1.5rem] font-normal leading-[2.5rem] text-[#000000] max-xl:text-base max-xl:leading-[1.375rem]">
                {description}
              </p>
            )}
          </div>

          <div className="flex w-full min-w-0 shrink-0 flex-col gap-5 xl:w-[30rem] 2xl:w-[36.375rem]">
              {displayCards.map((card, idx) => {
                const stepNum = card.number || (idx < 9 ? `0${idx + 1}` : `${idx + 1}`);

                return (
                  <div
                    key={card.id ?? card.documentId ?? `mission-${idx}`}
                    style={{ zIndex: idx + 1 }}
                    className="sticky top-[calc(var(--spacing-nav-h)+1rem)] flex h-auto min-h-[16rem] w-full shrink-0 flex-col justify-between overflow-hidden rounded-[1.25rem] border border-[#95C3EC] bg-[#F4F9FD] p-6 shadow-[0_8px_20px_rgba(33,33,33,0.06)] transition-[border-color,box-shadow] duration-300 hover:border-[#2B88D9] hover:shadow-md motion-reduce:transition-none sm:p-7 xl:top-[calc(var(--spacing-nav-h)+1.5rem)] 2xl:p-9"
                  >
                    <div className="relative z-10 flex w-full items-start justify-between gap-3">
                      <div className="flex size-14 shrink-0 items-center justify-center rounded-[0.8125rem] border border-[#000000] bg-[#95C3EC] sm:size-20 2xl:size-[6.5rem]">
                        <MissionCardIcon index={idx} iconUrl={card.icon?.url} title={stripHtml(card.title)} />
                      </div>

                      <span
                        className="pointer-events-none select-none font-sans text-[clamp(4.5rem,10vw,9.5rem)] font-bold leading-none tracking-tight text-transparent [-webkit-text-stroke-width:1px] [-webkit-text-stroke-color:#212121]"
                        aria-hidden="true"
                      >
                        {stepNum}
                      </span>
                    </div>

                    <div className="relative z-10 mt-5 xl:mt-auto">
                      <h3 className="mb-2 font-serif text-[1.125rem] font-normal leading-6 text-[#2F2F2F] xl:text-[1.75rem] xl:leading-[1.75rem]">
                        <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.title) }} />
                      </h3>
                      <p className="line-clamp-4 max-w-[31.25rem] min-w-0 break-words font-sans text-base font-normal leading-[1.375rem] text-[#212121] xl:leading-7">
                        {stripHtml(card.description)}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </section>
  );
}
