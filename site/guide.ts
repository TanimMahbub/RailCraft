/** The guide pages: a live sample that also changes the theme in the code below it. */
import { $, all, copyable, rail } from './common';
import { panels } from './panels';

copyable(document);

const sample = $('try');
const panel = sample.querySelector<HTMLElement>('.panel')!;

function show(theme: string) {
  const { html } = panels.find((one) => one.theme === theme)!;
  if (!panel.classList.contains(theme)) {
    panel.className = `panel ${theme}`;
    panel.innerHTML = html;
  }
  rail(panel, { theme, arrows: true });
  panel.scrollTop = (panel.scrollHeight - panel.clientHeight) * 0.35;
  all('[data-name]').forEach((name) => (name.textContent = theme));
}

sample.addEventListener('change', ({ target }) => show((target as HTMLInputElement).value));
show(sample.querySelector<HTMLInputElement>(':checked')!.value);
