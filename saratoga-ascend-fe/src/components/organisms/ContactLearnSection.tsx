import { cleanHeadingHtml, stripHtml } from '@/lib/utils/text';
import React from 'react';
import { Container, GlobalImage, Heading, Section } from '../atoms';

export interface ContactLearnCard {
  number: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  /** The centre card is taller and set one step larger. */
  featured?: boolean;
  imageSrc?: string;
}

export interface ContactLearnSectionProps {
  title?: string;
  titleLead?: string;
  titleClose?: string;
  description?: string;
  imageSrc?: string;
  imageAlt?: string;
  cards?: ContactLearnCard[];
}

const DEFAULT_CARDS: ContactLearnCard[] = [
  {
    number: '01',
    title: 'What We Do',
    description: 'Explore six integrated solution areas.',
    actionLabel: 'View Solutions',
    href: '/what-we-do',
  },
  {
    number: '02',
    title: 'Who We Serve',
    description: 'Learn how capabilities align with Federal and SLED environments.',
    actionLabel: 'Explore Who We Serve',
    href: '/who-we-serve',
    featured: true,
  },
  {
    number: '03',
    title: 'Contracts',
    description: 'Review contract vehicles and procurement information.',
    actionLabel: 'Explore Contracts',
    href: '/contract-vehicles',
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[1.15em]" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Learn-more cards (Figma 2219:1688). The three photos are the same frame.
 * The centre card sits higher and uses the larger type step.
 */
export const ContactLearnSection: React.FC<ContactLearnSectionProps> = ({
  title,
  titleLead = 'Learn more',
  titleClose = 'about Saratoga Ascend.',
  description = 'If you are still evaluating your requirements, explore our solutions, who we serve, contracts, capabilities, and insights before starting a conversation.',
  imageSrc = '/images/contact/learn/team.jpg',
  imageAlt = 'Healthcare and government teams collaborating around a conference table',
  cards = DEFAULT_CARDS,
}) => (
  <Section
    aria-labelledby="contact-learn-heading"
    tone="surface"
    spacing="none"
    bleed
    className="py-5 xl:py-[40px]"
  >
    <Container className="flex flex-col gap-10 xl:gap-[3.75rem]">
      <div className="flex max-w-[70.75rem] flex-col gap-3">
        <Heading
          id="contact-learn-heading"
          level={2}
          size="section"
          tone="inherit"
          className="text-black max-xl:text-[2rem]! max-xl:leading-[2.5rem]! [&_p]:m-0 [&_p]:font-[inherit] [&_p]:leading-[inherit] [&_p]:text-inherit"
        >
          {title ? (
            <span dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(title) }} />
          ) : (
            <>
              <span className="text-brand-red">{titleLead}</span> {titleClose}
            </>
          )}
        </Heading>
        {description ? (
          <p className="font-sans text-section-lead font-normal text-ink max-xl:text-base! max-xl:leading-[1.375rem]! min-[120rem]:leading-[2.5rem]">{stripHtml(description)}</p>
        ) : null}
      </div>

      <ul className="grid grid-cols-1 items-center gap-8 xl:grid-cols-[minmax(0,487fr)_minmax(0,585fr)_minmax(0,487fr)] xl:gap-x-[3.75rem]">
        {cards.map((card, index) => (
          <li key={card.number}>
            <article
              className={`flex h-full flex-col overflow-hidden border border-slate-line/90 bg-white shadow-[0_13px_39px_-13px_rgba(8,47,75,0.06)] ${
                card.featured ? 'rounded-[2.35rem]' : 'rounded-[1.956rem]'
              }`}
            >
              <div className={`relative overflow-hidden ${card.featured ? 'aspect-[5/4]' : 'aspect-[4/3]'}`}>
                <GlobalImage
                  src={card.imageSrc || imageSrc}
                  alt={index === 0 ? imageAlt : ''}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 1280px) 100vw, 34rem"
                  className="object-cover"
                  containerClassName="absolute inset-0"
                />
                <GlobalImage
                  src="/images/contact/learn/wave-fill.svg"
                  alt=""
                  width={489.569}
                  height={32.454}
                  unoptimized
                  className="pointer-events-none h-auto w-full object-fill"
                  containerClassName="pointer-events-none absolute inset-x-0 bottom-0 h-auto w-full bg-transparent"
                />
                <GlobalImage
                  src="/images/contact/learn/wave.svg"
                  alt=""
                  width={484.688}
                  height={26.842}
                  unoptimized
                  className="pointer-events-none h-auto w-full object-fill"
                  containerClassName="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-auto w-full bg-transparent"
                />
                <span
                  className={`absolute top-4 right-4 inline-flex items-center justify-center rounded-full bg-brand-red font-sans font-bold tracking-wide text-white ${
                    card.featured ? 'size-12 text-[1.175rem]' : 'size-10 text-[0.978rem]'
                  }`}
                >
                  {card.number}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 px-[clamp(1rem,1.5vw,1.5rem)] pt-4 pb-5">
                <h3
                  className={`font-serif text-ink ${card.featured ? 'text-subtitle' : 'text-card'}`}
                >
                  {stripHtml(card.title)}
                </h3>
                <p className={`line-clamp-4 min-w-0 break-words font-sans text-ink max-xl:text-base! max-xl:leading-[1.375rem]! ${card.featured ? 'text-card-copy' : 'text-body'}`}>
                  {stripHtml(card.description)}
                </p>
                <a
                  href={card.href}
                  className={`group mt-auto inline-flex items-center gap-2 border-t border-brand-red-wash pt-3 font-serif text-ink transition-colors duration-300 ease-out hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy motion-reduce:transition-none ${
                    card.featured ? 'text-body' : 'text-nav'
                  }`}
                >
                  {card.actionLabel}
                  <span className="transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transition-none">
                    <ArrowIcon />
                  </span>
                </a>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Container>
  </Section>
);
