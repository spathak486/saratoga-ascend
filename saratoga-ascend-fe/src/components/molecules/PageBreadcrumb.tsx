import React from 'react';
import { Container, GeneralLink } from '../atoms';

/**
 * The trail under the header on interior pages: Home / current page.
 * Spacing matches the Who We Serve hero (Figma 2:1015).
 */
export function PageBreadcrumb({ label }: { label: string }) {
  const current = label.trim();
  if (!current) return null;

  return (
    <Container className="bg-white pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-4 xl:pt-4 xl:pb-6">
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
          <span aria-current="page">{current}</span>
        </p>
      </nav>
    </Container>
  );
}
