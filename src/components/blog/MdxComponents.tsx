import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { MDXRemoteProps } from 'next-mdx-remote';

// ────────────────────────────────────────────────────────────
// Elements the MDX posts can use
// ────────────────────────────────────────────────────────────

const LinkIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>
);

const Heading = (Tag: 'h2' | 'h3') => {
  const H: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ id, children, ...rest }) => (
    <Tag id={id} {...rest} className="group scroll-mt-28">
      {children}
      {id && (
        <a
          href={`#${id}`}
          className="heading-anchor ml-2 inline-flex align-middle opacity-0 group-hover:opacity-100 focus:opacity-100 text-gray-400 hover:text-primary-600 transition-opacity"
          aria-label="Link to this section"
        >
          <LinkIcon />
        </a>
      )}
    </Tag>
  );
  H.displayName = Tag;
  return H;
};

const Anchor: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement>> = ({ href = '', children, ...rest }) => {
  if (href.startsWith('/') || href.startsWith('#')) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
};

const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = (props) => (
  <div className="table-wrap">
    <table {...props} />
  </div>
);

interface FigureProps {
  src: string;
  alt: string;
  caption?: string;
  width?: string;
  height?: string;
}

export const Figure: React.FC<FigureProps> = ({ src, alt, caption, width = '1408', height = '768' }) => (
  <figure className="blog-figure">
    <a href={src} target="_blank" rel="noopener" className="block" aria-label={`Open full-size image: ${alt}`}>
      <Image
        src={src}
        alt={alt}
        width={Number(width)}
        height={Number(height)}
        sizes="(min-width: 1024px) 720px, 100vw"
        className="w-full h-auto"
      />
    </a>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

const calloutStyles = {
  tip: {
    box: 'border-primary-200 bg-primary-100/60 dark:border-primary-800 dark:bg-primary-900/20',
    icon: 'bg-primary-600 text-white',
    path: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
  },
  info: {
    box: 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/60',
    icon: 'bg-gray-700 text-white dark:bg-gray-600',
    path: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  warning: {
    box: 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20',
    icon: 'bg-amber-500 text-white',
    path: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
  },
} as const;

export const Callout: React.FC<{ type?: keyof typeof calloutStyles; title?: string; children: React.ReactNode }> = ({
  type = 'info',
  title,
  children,
}) => {
  const s = calloutStyles[type] ?? calloutStyles.info;
  return (
    <aside className={`callout not-prose my-8 flex gap-4 rounded-2xl border p-5 md:p-6 ${s.box}`}>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${s.icon}`} aria-hidden="true">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={s.path} />
        </svg>
      </span>
      <div className="min-w-0 text-[1.0625rem] leading-relaxed text-gray-800 dark:text-gray-200">
        {title && <p className="mb-1 font-semibold text-gray-900 dark:text-white">{title}</p>}
        <div className="callout-body">{children}</div>
      </div>
    </aside>
  );
};

export const Faq: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="faq not-prose my-8 divide-y divide-gray-200 overflow-hidden rounded-2xl border border-gray-200 bg-white dark:divide-gray-700 dark:border-gray-700 dark:bg-gray-800/40">
    {children}
  </div>
);

export const FaqItem: React.FC<{ question: string; children: React.ReactNode }> = ({ question, children }) => (
  <details className="group">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 md:px-6 md:py-5 text-left font-semibold text-gray-900 hover:bg-gray-50 dark:text-white dark:hover:bg-gray-800 [&::-webkit-details-marker]:hidden">
      <span>{question}</span>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-transform duration-200 group-open:rotate-45 dark:bg-gray-700 dark:text-gray-300" aria-hidden="true">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14M5 12h14" />
        </svg>
      </span>
    </summary>
    <div className="faq-answer px-5 pb-5 md:px-6 md:pb-6 text-[1.0625rem] leading-relaxed text-gray-700 dark:text-gray-300">
      {children}
    </div>
  </details>
);

export const CreateCta: React.FC = () => (
  <aside className="blog-cta not-prose relative my-12 overflow-hidden rounded-3xl bg-gray-900 px-6 py-10 text-center md:px-12 md:py-12 dark:bg-gray-800 dark:ring-1 dark:ring-gray-700">
    <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-primary-600/30 blur-3xl" aria-hidden="true" />
    <div className="relative">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary-400">Your turn</p>
      <p className="mb-3 text-2xl font-bold text-white md:text-3xl">Ready to launch your own DAO?</p>
      <p className="mx-auto mb-8 max-w-xl text-gray-300">
        Token, governor and treasury in one transaction. Sign in with Google through{' '}
        <a href="https://nyknyc.app?utm_source=createdao-blog&utm_medium=cta&utm_campaign=blog" target="_blank" rel="noopener noreferrer" className="font-medium text-white underline decoration-primary-500 underline-offset-4 hover:decoration-2">
          NYKNYC.app
        </a>{' '}
        and you won&apos;t need a wallet or gas.
      </p>
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/create" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-primary-900/30 transition hover:bg-primary-700">
          Create your DAO
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </Link>
        <Link href="/create?network=sepolia" className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-800 px-7 py-3.5 font-semibold text-white transition hover:bg-gray-700 dark:bg-gray-900">
          <span className="h-2 w-2 rounded-full bg-yellow-400" aria-hidden="true" />
          Try it free on Sepolia
        </Link>
      </div>
    </div>
  </aside>
);

export const mdxComponents: MDXRemoteProps['components'] = {
  h2: Heading('h2'),
  h3: Heading('h3'),
  a: Anchor,
  table: Table,
  Figure,
  Callout,
  Faq,
  FaqItem,
  CreateCta,
};
