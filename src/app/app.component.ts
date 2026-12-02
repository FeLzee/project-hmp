import { Component } from '@angular/core';
import { Theme } from './services/theme';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(public theme: Theme) {
    this.theme.init();
    defineCustomElements(window);
  }
}
