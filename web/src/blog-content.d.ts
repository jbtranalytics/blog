/**
 * Types for the module published by `web/content-plugin.js`.
 */
declare module 'virtual:blog-content' {
  export type ContentMetadata = {
    title: string;
    description: string;
    date: string | null;
    tags: string[];
    draft: boolean;
  };

  export type ContentDocument = {
    kind: 'post' | 'page';
    /** URL slug derived from the filename, date prefix stripped. */
    slug: string;
    /** Path relative to the content library, for error messages. */
    source: string;
    metadata: ContentMetadata;
    /** Rendered HTML, code already highlighted. */
    html: string;
    /** Prose word count, excluding code. */
    words: number;
  };

  export const documents: ContentDocument[];
}
