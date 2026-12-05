import React from 'react';
import type { AppProps } from 'next/app';
import { GoogleAnalytics } from '@next/third-parties/google';
import { appWithTranslation } from 'next-i18next/pages';
import { useRouter } from 'next/router';
import ErrorBoundaryWrapper from '../components/ui/ErrorBoundaryWrapper';
import nextI18NextConfig from '../../next-i18next.config.js';
import { GA_MEASUREMENT_ID } from '../utils/analytics';
import '../styles/globals.css';

// Every page renders on the server, so its HTML, <title> and meta tags are in the response.
// Wallet code is not loaded here: pages that need a wallet wrap their wallet part in
// components/wallet/WalletProvider, loaded in the browser only (see pages/create.tsx).
function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();

  return (
    <>
      <ErrorBoundaryWrapper>
        <Component {...pageProps} key={router.locale} />
      </ErrorBoundaryWrapper>
      <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
    </>
  );
}

export default appWithTranslation(MyApp, nextI18NextConfig);
