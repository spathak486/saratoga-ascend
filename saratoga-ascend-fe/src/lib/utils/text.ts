/**
 * Global text cleaning utility for titles and text coming from CMS / CKEditor.
 * Removes outer HTML tags like <p>, <h2>, <h3>, <span>, unescapes entities,
 * and strips HTML tags cleanly so titles render as clean text without visible tags
 * in headings or alt attributes. Accepts any ReactNode / unknown safely.
 */

export function stripHtml(html?: any): any {
  if (html == null) return '';
  if (typeof html !== 'string') {
    // If it's a number or boolean, return as-is or string
    if (typeof html === 'number' || typeof html === 'boolean') return html;
    // If it's a React element or object, return as-is
    return html;
  }
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

/**
 * For rich titles where inline styling (like bold, colored spans, br) should be preserved,
 * but outer block wrappers (<p>, <h2>, <h3>, <div>) that cause nesting/hydration errors
 * and visual tag leaks are cleanly unwrapped.
 */
export function cleanHeadingHtml(html?: any): string {
  if (html == null) return '';
  if (typeof html !== 'string') return String(html);
  let str = html.trim();
  // Transform paragraph breaks into line breaks if multiple paragraphs entered
  str = str.replace(/<\/\s*p\s*>\s*<\s*p(\s+[^>]*)?>/gi, '<br/>');
  // Strip opening outer block tag
  str = str.replace(/^<\s*(p|div|h[1-6])(\s+[^>]*)?>/i, '');
  // Strip closing outer block tag
  str = str.replace(/<\/\s*(p|div|h[1-6])\s*>$/i, '');
  // Support {{highlighted}} marker syntax alongside CKEditor rich text
  str = str.replace(/\{\{(.*?)\}\}/g, '<span style="color:#D31E2D;">$1</span>');
  // Navy title color becomes the heading color. Red accents stay.
  str = str.replace(/\sstyle=(['"])([\s\S]*?)\1/gi, (_match, quote: string, styles: string) => {
    const next = styles
      .replace(/(?:^|;)\s*color\s*:\s*(?:#022e4c|rgb\(\s*2\s*,\s*46\s*,\s*76\s*\)|rgba\(\s*2\s*,\s*46\s*,\s*76\s*,[^)]+\))\s*/gi, '')
      .replace(/^\s*;+\s*|\s*;+\s*$/g, '')
      .trim();
    return next ? ` style=${quote}${next}${quote}` : '';
  });
  return str.trim();
}
