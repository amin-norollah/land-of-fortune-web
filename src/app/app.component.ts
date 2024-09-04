import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FixAspectRatioDirective } from './shared/directives/fix-aspect-ratio.directive';
import { InfoDialogComponent } from './shared/dialogs/info-dialog/info-dialog.component';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'pr-root',
  standalone: true,
  imports: [RouterOutlet, FixAspectRatioDirective, InfoDialogComponent],
  providers: [],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'psychoRealm';
  myScreenOrientation = window.screen.orientation;

  constructor(private translateService: TranslateService) {
    const defLang = localStorage.getItem('def_lang') || 'en';
    translateService.setDefaultLang(defLang);
  }
}
