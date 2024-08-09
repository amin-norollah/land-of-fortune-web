import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FixAspectRatioDirective } from './shared/directives/fix-aspect-ratio.directive';
import { InfoDialogComponent } from './shared/dialogs/info-dialog/info-dialog.component';
import { TranslateService } from '@ngx-translate/core';
// import { WebAppData } from 'telegram-web-app';

// declare var telegramJSObjName:any;

// declare var telegramJSObjName:any;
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

  // ngOnInit(): void {
  //   // telegramJSObjName.func1();
  //   setTimeout(() => {
  //     // console.log('telegramService', this.telegramService.initData);
  //     // if (window.telegram && window.telegram.webapp) {

  //     ;

  //       console.log('******Telegram Web App:', this.telegramService.initDataUnsafe);

  //     // } else {
  //     //   console.log('Telegram Web App not available');
  //     // }
  //     // // console.log("telegramJSObjName",telegramJSObjName.func1());
  //   }, 5000);
  // }
}
