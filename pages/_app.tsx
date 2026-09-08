import type { AppProps } from 'next/app';
import Head from 'next/head';
import '@/styles/globals.css';
import { LanguageProvider } from '@/lib/i18n/LanguageProvider';

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <LanguageProvider>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Component {...pageProps} />
    </LanguageProvider>
  );
}
