import { Component, effect } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FixAspectRatioDirective } from './shared/directives/fix-aspect-ratio.directive';
import { InfoDialogComponent } from './shared/dialogs/info-dialog/info-dialog.component';
import { TranslateService } from '@ngx-translate/core';
import { GeneralService } from './shared/services/general.service';
@Component({
  selector: 'pr-root',
  standalone: true,
  imports: [RouterOutlet, FixAspectRatioDirective, InfoDialogComponent],
  providers: [],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  myScreenOrientation = window.screen.orientation;
  direction = 'ltr';

  constructor(
    private translateService: TranslateService,
    private generalService: GeneralService
  ) {
    effect(() => {
      const lang = this.generalService.langSignal();
      this.setLanguage(lang);
    });
  }

  /**
   *
   */
  setLanguage(language: string) {
    this.translateService.setDefaultLang(language);

    this.direction = ['fa', 'ar'].includes(language) ? 'rtl' : 'ltr';
  }
}
