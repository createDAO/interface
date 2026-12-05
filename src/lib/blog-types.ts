// Shared types for the blog. Kept apart from ./blog.ts, which uses `fs` and must only be
// imported from getStaticProps / build scripts.

export const SITE_URL = 'https://createdao.org';

export interface PostMeta {
  slug: string;
  /** Where the post lives. MDX posts are /blog/<slug>; a guide page elsewhere keeps its own URL. */
  href: string;
  title: string;
  description: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  updated: string;
  category: string;
  author: string;
  image: string;
  imageAlt: string;
  ogImage: string;
  readingMinutes: number;
}

export interface TocHeading {
  id: string;
  text: string;
}

export interface FaqEntry {
  question: string;
  /** Plain text, for JSON-LD. */
  answer: string;
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
