import React, { useEffect, useState } from 'react';
import type { TocHeading } from '../../lib/blog-types';

/** Highlights the section currently in view. */
const useActiveHeading = (ids: string[]) => {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!ids.length) return;
    const onScroll = () => {
      // The last heading whose top has passed ~30% of the viewport is the current section.
      const line = window.innerHeight * 0.3;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);

  return active;
};

const TocList: React.FC<{ headings: TocHeading[]; active: string | null; onPick?: () => void }> = ({
  headings,
  active,
  onPick,
}) => (
  <ol className="space-y-0.5 border-l border-gray-200 dark:border-gray-700">
    {headings.map((h) => {
      const isActive = h.id === active;
      return (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            onClick={onPick}
            aria-current={isActive ? 'location' : undefined}
            className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors ${
              isActive
                ? 'border-primary-600 font-medium text-gray-900 dark:border-primary-400 dark:text-white'
                : 'border-transparent text-gray-500 hover:border-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            {h.text}
          </a>
        </li>
      );
    })}
  </ol>
);

/** Sticky sidebar version (desktop). */
export const TableOfContents: React.FC<{ headings: TocHeading[] }> = ({ headings }) => {
  const active = useActiveHeading(headings.map((h) => h.id));
  if (!headings.length) return null;
  return (
    <nav aria-label="On this page">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-900 dark:text-white">On this page</p>
      <TocList headings={headings} active={active} />
    </nav>
  );
};

/** Collapsible version shown above the article on small screens. */
export const MobileTableOfContents: React.FC<{ headings: TocHeading[] }> = ({ headings }) => {
  const [open, setOpen] = useState(false);
  if (!headings.length) return null;
  return (
    <details
      className="group mb-10 rounded-2xl border border-gray-200 bg-gray-50 lg:hidden dark:border-gray-700 dark:bg-gray-800/50"
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold text-gray-900 dark:text-white [&::-webkit-details-marker]:hidden">
        On this page
        <svg className="h-5 w-5 text-gray-500 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </summary>
      <div className="px-5 pb-4">
        <TocList headings={headings} active={null} onPick={() => setOpen(false)} />
      </div>
    </details>
  );
};
