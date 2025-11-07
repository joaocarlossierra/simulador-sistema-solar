import type { AppProps } from 'next/app';
import '@/styles/globals.css';
import { LanguageProvider } from '@/lib/i18n/LanguageProvider';

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <LanguageProvider>
      <Component {...pageProps} />
    </LanguageProvider>
  );
}


