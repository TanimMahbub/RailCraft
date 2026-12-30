/**
 * Finishes the HTML of every page when the site is built, so that search engines, link previews and readers without
 * JavaScript get the real text: numbers, icons, theme cards, code samples and the parts that all pages share.
 */
import type { Plugin } from 'vite';
import { block, escape } from './code.ts';
import { icons } from './icons.ts';
import { panels } from './panels.ts';

export const SITE = 'https://railcraft.tanimmahbub.com';

/** Who made it, and since when. The year is the one in LICENSE. */
const author = { name: 'Tanim Mahbub', url: 'https://tanimmahbub.com/' };
const year = 2026;
const byline = `<a href="${author.url}" rel="author">${author.name}</a>`;

/** The guides. Each has its own folder, and its own picture in public/og. */
export const guides = {
  react: 'React',
  vue: 'Vue',
  angular: 'Angular',
  svelte: 'Svelte',
  solid: 'Solid',
  wordpress: 'WordPress',
} as const;
export const pages = ['', ...Object.keys(guides)];

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;
const icon = (name: string) => `<i data-icon="${name}"></i>`;

const top = (home: string) => `<header class="top">
      <a class="brand" href="${home || '#start'}"><img src="/icon.svg" width="34" height="34" alt="" />RailCraft</a>
      <nav aria-label="Sections">
        <a href="${home}#themes">Themes</a>
        <a href="${home}#playground">Playground</a>
        <a href="${home}#behaviour">Behaviour</a>
        <a href="${home}#setup">Setup</a>
        <a href="${home}#reference">Reference</a>
      </nav>
      <a class="btn dark small" href="https://github.com/TanimMahbub/RailCraft">${icon('github')}GitHub</a>
    </header>`;

const guideLinks = (here = '') =>
  `<ul class="guides">${Object.entries(guides)
    .map(
      ([slug, name]) =>
        `<li><a href="/${slug}/" ${slug === here ? 'aria-current="page"' : ''}>${icon(name)}${name}</a></li>`,
    )
    .join('')}</ul>`;

const end = (slug: string) => `<footer class="night">
      <div class="end">
        <h2>End of the line</h2>
        <p>Created by ${byline}. Free under the MIT licence.</p>
        <div class="actions">
          <a class="btn red" href="https://github.com/TanimMahbub/RailCraft">${icon('github')}Get the code</a>
        </div>
        <nav aria-label="Guides">${guideLinks(slug)}</nav>
      </div>
      <div class="town" id="town"></div>
      <p class="copyright">© ${year} ${byline}</p>
      <a class="btn red to-top" id="to-top" href="#top" aria-label="Back to the top" title="Back to the top">${icon('up')}</a>
    </footer>`;

const cards = (sizes: Record<string, number>) =>
  panels
    .map(
      ({ theme, note, html }) => `<article class="card is-${theme}">
        <div class="panel ${theme}" data-railcraft="${theme}" role="group" tabindex="0" aria-label="${theme} theme sample">${html}</div>
        <div class="plate"><h3>${theme}</h3><p>${note}. <small>${theme === 'line' ? 'Built in' : `${sizes[theme]} bytes`}</small></p>
        <button class="btn small lamp" type="button" data-theme="${theme}">Try it</button></div>
      </article>`,
    )
    .join('');

/** The live sample on a guide. `line` is left out, because it has no theme file to import. */
const tryIt = () => {
  const names = ['glass', 'railway', 'zipper', 'neon', 'aurora', 'ruler', 'trail', 'bead'];
  const { html } = panels.find(({ theme }) => theme === names[0])!;
  return `<div class="card try" id="try">
          <div class="panel ${names[0]}" data-railcraft="${names[0]}" role="group" tabindex="0" aria-label="Live sample">${html}</div>
          <fieldset>
            <legend>Pick a theme, the code below follows</legend>
            <div class="segments">${names
              .map(
                (name, i) =>
                  `<label><input type="radio" name="theme" value="${name}" ${i ? '' : 'checked'} /><span>${name}</span></label>`,
              )
              .join('')}</div>
          </fieldset>
        </div>`;
};

/** Link previews, icons and the facts that search engines read. */
function head(html: string, slug: string) {
  const title = /<title>([^<]*)/.exec(html)![1];
  const description = /name="description"\s+content="([^"]*)/.exec(html)![1];
  const url = `${SITE}/${slug && `${slug}/`}`;
  const picture = slug
    ? `Custom scrollbars for ${guides[slug as keyof typeof guides]}`
    : 'Beautiful scrollbars for any website';
  const code = {
    '@type': 'SoftwareSourceCode',
    name: 'RailCraft',
    description: 'Beautiful custom scrollbars for any website.',
    url: `${SITE}/`,
    image: `${SITE}/og/home.jpg`,
    codeRepository: 'https://github.com/TanimMahbub/RailCraft',
    programmingLanguage: 'TypeScript',
    license: 'https://opensource.org/license/mit',
    author: { '@type': 'Person', ...author, sameAs: 'https://github.com/TanimMahbub' },
    copyrightHolder: { '@type': 'Person', ...author },
    copyrightYear: year,
  };
  const facts = slug
    ? {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'RailCraft', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: guides[slug as keyof typeof guides], item: url },
        ],
      }
    : { '@graph': [{ '@type': 'WebSite', name: 'RailCraft', url }, code] };
  return `<link rel="canonical" href="${url}" />
    <meta name="author" content="${author.name}" />
    <link rel="author" href="${author.url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="RailCraft" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${SITE}/og/${slug || 'home'}.jpg" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${picture}. A white station sign in a green landscape, with a red train and a large railway scrollbar." />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="alternate" type="application/json+oembed" href="${SITE}/oembed/${slug || 'home'}.json" title="${title}" />
    <link rel="icon" href="/icon-96.png" type="image/png" sizes="96x96" />
    <link rel="icon" href="/icon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...facts })}</script>`;
}

/** WordPress shows a link as a card only when the page answers with oEmbed. The picture and its link are in public/embed. */
const oembed = (slug: string) => {
  const title = slug
    ? `Custom scrollbars for ${guides[slug as keyof typeof guides]} | RailCraft`
    : 'RailCraft: beautiful custom scrollbars for any website';
  return JSON.stringify({
    version: '1.0',
    type: 'rich',
    provider_name: 'RailCraft',
    provider_url: `${SITE}/`,
    title,
    author_name: author.name,
    author_url: author.url,
    width: 600,
    height: 315,
    thumbnail_url: `${SITE}/og/${slug || 'home'}.jpg`,
    thumbnail_width: 1200,
    thumbnail_height: 630,
    html: `<blockquote><a href="${SITE}/${slug && `${slug}/`}">${title}</a></blockquote><iframe src="${SITE}/embed/${slug && `?${slug}`}" width="600" height="315" title="${title}" frameborder="0" marginwidth="0" marginheight="0" scrolling="no"></iframe>`,
  });
};

export function finishPages(sizes: Record<string, number>): Plugin {
  return {
    name: 'railcraft-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path }) {
        const slug = path.split('/').at(-2)!;
        if (slug === 'share') return html;
        const missing = path.endsWith('404.html');
        return html
          .replace('<!-- head -->', () => (missing ? '' : head(html, slug)))
          .replace('<!-- top -->', () => top(slug || missing ? '/' : ''))
          .replace('<!-- cards -->', () => cards(sizes))
          .replace('<!-- guides -->', () => guideLinks())
          .replace('<!-- try -->', tryIt)
          .replace('<!-- end -->', () => end(slug))
          .replace(/<!-- code -->\s*([\s\S]*?)\s*<!-- \/code -->/g, (_, code) =>
            block(code, icons.copy).replaceAll('glass', '<span data-name>glass</span>'),
          )
          .replace(/<b data-count="themes"><\/b>/g, () => `<b>${panels.length}</b>`)
          .replace(/<b data-size="(\w+)"><\/b>/g, (_, file) => `<b>${kb(sizes[file])}</b>`)
          .replace(/<i data-icon="([^"]+)"><\/i>/g, (tag, name: keyof typeof icons) =>
            tag.replace('></i>', `>${icons[name]}</i>`),
          );
      },
    },
    generateBundle() {
      for (const slug of pages) {
        this.emitFile({ type: 'asset', fileName: `oembed/${slug || 'home'}.json`, source: oembed(slug) });
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((slug) => `  <url><loc>${escape(`${SITE}/${slug && `${slug}/`}`)}</loc></url>`).join('\n')}
</urlset>
`,
      });
    },
  };
}
