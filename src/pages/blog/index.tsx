import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import type { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import nextI18NextConfig from '../../../next-i18next.config.js';
import Layout from '../../components/layout/Layout';
import { FeaturedPostCard, PostRow } from '../../components/blog/PostCard';
import { SITE_URL, type PostMeta } from '../../lib/blog-types';

interface Props {
  posts: PostMeta[];
}

const TITLE = 'CreateDAO Blog: Guides & Tutorials for DAO Creation';
const DESCRIPTION =
  'Plain-language guides to how DAOs work and how to launch your own: governance tokens, on-chain voting, treasuries and more, from the team behind CreateDAO.';
const URL = `${SITE_URL}/blog`;

const RssIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.18 15.64a2.18 2.18 0 110 4.36 2.18 2.18 0 010-4.36zM4 4.44A15.56 15.56 0 0119.56 20h-2.83A12.73 12.73 0 004 7.27V4.44zm0 5.66a9.9 9.9 0 019.9 9.9h-2.83A7.07 7.07 0 004 12.93V10.1z" />
  </svg>
);

const BlogIndexPage = ({ posts }: Props) => {
  const [featured, ...rest] = posts;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'CreateDAO Blog',
      description: DESCRIPTION,
      url: URL,
      publisher: { '@type': 'Organization', name: 'CreateDAO', url: SITE_URL },
      blogPost: posts.map((p) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.description,
        url: `${SITE_URL}${p.href}`,
        datePublished: p.date,
        dateModified: p.updated,
        image: `${SITE_URL}${p.ogImage}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: URL },
      ],
    },
  ];

  return (
    <Layout>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={URL} />
        <link rel="alternate" type="application/rss+xml" title="CreateDAO Blog" href={`${SITE_URL}/blog/feed.xml`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="CreateDAO" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={URL} />
        {featured && <meta property="og:image" content={`${SITE_URL}${featured.ogImage}`} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@createdao" />
        {jsonLd.map((schema, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        ))}
      </Head>

      {/* ─────── Masthead ─────── */}
      <section className="relative overflow-hidden border-b border-gray-100 bg-gradient-to-b from-primary-100/50 via-white to-white dark:border-gray-800 dark:from-gray-800/60 dark:via-gray-900 dark:to-gray-900">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(circle_at_1px_1px,rgb(148_163_184/0.35)_1px,transparent_0)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent)] dark:opacity-20"
          aria-hidden="true"
        />
        <div className="container relative mx-auto max-w-5xl px-4 pb-14 pt-14 md:pb-20 md:pt-20">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-primary-700 dark:text-primary-400">
            CreateDAO Blog
          </p>
          <h1 className="mb-5 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-gray-900 md:text-5xl lg:text-6xl dark:text-white">
            Guides for people building DAOs
          </h1>
          <p className="mb-8 max-w-2xl text-lg leading-relaxed text-gray-600 md:text-xl dark:text-gray-300">
            How DAOs work, explained without jargon, and step-by-step guides to launching your own, from the team behind CreateDAO.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
            >
              Create a DAO
            </Link>
            <a
              href="/blog/feed.xml"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:text-white"
            >
              <RssIcon /> RSS
            </a>
          </div>
        </div>
      </section>

      {/* ─────── Posts ─────── */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto max-w-5xl px-4">
          {featured && <FeaturedPostCard post={featured} />}

          {rest.length > 0 && (
            <div className="mt-16">
              <h2 className="mb-4 px-3 text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                More guides
              </h2>
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {rest.map((p) => (
                  <div key={p.slug} className="py-3">
                    <PostRow post={p} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─────── CTA band ─────── */}
      <section className="pb-20">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="relative overflow-hidden rounded-3xl bg-gray-900 px-6 py-12 md:px-14 md:py-14 dark:bg-gray-800 dark:ring-1 dark:ring-gray-700">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary-600/30 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div>
                <h2 className="mb-2 text-2xl font-bold text-white md:text-3xl">Done reading? Deploy one.</h2>
                <p className="max-w-xl text-gray-300">
                  Governance token, on-chain voting and a treasury, in one transaction. Try it free on the Sepolia testnet first.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <Link href="/create" className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white transition hover:bg-primary-700">
                  Create your DAO
                </Link>
                <Link href="/create?network=sepolia" className="inline-flex items-center justify-center rounded-xl border border-gray-700 bg-gray-800 px-6 py-3 font-semibold text-white transition hover:bg-gray-700 dark:bg-gray-900">
                  Try on Sepolia
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

BlogIndexPage.renderOnServer = true;

export const getStaticProps: GetStaticProps<Props> = async ({ locale }) => {
  const { getAllPosts } = await import('../../lib/blog');
  return {
    props: {
      ...(await serverSideTranslations(locale || 'en', ['common', 'navigation'], nextI18NextConfig)),
      posts: getAllPosts(),
    },
  };
};

export default BlogIndexPage;
