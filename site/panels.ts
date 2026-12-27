/** What is inside each theme panel. All names and numbers are samples. */
export interface Panel {
  theme: string;
  note: string;
  html: string;
}

const rows = (items: string[][], tag = 'li') =>
  items.map((cells) => `<${tag}>${cells.map((cell) => `<span>${cell}</span>`).join('')}</${tag}>`).join('');

export const panels: Panel[] = [
  {
    theme: 'railway',
    note: 'The one it is named after',
    html: `<strong>Night train to the coast</strong><ul class="stops">${rows([
      ['18:04', 'Harbour Road', 'Platform 2'],
      ['18:31', 'Old Mill', 'Platform 1'],
      ['18:52', 'Three Bridges', 'Platform 4'],
      ['19:20', 'Fernhill', 'Platform 1'],
      ['19:47', 'Quarry Junction', 'Platform 3'],
      ['20:15', 'Lake View', 'Platform 1'],
      ['20:58', 'Stonegate', 'Platform 6'],
      ['21:26', 'Pine Halt', 'On request'],
      ['22:03', 'Saltmarsh', 'Platform 2'],
      ['22:40', 'Cape End', 'Last stop'],
    ])}</ul>`,
  },
  {
    theme: 'line',
    note: 'The default. Grows when you reach for it',
    html: `<strong>Release notes</strong><p>Search now looks inside attachments, so an invoice number finds the invoice.</p><p>Shared folders keep their order for everyone. Before, each person saw their own.</p><p>Exports finish in the background. You can close the tab and pick the file up later.</p><p>Keyboard users can move between panels with F6.</p><p>Fixed a date that showed one day early near midnight.</p><p>Fixed a table header that slid under the toolbar.</p>`,
  },
  {
    theme: 'glass',
    note: 'Blurs whatever passes behind it',
    html: `<div class="tiles">${'<i></i>'.repeat(18)}</div>`,
  },
  {
    theme: 'zipper',
    note: 'Closed above, open below',
    html: `<strong>Packing list</strong><ul class="checks">${rows([
      ['Rain jacket'],
      ['Two jumpers'],
      ['Walking boots'],
      ['Wool socks, four pairs'],
      ['Head torch'],
      ['Spare batteries'],
      ['Water bottle'],
      ['Map and compass'],
      ['First aid kit'],
      ['Oat bars'],
      ['Notebook'],
      ['Toothbrush'],
    ])}</ul>`,
  },
  {
    theme: 'aurora',
    note: 'Changes colour on the way down',
    html: `<strong>Sky log, north ridge</strong><p>21:10. Clear, no moon. First pale arc low in the north.</p><p>21:35. The arc splits in two. Slow green curtains from west to east.</p><p>22:05. Fast rays overhead, white at the tips.</p><p>22:20. Violet on the lower edge for about a minute.</p><p>22:50. Pulsing patches, the whole sky breathing.</p><p>23:30. Fades to a grey band. Two satellites cross it.</p><p>23:55. Packed up. Minus eleven, no wind.</p>`,
  },
  {
    theme: 'ruler',
    note: 'Hover to read the percentage',
    html: `<strong>Bookshelf, cut list</strong><ul class="pairs">${rows([
      ['Sides, 2', '1800 × 280'],
      ['Top', '864 × 280'],
      ['Bottom', '864 × 280'],
      ['Shelves, 5', '864 × 270'],
      ['Back panel', '1800 × 900'],
      ['Plinth', '864 × 60'],
      ['Battens, 10', '270 × 20'],
      ['Shelf pins, 20', '5 mm'],
      ['Screws, 24', '4 × 50'],
      ['Edge band', '12 m'],
      ['Oil, two coats', '0.5 l'],
    ])}</ul>`,
  },
  {
    theme: 'trail',
    note: 'Fills up as you read',
    html: `<strong>How a lighthouse lens works</strong><p>A flame sends light in every direction. Most of it is wasted on the sky and the floor.</p><p>A curved lens can gather that light, but one big enough for a lighthouse would weigh several tonnes.</p><p>The answer was to cut the lens into rings and keep only the curved surface of each. The rings bend the light just as well, with a fraction of the glass.</p><p>Prisms above and below catch what the rings miss and turn it towards the horizon.</p><p>The result is a flat, bright beam that a ship can see from thirty kilometres away.</p>`,
  },
  {
    theme: 'steel',
    note: 'Machined, with a grip',
    html: `<strong>Lathe 4, shift log</strong><ul class="pairs">${rows([
      ['06:00', 'Started, oil checked'],
      ['06:20', 'Batch 118, 40 shafts'],
      ['07:45', 'Tool changed'],
      ['08:10', 'Batch 118 done'],
      ['08:30', 'Batch 119, 65 bushes'],
      ['10:05', 'Coolant topped up'],
      ['10:40', 'Batch 119 done'],
      ['11:00', 'Batch 120, 12 flanges'],
      ['12:15', 'Runout 0.01 mm'],
      ['13:00', 'Handed over'],
    ])}</ul>`,
  },
  {
    theme: 'neon',
    note: 'A lit tube for dark pages',
    html: `<strong>Tonight on the jukebox</strong><ul class="pairs">${rows([
      ['Midnight Diner', '3:41'],
      ['Chrome Horses', '4:02'],
      ['Last Bus Home', '2:58'],
      ['Static Kiss', '3:26'],
      ['Room 209', '5:10'],
      ['Paper Moonlight', '3:33'],
      ['Rewind Me', '3:07'],
      ['Eleven Arcades', '4:44'],
      ['Soft Alarm', '3:19'],
      ['Closing Time Waltz', '6:01'],
    ])}</ul>`,
  },
  {
    theme: 'bead',
    note: 'A bead on a wire',
    html: `<strong>Lemon drizzle loaf</strong><p>Heat the oven to 180 °C and line a loaf tin.</p><p>Beat 175 g butter with 175 g sugar until pale.</p><p>Add three eggs, one at a time.</p><p>Fold in 175 g flour and the zest of two lemons.</p><p>Bake for 45 minutes, until a skewer comes out clean.</p><p>Stir the lemon juice into 80 g sugar and pour it over while the cake is warm.</p><p>Wait until it is cold. This is the hard part.</p>`,
  },
  {
    theme: 'dots',
    note: 'A pill on a dotted line',
    html: `<div class="chat"><p>Did you book the hall?</p><p>Yes, Saturday from two.</p><p>Great. Chairs?</p><p>Sixty, stacked by the door.</p><p>And the projector?</p><p>They have one. I will bring a cable in case.</p><p>You think of everything.</p><p>I forgot the cable last year.</p><p>True. Bring two.</p></div>`,
  },
  {
    theme: 'inset',
    note: 'A pill in a carved groove',
    html: `<strong>Notifications</strong><ul class="pairs">${rows([
      ['Comments', 'On'],
      ['Mentions', 'On'],
      ['New followers', 'Off'],
      ['Weekly summary', 'Monday'],
      ['Product news', 'Off'],
      ['Sign-in alerts', 'On'],
      ['Shared files', 'On'],
      ['Reminders', '9:00'],
      ['Quiet hours', '22:00 to 7:00'],
      ['Sound', 'Soft'],
      ['Badge', 'On'],
    ])}</ul>`,
  },
  {
    theme: 'hairline',
    note: 'Two pixels, until you hover',
    html: `<pre>export function walk(tree, visit) {
  const stack = [tree];
  while (stack.length) {
    const node = stack.pop();
    if (visit(node) === false) {
      continue;
    }
    for (const child of node.children) {
      stack.push(child);
    }
  }
}

export function find(tree, name) {
  let match = null;
  walk(tree, (node) => {
    if (match) return false;
    if (node.name === name) {
      match = node;
    }
  });
  return match;
}</pre>`,
  },
  {
    theme: 'retro',
    note: 'Square, grey and proud of it',
    html: `<ul class="files">${rows([
      ['AUTOEXEC.BAT', '1 KB'],
      ['BUDGET.XLS', '24 KB'],
      ['CANYON.MID', '33 KB'],
      ['CHESS.EXE', '182 KB'],
      ['HOLIDAY.BMP', '301 KB'],
      ['LETTER.DOC', '12 KB'],
      ['MODEM.LOG', '4 KB'],
      ['PAINT.EXE', '340 KB'],
      ['README.TXT', '2 KB'],
      ['RECIPES.TXT', '9 KB'],
      ['SETUP.EXE', '96 KB'],
      ['TETRA.EXE', '71 KB'],
      ['WINTER.BMP', '301 KB'],
    ])}</ul>`,
  },
];
