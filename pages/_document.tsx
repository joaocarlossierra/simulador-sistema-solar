import { Html, Head, Main, NextScript } from 'next/document';

// O idioma padrão do app é pt-BR (veja lib/i18n/LanguageProvider). A troca de
// idioma acontece no cliente e não muda a URL, então o documento servido —
// que é o que buscadores e modelos de linguagem leem — é sempre pt-BR.
export default function Document() {
  return (
    <Html lang="pt-BR">
      <Head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link
          rel="alternate"
          type="text/plain"
          href="https://solar.minedojoao.com.br/llms.txt"
          title="Conteúdo em Markdown para LLMs"
        />
        <meta name="theme-color" content="#d8a44b" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
