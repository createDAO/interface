import React from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import type { GetStaticPaths, GetStaticProps } from 'next';
import { MDXRemote, type MDXRemoteSerializeResult } from 'next-mdx-remote';
import { serialize } from 'next-mdx-remote/serialize';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import nextI18NextConfig from '../../../next-i18next.config.js';
import Layout from '../../components/layout/Layout';
import { mdxComponents } from '../../components/blog/MdxComponents';
import { MobileTableOfContents, TableOfContents } from '../../components/blog/TableOfContents';
import ReadingProgress from '../../components/blog/ReadingProgress';
import ShareLinks from '../../components/blog/ShareLinks';
import { CategoryChip, PostCard, PostRow } from '../../components/blog/PostCard';
import { formatDate, SITE_URL, type FaqEntry, type PostMeta, type TocHeading } from '../../lib/blog-types';

interface Props {
  meta: PostMeta;
  source: MDXRemoteSerializeResult;
  headings: TocHeading[];
  faq: FaqEntry[];
  related: PostMeta[];
}

const ARTICLE_ID = 'article-body';

const buildJsonLd = (meta: PostMeta, url: string, faq: FaqEntry[]) => {
  const graph: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: meta.title,
      description: meta.description,
      image: [`${SITE_URL}${meta.ogImage}`, `${SITE_URL}${meta.image}`],
      datePublished: meta.date,
      dateModified: meta.updated,
      author: { '@type': 'Organization', name: 'CreateDAO', url: SITE_URL },
      publisher: {
        '@type': 'Organization',
        name: 'CreateDAO',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.png` },
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      articleSection: meta.category,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: meta.title, item: url },
      ],
    },
  ];
  if (faq.length) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }
  return graph;
};

const BlogPostPage = ({ meta, source, headings, faq, related }: Props) => {
  // The posts are English only; every locale points search engines at the one English URL.
  const url = `${SITE_URL}/blog/${meta.slug}`;
  const ogImage = `${SITE_URL}${meta.ogImage}`;
  const jsonLd = buildJsonLd(meta, url, faq);
  const wasUpdated = meta.updated !== meta.date;

  return (
    <Layout>
      <Head>
        <title>{`${meta.title} | CreateDAO Blog`}</title>
        <meta name="description" content={meta.description} />
        <link rel="canonical" href={url} />
        <link rel="alternate" type="application/rss+xml" title="CreateDAO Blog" href={`${SITE_URL}/blog/feed.xml`} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="CreateDAO" />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="article:published_time" content={meta.date} />
        <meta property="article:modified_time" content={meta.updated} />
        <meta property="article:section" content={meta.category} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@createdao" />
        <meta name="twitter:title" content={meta.title} />
        <meta name="twitter:description" content={meta.description} />
        <meta name="twitter:image" content={ogImage} />
        {jsonLd.map((schema, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        ))}
      </Head>

      <ReadingProgress targetId={ARTICLE_ID} />

      <article>
        {/* ─────── Header ─────── */}
        <header className="relative overflow-hidden border-b border-gray-100 bg-gradient-to-b from-primary-100/50 via-white to-white pb-28 pt-12 md:pb-36 md:pt-16 dark:border-gray-800 dark:from-gray-800/60 dark:via-gray-900 dark:to-gray-900">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(circle_at_1px_1px,rgb(148_163_184/0.35)_1px,transparent_0)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent)] dark:opacity-20"
            aria-hidden="true"
          />
          <div className="container relative mx-auto max-w-4xl px-4">
            <nav className="mb-8 text-sm text-gray-500 dark:text-gray-400" aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" className="hover:text-gray-900 dark:hover:text-white">Home</Link>
                </li>
                <li aria-hidden="true" className="text-gray-300 dark:text-gray-600">/</li>
                <li>
                  <Link href="/blog" className="hover:text-gray-900 dark:hover:text-white">Blog</Link>
                </li>
                <li aria-hidden="true" className="text-gray-300 dark:text-gray-600">/</li>
                <li className="text-gray-700 dark:text-gray-300">{meta.category}</li>
              </ol>
            </nav>

            <div className="mb-5 flex flex-wrap items-center gap-3">
              <CategoryChip>{meta.category}</CategoryChip>
              <span className="text-sm text-gray-500 dark:text-gray-400">{meta.readingMinutes} min read</span>
            </div>

            <h1 className="mb-6 text-4xl font-bold leading-[1.1] tracking-tight text-gray-900 md:text-5xl lg:text-[3.4rem] dark:text-white">
              {meta.title}
            </h1>
            <p className="mb-8 max-w-3xl text-lg leading-relaxed text-gray-600 md:text-xl dark:text-gray-300">
              {meta.description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
                  <Image src="/favicon.png" alt="" width={28} height={28} />
                </span>
                <div className="text-sm">
                  <p className="font-semibold text-gray-900 dark:text-white">{meta.author}</p>
                  <p className="text-gray-500 dark:text-gray-400">
                    <time dateTime={meta.date}>{formatDate(meta.date)}</time>
                    {wasUpdated && (
                      <>
                        {' · Updated '}
                        <time dateTime={meta.updated}>{formatDate(meta.updated)}</time>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <ShareLinks url={url} title={meta.title} />
            </div>
          </div>
        </header>

        {/* ─────── Cover ─────── */}
        <div className="container mx-auto -mt-20 max-w-5xl px-4 md:-mt-28">
          <div className="relative overflow-hidden rounded-2xl bg-gray-900 shadow-2xl shadow-gray-900/10 ring-1 ring-gray-900/5 md:rounded-3xl dark:ring-white/10">
            <Image
              src={meta.image}
              alt={meta.imageAlt}
              width={1408}
              height={768}
              priority
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="h-auto w-full"
            />
          </div>
        </div>

        {/* ─────── Body ─────── */}
        <div className="container mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
            <div className="mx-auto w-full max-w-[44rem] min-w-0">
              <MobileTableOfContents headings={headings} />
              <div id={ARTICLE_ID} className="blog-prose">
                <MDXRemote {...source} components={mdxComponents} />
              </div>

              <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-8 dark:border-gray-800">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Found this useful? Share it with someone starting a DAO.
                </p>
                <ShareLinks url={url} title={meta.title} />
              </div>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-8">
                <TableOfContents headings={headings} />
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-800/60">
                  <p className="mb-1 font-semibold text-gray-900 dark:text-white">Launch a DAO</p>
                  <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                    Token, governor and treasury, deployed in one transaction.
                  </p>
                  <Link
                    href="/create"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
                  >
                    Create your DAO
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {/* ─────── Keep reading ─────── */}
      {related.length > 0 && (
        <section className="border-t border-gray-100 bg-gray-50 py-16 md:py-20 dark:border-gray-800 dark:bg-gray-800/30">
          <div className="container mx-auto max-w-5xl px-4">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-bold text-gray-900 md:text-3xl dark:text-white">Keep reading</h2>
              <Link href="/blog" className="text-sm font-semibold text-primary-700 hover:underline dark:text-primary-400">
                All posts →
              </Link>
            </div>
            {related.length === 1 ? (
              <PostRow post={related[0]} />
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {related.map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </Layout>
  );
};

// Blog pages have no wallet features, so _app renders them on the server (see _app.tsx).
BlogPostPage.renderOnServer = true;

export const getStaticPaths: GetStaticPaths = async ({ locales = ['en'] }) => {
  const { getPostSlugs } = await import('../../lib/blog');
  const slugs = getPostSlugs();
  return {
    paths: locales.flatMap((locale) => slugs.map((slug) => ({ params: { slug }, locale }))),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<Props> = async ({ params, locale }) => {
  const { getAllPosts, getPost } = await import('../../lib/blog');
  const slug = String(params?.slug);
  const { meta, content, headings, faq } = getPost(slug);
  const source = await serialize(content, {
    mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] },
  });
  const related = getAllPosts()
    .filter((p) => p.slug !== slug)
    .slice(0, 2);

  return {
    props: {
      ...(await serverSideTranslations(locale || 'en', ['common', 'navigation'], nextI18NextConfig)),
      meta,
      source,
      headings,
      faq,
      related,
    },
  };
};

export default BlogPostPage;
