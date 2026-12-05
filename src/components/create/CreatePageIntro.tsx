import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next/pages';

// Heading and guide banner of /create. No wallet code: it is rendered on the server,
// and again above the form once the wallet part has loaded.
const CreatePageIntro: React.FC = () => {
  const { t } = useTranslation(['create']);
  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('page.heading')}</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">{t('page.subheading')}</p>
      </div>

      {/* First-time visitor banner — links to the step-by-step guide */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-xl px-5 py-4">
        <div className="flex items-start sm:items-center gap-3">
          <span className="text-2xl" aria-hidden="true">📖</span>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">
              {t('page.guideBanner.title', 'First time creating a DAO?')}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t('page.guideBanner.subtitle', 'Read the step-by-step guide before you deploy.')}
            </p>
          </div>
        </div>
        <Link
          href="/how-to-create-a-dao"
          className="inline-flex items-center justify-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 whitespace-nowrap"
        >
          {t('page.guideBanner.cta', 'Read the guide')}
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </Link>
      </div>
    </>
  );
};

export default CreatePageIntro;
