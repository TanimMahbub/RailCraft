// @ts-nocheck Compiled by vite-plugin-solid, not by tsc
import { createSignal, Show } from 'solid-js';
import { render } from 'solid-js/web';
import { rail } from 'railcraft/solid';

function App() {
  const [theme, setTheme] = createSignal('line');
  const [on, setOn] = createSignal(true);
  return (
    <>
      <button id="theme" onClick={() => setTheme('glass')}>
        theme
      </button>
      <button id="remove" onClick={() => setOn(false)}>
        remove
      </button>
      <Show when={on()}>
        <div
          id="area"
          ref={rail(() => ({ theme: theme(), hide: 'leave', cursor: 'grab', arrows: true }))}
          style="height: 200px; overflow: auto"
        >
          <div style="height: 900px">content</div>
        </div>
      </Show>
    </>
  );
}

render(() => <App />, document.getElementById('app'));
