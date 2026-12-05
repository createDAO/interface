import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { formatDate, type PostMeta } from '../../lib/blog-types';

export const PostMetaLine: React.FC<{ post: PostMeta; className?: string }> = ({ post, className = '' }) => (
  <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500 dark:text-gray-400 ${className}`}>
    <time dateTime={post.date}>{formatDate(post.date)}</time>
    <span aria-hidden="true">·</span>
    <span>{post.readingMinutes} min read</span>
  </div>
);

export const CategoryChip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-800 dark:bg-primary-900/40 dark:text-primary-300">
    {children}
  </span>
);

const Arrow = () => (
  <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);

/** The big card at the top of the blog index. */
export const FeaturedPostCard: React.FC<{ post: PostMeta }> = ({ post }) => (
  <Link
    href={post.href}
    className="group grid overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl md:grid-cols-2 dark:border-gray-700 dark:bg-gray-800/60"
  >
    <div className="relative aspect-[16/9] overflow-hidden bg-gray-900 md:aspect-auto md:min-h-[22rem]">
      <Image
        src={post.image}
        alt={post.imageAlt}
        fill
        priority
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
    <div className="flex flex-col justify-center p-7 md:p-10">
      <div className="mb-4 flex items-center gap-3">
        <CategoryChip>{post.category}</CategoryChip>
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Latest</span>
      </div>
      <h2 className="mb-4 text-2xl font-bold leading-tight tracking-tight text-gray-900 group-hover:text-primary-700 md:text-3xl dark:text-white dark:group-hover:text-primary-300">
        {post.title}
      </h2>
      <p className="mb-6 text-gray-600 dark:text-gray-300">{post.description}</p>
      <div className="mt-auto flex items-center justify-between gap-4">
        <PostMetaLine post={post} />
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 dark:text-primary-400">
          Read <Arrow />
        </span>
      </div>
    </div>
  </Link>
);

/** A row in the list below the featured post. */
export const PostRow: React.FC<{ post: PostMeta }> = ({ post }) => (
  <Link
    href={post.href}
    className="group grid items-center gap-5 rounded-2xl p-3 transition hover:bg-gray-50 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-8 dark:hover:bg-gray-800/60"
  >
    <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-gray-900 ring-1 ring-gray-200 dark:ring-gray-700">
      <Image src={post.image} alt={post.imageAlt} fill sizes="(min-width: 640px) 14rem, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
    </div>
    <div className="min-w-0">
      <div className="mb-2 flex items-center gap-3">
        <CategoryChip>{post.category}</CategoryChip>
      </div>
      <h3 className="mb-2 text-xl font-bold leading-snug text-gray-900 group-hover:text-primary-700 dark:text-white dark:group-hover:text-primary-300">
        {post.title}
      </h3>
      <p className="mb-3 line-clamp-2 text-gray-600 dark:text-gray-400">{post.description}</p>
      <PostMetaLine post={post} />
    </div>
  </Link>
);

/** Compact card for "Keep reading" under an article. */
export const PostCard: React.FC<{ post: PostMeta }> = ({ post }) => (
  <Link
    href={post.href}
    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800/60"
  >
    <div className="relative aspect-[16/9] overflow-hidden bg-gray-900">
      <Image src={post.image} alt={post.imageAlt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
    </div>
    <div className="flex flex-1 flex-col p-6">
      <h3 className="mb-2 text-lg font-bold leading-snug text-gray-900 group-hover:text-primary-700 dark:text-white dark:group-hover:text-primary-300">
        {post.title}
      </h3>
      <p className="mb-4 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{post.description}</p>
      <PostMetaLine post={post} className="mt-auto" />
    </div>
  </Link>
);
