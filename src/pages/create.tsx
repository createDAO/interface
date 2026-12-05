import React from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { GetStaticProps } from 'next';
import { useTranslation } from 'next-i18next/pages';
import nextI18NextConfig from '../../next-i18next.config.js';
import Layout from '../components/layout/Layout';
import CreatePageIntro from '../components/create/CreatePageIntro';

// Shown in the server HTML and until the wallet code has loaded: the real heading and
// guide banner, then placeholders the size of the form so nothing jumps when it arrives.
function CreateDaoLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <CreatePageIntro />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" aria-busy="true">
        <div className="lg:col-span-2 space-y-6">
          {/* Heights of the real blocks: wallet, network, DAO details (fields side by side
              from md up), advanced settings, submit button */}
          {['h-[470px]', 'h-[184px]', 'h-[582px] md:h-[318px]', 'h-[50px]', 'h-[60px]'].map((height) => (
            <div
              key={height}
              className={`${height} rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 animate-pulse`}
            />
          ))}
        </div>
        <div className="lg:col-span-1">
          <div className="h-[549px] rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

// The form needs the connected wallet, so it (with wagmi and the wallet SDKs) loads in the
// browser only. Everything else on this page is in the server-rendered HTML.
const CreateDaoApp = dynamic(() => import('../components/create/CreateDaoApp'), {
  ssr: false,
  loading: CreateDaoLoading,
});

const CreateDAO: React.FC = () => {
  const { t } = useTranslation(['create']);
  return (
    <Layout>
      <Head>
        <title>{t('page.metaTitle')}</title>
        <meta name="description" content={t('page.metaDescription')} />
      </Head>
      <CreateDaoApp />
    </Layout>
  );
};

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale || 'en', [
        'common',
        'navigation',
        'create'
      ], nextI18NextConfig)),
    },
  };
};

export default CreateDAO;
