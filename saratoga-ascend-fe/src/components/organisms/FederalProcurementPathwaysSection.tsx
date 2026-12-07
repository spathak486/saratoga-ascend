'use client';

import React, { useState } from 'react';
import { CtaButton } from '../molecules/CtaButton';
import { cleanHeadingHtml } from '@/lib/utils/text';

export interface ProcurementContractItem {
  id?: string | number | null;
  documentId?: string | null;
  title: string;
  contractNumber?: string | null;
  subtitle?: string | null;
  categoryLabel?: string | null;
  categories?: string | null;
  description?: string | null;
  link?: {
    label?: string | null;
    href?: string | null;
    target?: string | null;
    isExternal?: boolean | null;
  } | null;
}

export interface ProcurementPathwayCard {
  id?: string | number | null;
  documentId?: string | null;
  cardTitle: string;
  cardSubtitle?: string | null;
  description?: string | null;
  cta?: {
    label?: string | null;
    href?: string | null;
    target?: string | null;
    isExternal?: boolean | null;
  } | null;
  items?: ProcurementContractItem[] | null;
}

export interface FederalProcurementPathwaysSectionProps {
  title?: string | null;
  description?: string | null;
  cards?: ProcurementPathwayCard[] | null;
}

export function FederalProcurementPathwaysSection({
  title,
  description,
  cards,
}: FederalProcurementPathwaysSectionProps) {
  const displayCards = cards || [];

  // Accordion state: by default, first card is expanded if cards exist
  const [expandedCardIndices, setExpandedCardIndices] = useState<number[]>([0]);

  const toggleCardAccordion = (index: number) => {
    setExpandedCardIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  const cleanTitle = title?.trim() || '';
  const cleanDesc = description?.trim() || '';

  // If nothing is provided from backend, don't render an empty section
  if (!cleanTitle && !cleanDesc && (!displayCards || displayCards.length === 0)) {
    return null;
  }

  return (
    <section
      aria-label="Federal Procurement Pathways"
      className="relative mx-auto w-full max-w-[120rem] overflow-hidden bg-[#FAFAFA] px-4 py-5 xl:py-[40px] sm:px-8 md:px-12 xl:px-[7.375rem]"
    >
      {/* Top Header Area (CKEditor Title & Description) */}
      {(cleanTitle || cleanDesc) && (
        <div className="mx-auto mb-6 flex w-full max-w-[105rem] flex-col items-start xl:mb-14">
          {cleanTitle ? (
            <div
              className="ck-content max-w-[94.5rem] font-serif text-section font-normal tracking-tight text-[#000000] [&_p]:m-0 [&_p]:font-inherit [&_p]:text-inherit [&_h1]:m-0 [&_h1]:font-inherit [&_h1]:text-inherit [&_h2]:m-0 [&_h2]:font-inherit [&_h2]:text-inherit [&_h3]:m-0 [&_h3]:font-inherit [&_h3]:text-inherit max-xl:text-[2rem]! max-xl:leading-[2.5rem]!"
              style={{ fontFamily: "'DM Serif Text', serif" }}
              dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(cleanTitle) }}
            />
          ) : null}

          {cleanDesc ? (
            <div
              className="ck-content mt-6 max-w-[90.5625rem] font-sans text-section-lead font-normal text-[#000000] max-xl:text-base! max-xl:leading-[1.375rem]! xl:mt-7 [&_p]:m-0 [&_p]:font-inherit [&_p]:text-inherit [&_p]:max-xl:text-base [&_p]:max-xl:leading-[1.375rem]"
              style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
              dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(cleanDesc) }}
            />
          ) : null}
        </div>
      )}

      {/* Multiple Order Landing Cards: completely dynamic from BE */}
      {displayCards.length > 0 && (
        <div className="mx-auto flex w-full max-w-[105rem] flex-col gap-[18px] xl:gap-12">
          {displayCards.map((card, cardIndex) => {
            const isCardOpen = expandedCardIndices.includes(cardIndex);
            const ctaLabel = card.cta?.label?.trim() || '';
            const ctaHref = card.cta?.href || '/contact';
            const items = card.items || [];

            return (
              <div
                key={card.documentId || card.id || `card-${cardIndex}`}
                className="relative box-border flex w-full flex-col rounded-[1.5rem] border border-black/80 bg-gradient-to-b from-[#F1F8FE] to-[#FFFFFF] p-5 shadow-[0px_0px_20px_rgba(0,0,0,0.12)] transition-shadow duration-300 hover:shadow-[0px_4px_24px_rgba(0,0,0,0.16)] sm:rounded-[2rem] xl:p-[40px_60px]"
              >
                {/* Accordion Card Header */}
                <button
                  type="button"
                  onClick={() => toggleCardAccordion(cardIndex)}
                  aria-expanded={isCardOpen}
                  className="group flex w-full cursor-pointer items-start justify-between text-left transition-colors"
                >
                  <div className="flex flex-col pr-4">
                    {card.cardTitle ? (
                      <h3
                        className="font-sans text-subtitle font-semibold text-[#000000] transition-colors group-hover:text-[#2B88D9] max-xl:text-[1.25rem]! max-xl:leading-[1.625rem]!"
                        style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
                      >
                        {card.cardTitle}
                      </h3>
                    ) : null}

                    {card.cardSubtitle ? (
                      <p
                        className="mt-2 font-sans text-body font-light text-[#616161] max-xl:text-base! max-xl:leading-[1.375rem]!"
                        style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
                      >
                        {card.cardSubtitle}
                      </p>
                    ) : null}
                  </div>

                  {/* Closed: chevron down. Open: same chevron rotated up, still blue so it stays visible. */}
                  <span
                    className={`mt-1 flex size-10 shrink-0 items-center justify-center rounded-full border border-[#2B88D9] bg-white text-[#2B88D9] shadow-sm transition-shadow duration-300 motion-reduce:transition-none sm:size-12 ${
                      isCardOpen ? 'shadow-md' : 'hover:bg-[#F1F8FE]'
                    }`}
                    aria-hidden="true"
                  >
                    <svg
                      className={`size-6 transition-transform duration-300 motion-reduce:transition-none ${
                        isCardOpen ? 'rotate-180' : ''
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </button>

                {/* Accordion Card Collapsible Body */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isCardOpen ? 'mt-4 grid-rows-[1fr] opacity-100 xl:mt-8' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    {/* Inside: Description + CTA Button Row */}
                    {(card.description || ctaLabel) && (
                      <div className="flex w-full flex-col items-start justify-between gap-6 pt-2 lg:flex-row lg:items-center">
                        {card.description ? (
                          <div
                            className="ck-content max-w-[65.5625rem] font-sans text-body font-light text-[#212121] max-xl:text-base! max-xl:leading-[1.375rem]! [&_p]:m-0 [&_p]:font-inherit [&_p]:text-inherit [&_p]:leading-inherit [&_p]:max-xl:text-base [&_p]:max-xl:leading-[1.375rem]"
                            style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
                            dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(card.description) }}
                          />
                        ) : null}

                        {ctaLabel ? (
                          <div className="shrink-0 self-start lg:self-center">
                            <CtaButton
                              href={ctaHref}
                              shape="square"
                              buttonVariant="cta"
                              className="min-h-[3.5rem] px-6 text-[1.125rem] leading-[23px] sm:min-h-[3.75rem] sm:px-7 sm:text-[1.25rem] sm:leading-[1.5]"
                            >
                              {ctaLabel}
                            </CtaButton>
                          </div>
                        ) : null}
                      </div>
                    )}

                    {/* Divider Line (shown when there are items or description/cta) */}
                    {items.length > 0 && (
                      <div className="my-8 w-full border-t-2 border-[#3E7DAB] xl:my-10" />
                    )}

                    {/* Timeline & Contract Items inside Accordion */}
                    {items.length > 0 && (
                      <div className="relative flex w-full flex-col">
                        {items.map((item, itemIndex) => {
                          const isLastItem = itemIndex === items.length - 1;

                          // Parse categories text lines or CKEditor html
                          const categoriesRaw = item.categories?.trim() || '';
                          const isHtml = categoriesRaw.includes('<') && categoriesRaw.includes('>');
                          const categoryLines = !isHtml && categoriesRaw
                            ? categoriesRaw
                                .split(/\r?\n/)
                                .map((l) => l.trim())
                                .filter(Boolean)
                            : [];

                          return (
                            <div key={item.documentId || item.id || `item-${itemIndex}`} className="relative flex w-full gap-4 sm:gap-6 xl:gap-8">
                              {/* Timeline Column */}
                              <div className="relative flex flex-col items-center">
                                <div className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-[1.33px] border-black bg-white sm:size-10">
                                  <span className="size-[1.125rem] rounded-full bg-[#2B88D9] sm:size-[1.3331rem]" />
                                </div>

                                {!isLastItem ? (
                                  <div className="hidden w-0 flex-1 border-r-[1.33px] border-dashed border-black/80 xl:block" />
                                ) : null}
                              </div>

                              {/* Item Content */}
                              <div className={`flex flex-1 flex-col ${isLastItem ? 'pb-2' : 'pb-8 sm:pb-12 xl:pb-14'}`}>
                                <div className="flex flex-col pr-4">
                                  {item.title ? (
                                    <h4
                                      className="font-sans text-subtitle font-semibold text-[#212121] max-xl:text-[1.25rem]! max-xl:leading-[1.625rem]!"
                                      style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
                                    >
                                      {item.title}
                                    </h4>
                                  ) : null}

                                  {item.subtitle || item.contractNumber ? (
                                    <p
                                      className="mt-2 font-sans text-body font-light text-[#212121] max-xl:text-base! max-xl:leading-[1.375rem]!"
                                      style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
                                    >
                                      {item.subtitle || `Contract Number: ${item.contractNumber}`}
                                    </p>
                                  ) : null}
                                </div>

                                {/* Details & Categories Drawer (rendered only if categories, description, or link exist) */}
                                {(item.categoryLabel || categoriesRaw || item.description || (item.link?.label && item.link?.href)) && (
                                  <div className="mt-4 max-sm:-ml-[3.25rem] max-sm:w-[calc(100%+3.25rem)] sm:max-xl:-ml-16 sm:max-xl:w-[calc(100%+4rem)] xl:mt-6">
                                    <div className="rounded-[1rem] border border-[#DAE5ED] bg-white/70 p-4 sm:p-6 xl:p-8">
                                      {item.categoryLabel ? (
                                        <h5
                                          className="font-sans text-subtitle font-semibold text-[#212121] max-xl:text-[1.25rem]! max-xl:leading-[1.625rem]!"
                                          style={{ fontFamily: "'Google Sans Flex', sans-serif" }}
                                        >
                                          {item.categoryLabel}
                                        </h5>
                                      ) : null}

                                      {/* If categories is CKEditor HTML */}
                                      {isHtml ? (
                                        <div
                                          className="ck-content mt-4 font-sans text-body font-light text-[#212121] max-xl:text-base! max-xl:leading-[1.375rem]! [&_ul]:list-disc [&_ul]:pl-5 [&_p]:m-0 [&_p]:max-xl:text-base [&_p]:max-xl:leading-[1.375rem]"
                                          dangerouslySetInnerHTML={{ __html: cleanHeadingHtml(categoriesRaw) }}
                                        />
                                      ) : categoryLines.length > 0 ? (
                                        <ul className="mt-4 flex flex-col gap-2 font-sans text-body font-light text-[#212121] max-xl:text-base! max-xl:leading-[1.375rem]!">
                                          {categoryLines.map((line, lIdx) => (
                                            <li key={lIdx} className="flex items-start gap-2.5">
                                              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#2B88D9]" />
                                              <span>{line}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      ) : item.description ? (
                                        <p className="mt-4 font-sans text-body font-light text-[#212121] max-xl:text-base! max-xl:leading-[1.375rem]!">
                                          {item.description}
                                        </p>
                                      ) : null}

                                      {item.link?.label && item.link?.href ? (
                                        <div className="mt-6">
                                          <a
                                            href={item.link.href}
                                            target={item.link.target || '_self'}
                                            className="inline-flex items-center gap-2 font-sans text-[1rem] font-semibold text-[#006CAF] underline transition-colors hover:text-[#022542] sm:text-[1.125rem]"
                                          >
                                            <span>{item.link.label}</span>
                                            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                              <path d="M5 12h14" />
                                              <path d="m12 5 7 7-7 7" />
                                            </svg>
                                          </a>
                                        </div>
                                      ) : null}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
