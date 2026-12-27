import { createElement as h, StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { RailCraft } from 'railcraft/react';

function App() {
  const [theme, setTheme] = useState('line');
  const [on, setOn] = useState(true);
  return h(
    'div',
    null,
    h('button', { id: 'theme', onClick: () => setTheme('glass') }, 'theme'),
    h('button', { id: 'remove', onClick: () => setOn(false) }, 'remove'),
    on &&
      h(
        RailCraft,
        { id: 'area', theme, hide: 'leave', cursor: 'grab', arrows: true, style: { height: 200, overflow: 'auto' } },
        h('div', { style: { height: 900 } }, 'content'),
      ),
  );
}

// StrictMode mounts everything twice, which catches missing cleanup.
createRoot(document.getElementById('app')!).render(h(StrictMode, null, h(App)));
