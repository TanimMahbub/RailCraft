import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RailCraft } from 'railcraft/angular';

document.getElementById('app')!.innerHTML = '<app-root></app-root>';

@Component({
  selector: 'app-root',
  imports: [RailCraft],
  template: `
    <button id="theme" (click)="theme.set('glass')">theme</button>
    <button id="remove" (click)="on.set(false)">remove</button>
    @if (on()) {
      <div
        id="area"
        [railCraft]="theme()"
        railHide="leave"
        railCursor="grab"
        [railArrows]="true"
        style="height: 200px; overflow: auto"
      >
        <div style="height: 900px">content</div>
      </div>
    }
  `,
})
class App {
  theme = signal('line');
  on = signal(true);
}

bootstrapApplication(App).catch((error) => console.error(error));
