import Head from 'next/head';

const BASE = 'https://solar.minedojoao.com.br';
const AUTOR = 'João Carlos Sierra';

type SeoProps = {
  titulo: string;
  descricao: string;
  caminho: string;
  /** Marca a página como jogo/aplicativo no schema.org em vez de página comum. */
  jogo?: boolean;
};

export function Seo({ titulo, descricao, caminho, jogo = false }: SeoProps) {
  const url = caminho === '/' ? `${BASE}/` : `${BASE}/${caminho}`;
  const imagem = `${BASE}/og-image.png`;

  // Grafo de entidades: liga a página ao autor e aos outros sites dele, para
  // buscadores e modelos entenderem que os oito domínios são a mesma pessoa.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': 'https://minedojoao.com.br/#joao',
        name: AUTOR,
        alternateName: 'Carlinhos',
        url: 'https://minedojoao.com.br/',
        sameAs: [
          'https://github.com/joaocarlossierra',
          'https://minedojoao.com.br/',
          'https://quiz.minedojoao.com.br/',
          'https://skybox.minedojoao.com.br/',
          'https://arg.minedojoao.com.br/',
          'https://roblox.minedojoao.com.br/',
          'https://criacoes.minedojoao.com.br/',
          'https://solar.minedojoao.com.br/',
          'https://carlinhos.minedojoao.com.br/',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${BASE}/#website`,
        url: `${BASE}/`,
        name: 'Simulador do Sistema Solar',
        description:
          'Simulador interativo do Sistema Solar: percorra os planetas, veja dados de cada um e converse sobre astronomia.',
        inLanguage: 'pt-BR',
        author: { '@id': 'https://minedojoao.com.br/#joao' },
        publisher: { '@id': 'https://minedojoao.com.br/#joao' },
      },
      {
        '@type': jogo ? 'WebApplication' : 'WebPage',
        '@id': `${url}#page`,
        url,
        name: titulo,
        description: descricao,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${BASE}/#website` },
        author: { '@id': 'https://minedojoao.com.br/#joao' },
        ...(jogo
          ? {
              applicationCategory: 'EducationalApplication',
              operatingSystem: 'Navegador web',
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
            }
          : {}),
      },
    ],
  };

  return (
    <Head>
      <title>{titulo}</title>
      <meta name="description" content={descricao} />
      <meta name="keywords" content="sistema solar, planetas, astronomia, simulador, educativo" />
      <meta name="author" content={AUTOR} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      <link rel="canonical" href={url} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Simulador do Sistema Solar" />
      <meta property="og:locale" content="pt_BR" />
      <meta property="og:title" content={titulo} />
      <meta property="og:description" content={descricao} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imagem} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={titulo} />
      <meta name="twitter:description" content={descricao} />
      <meta name="twitter:image" content={imagem} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Head>
  );
}
