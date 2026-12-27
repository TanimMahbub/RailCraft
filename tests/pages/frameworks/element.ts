import 'railcraft/element';

const app = document.getElementById('app')!;
app.innerHTML = `
  <button id="theme">theme</button><button id="remove">remove</button>
  <rail-craft id="area" theme="line" hide="leave" cursor="grab" arrows style="height: 200px"><div style="height: 900px">content</div></rail-craft>`;
const area = app.querySelector('rail-craft')!;
app.querySelector<HTMLElement>('#theme')!.onclick = () => area.setAttribute('theme', 'glass');
app.querySelector<HTMLElement>('#remove')!.onclick = () => area.remove();
