/** Colours for the short code samples on this site. Used by the build and by the playground. */

export const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Colours comments, strings, keywords and tag names. Enough for these samples. */
export const paint = (code: string) =>
  code.replace(
    /(\/\/.*|<!--.*?-->)|('[^']*'|"[^"]*")|\b(import|from|const|export|class|await|return|function)\b|(<\/?[\w-]+|--rail-[\w-]+)|([^'"/<\-\w]+|[\s\S])/g,
    (part, comment, text, word, name) => {
      const kind = comment ? 'c' : text ? 's' : word ? 'k' : name ? 'n' : '';
      return kind ? `<span class="${kind}">${escape(part)}</span>` : escape(part);
    },
  );

export const block = (code: string, copy: string) =>
  `<div class="block"><button class="btn dark small" type="button" data-copy><i>${copy}</i>Copy</button><pre tabindex="0"><code>${paint(code)}</code></pre></div>`;
