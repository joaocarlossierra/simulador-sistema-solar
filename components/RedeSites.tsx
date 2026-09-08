// Links para os outros sites do João (minedojoao.com.br).
// Para incluir um site novo, some uma entrada em SITES aqui embaixo.
const SITES = [
  {
    id: 'mine',
    url: 'https://minedojoao.com.br/',
    nome: 'Mine do João',
    emoji: '⛏️',
    curta: 'Guia de Minecraft: blocos, biomas, criaturas e estratégias.',
  },
  {
    id: 'quiz',
    url: 'https://quiz.minedojoao.com.br/',
    nome: 'Quiz Minecraft',
    emoji: '🎮',
    curta: 'Quiz interativo sobre blocos, mobs, itens e mecânicas.',
  },
  {
    id: 'skybox',
    url: 'https://skybox.minedojoao.com.br/',
    nome: 'Skybox Escape',
    emoji: '🚀',
    curta: 'Acelere e atravesse 12 camadas até o limite real.',
  },
  {
    id: 'arg',
    url: 'https://arg.minedojoao.com.br/',
    nome: 'Skybox ARG',
    emoji: '👁️',
    curta: '16 camadas, efeitos visuais e distâncias crescentes.',
  },
  {
    id: 'roblox',
    url: 'https://roblox.minedojoao.com.br/',
    nome: 'Universo Roblox',
    emoji: '🟥',
    curta: 'História, jogos populares, comunidade e recursos.',
  },
  {
    id: 'criacoes',
    url: 'https://criacoes.minedojoao.com.br/',
    nome: 'Criações',
    emoji: '🎨',
    curta: 'Experimentos, protótipos e páginas interativas.',
  },
  {
    id: 'solar',
    url: 'https://solar.minedojoao.com.br/',
    nome: 'Simulador do Sistema Solar',
    emoji: '🪐',
    curta: 'Percorra os planetas e veja dados de cada um.',
  },
  {
    id: 'carlinhos',
    url: 'https://carlinhos.minedojoao.com.br/',
    nome: 'Projetos do Carlinhos',
    emoji: '🧑‍💻',
    curta: 'Primeiro Next.js: planetas, países, vento e mais.',
  },
];

const ATUAL = 'solar';

const css = `
.mdj-rede{--mdj-bg:#12151b;--mdj-card:#1c212b;--mdj-card-h:#252c39;--mdj-txt:#e8ecf3;--mdj-dim:#a3adbf;--mdj-line:#2e3644;
  background:var(--mdj-bg);color:var(--mdj-txt);margin:3rem 0 0;padding:2.5rem 1.25rem 2rem;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5;box-sizing:border-box;width:100%}
.mdj-rede *,.mdj-rede *::before,.mdj-rede *::after{box-sizing:inherit}
.mdj-wrap{max-width:72rem;margin:0 auto}
.mdj-titulo{margin:0 0 .35rem;font-size:1.2rem;font-weight:700;letter-spacing:-.01em;border:0;padding:0;text-transform:none}
.mdj-sub{margin:0 0 1.5rem;font-size:.9rem;color:var(--mdj-dim);max-width:46rem}
.mdj-grid{list-style:none;margin:0;padding:0;display:grid;gap:.75rem;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr))}
.mdj-grid > .mdj-item{display:block;margin:0;padding:0;list-style:none}
.mdj-card{display:flex;gap:.75rem;align-items:flex-start;height:100%;padding:.85rem .95rem;
  background:var(--mdj-card);border:1px solid var(--mdj-line);border-radius:.7rem;
  text-decoration:none;color:inherit;transition:background .15s ease,border-color .15s ease,transform .15s ease}
a.mdj-card:hover,a.mdj-card:focus-visible{background:var(--mdj-card-h);border-color:#3d4757;transform:translateY(-2px)}
a.mdj-card:focus-visible{outline:2px solid #6ea8ff;outline-offset:2px}
.mdj-item--atual .mdj-card{opacity:.72;border-style:dashed}
.mdj-emoji{font-size:1.5rem;line-height:1.2;flex:0 0 auto}
.mdj-txt{display:flex;flex-direction:column;gap:.15rem;min-width:0}
.mdj-nome{font-size:.95rem;font-weight:650}
.mdj-aqui{display:inline-block;margin-left:.35rem;padding:.1rem .4rem;border-radius:1rem;
  background:#2f3a4d;color:#9fb6d6;font-size:.65rem;font-weight:600;text-transform:uppercase;letter-spacing:.04em;vertical-align:middle}
.mdj-desc{font-size:.82rem;color:var(--mdj-dim)}
.mdj-pe{margin:1.75rem 0 0;padding-top:1rem;border-top:1px solid var(--mdj-line);
  font-size:.82rem;color:var(--mdj-dim);display:flex;flex-wrap:wrap;gap:.4rem 1rem;align-items:center}
.mdj-pe a{color:#8fb8f0}
@media (max-width:30rem){.mdj-rede{padding:2rem 1rem 1.5rem}.mdj-grid{grid-template-columns:1fr}.mdj-titulo{font-size:1.05rem}}
@media (prefers-reduced-motion:reduce){.mdj-card{transition:none}a.mdj-card:hover{transform:none}}
`;

export default function RedeSites() {
  return (
    <nav className="mdj-rede" aria-labelledby="mdj-titulo">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="mdj-wrap">
        <h2 className="mdj-titulo" id="mdj-titulo">
          Todos os sites do João
        </h2>
        <p className="mdj-sub">
          Oito projetos feitos por João Carlos Sierra — jogos, guias e experimentos. Clique para
          visitar qualquer um.
        </p>
        <ul className="mdj-grid">
          {SITES.map((s) => {
            const atual = s.id === ATUAL;
            const miolo = (
              <>
                <span className="mdj-emoji" aria-hidden="true">
                  {s.emoji}
                </span>
                <span className="mdj-txt">
                  <strong className="mdj-nome">
                    {s.nome}
                    {atual && <span className="mdj-aqui">você está aqui</span>}
                  </strong>
                  <span className="mdj-desc">{s.curta}</span>
                </span>
              </>
            );
            return (
              <li key={s.id} className={atual ? 'mdj-item mdj-item--atual' : 'mdj-item'}>
                {atual ? (
                  <span className="mdj-card" aria-current="page">
                    {miolo}
                  </span>
                ) : (
                  <a className="mdj-card" href={s.url}>
                    {miolo}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mdj-pe">
          <span>
            Feito por <a href="https://minedojoao.com.br/">João Carlos Sierra</a>
          </span>
          <span>
            <a href="https://github.com/joaocarlossierra" rel="noopener">
              Código no GitHub
            </a>
          </span>
        </p>
      </div>
    </nav>
  );
}
