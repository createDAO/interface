// Server-only: reads the MDX posts in content/blog at build time. Import it from
// getStaticProps / getStaticPaths, never from a component.
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import GithubSlugger from 'github-slugger';
import type { FaqEntry, PostMeta, TocHeading } from './blog-types';

const POSTS_DIR = path.join(process.cwd(), 'content', 'blog');
const WORDS_PER_MINUTE = 230;

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

const minutesFor = (words: number) => Math.max(1, Math.round(words / WORDS_PER_MINUTE));

/** Markdown inline syntax → plain text (enough for headings, FAQ answers and word counts). */
export const stripMarkdown = (md: string) =>
  md
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|\*|_|`)/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const requireString = (data: Record<string, unknown>, key: string, file: string): string => {
  const v = data[key];
  if (typeof v !== 'string' || !v) throw new Error(`${file}: frontmatter "${key}" is missing`);
  return v;
};

const readPostFile = (slug: string) => {
  const file = path.join(POSTS_DIR, `${slug}.mdx`);
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  const meta: PostMeta = {
    slug,
    href: `/blog/${slug}`,
    title: requireString(data, 'title', file),
    description: requireString(data, 'description', file),
    date: requireString(data, 'date', file),
    updated: (data.updated as string) || requireString(data, 'date', file),
    category: (data.category as string) || 'Guides',
    author: (data.author as string) || 'CreateDAO Team',
    image: requireString(data, 'image', file),
    imageAlt: (data.imageAlt as string) || '',
    ogImage: (data.ogImage as string) || requireString(data, 'image', file),
    readingMinutes: minutesFor(countWords(stripMarkdown(content))),
  };
  return { meta, content };
};

/**
 * The long-form guide that used to be /blog/how-to-create-a-dao is now a page of its own
 * (src/pages/how-to-create-a-dao.tsx). It is listed with the posts so the blog index shows it.
 */
const guidePages = (): PostMeta[] => {
  const strings = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'public', 'locales', 'en', 'how-to-create-a-dao.json'), 'utf8'),
  );
  const words: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') words.push(stripMarkdown(v));
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(strings);
  return [
    {
      slug: 'how-to-create-a-dao',
      href: '/how-to-create-a-dao',
      title: strings.meta.ogTitle,
      description: strings.meta.description,
      date: '2026-02-23',
      updated: strings.meta.dateModified,
      category: 'Guides',
      author: 'CreateDAO Team',
      image: '/images/blog/how-to-create-a-dao/cover.webp',
      imageAlt:
        'How to create a DAO: illustration showing one-click deployment of three smart contracts — governance token, voting governor, and treasury — on Ethereum blockchain',
      ogImage: '/og/how-to-create-a-dao.jpg',
      readingMinutes: minutesFor(countWords(words.join(' '))),
    },
  ];
};

export const getPostSlugs = (): string[] =>
  fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''));

/** Every entry on the blog index, newest first. */
export const getAllPosts = (): PostMeta[] =>
  [...getPostSlugs().map((s) => readPostFile(s).meta), ...guidePages()].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

export const getPost = (slug: string) => {
  const { meta, content } = readPostFile(slug);
  return { meta, content, headings: extractHeadings(content), faq: extractFaq(content) };
};

/** The h2s, with the same ids rehype-slug gives them (one slugger over every heading, in order). */
const extractHeadings = (md: string): TocHeading[] => {
  const slugger = new GithubSlugger();
  const out: TocHeading[] = [];
  for (const line of md.split('\n')) {
    const m = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const text = stripMarkdown(m[2]);
    const id = slugger.slug(text);
    if (m[1].length === 2) out.push({ id, text });
  }
  return out;
};

/** <FaqItem question="…">answer</FaqItem> blocks → plain-text pairs for the FAQPage JSON-LD. */
const extractFaq = (md: string): FaqEntry[] =>
  [...md.matchAll(/<FaqItem question="([^"]+)">([\s\S]*?)<\/FaqItem>/g)].map((m) => ({
    question: m[1],
    answer: stripMarkdown(m[2]),
  }));
