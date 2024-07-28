import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FixAspectRatioDirective } from './shared/directives/fix-aspect-ratio.directive';
import { InfoDialogComponent } from './shared/dialogs/info-dialog/info-dialog.component';
import { TelegramWebappService } from '@zakarliuka/ng-telegram-webapp';

// import { WebAppData } from 'telegram-web-app';

// declare var telegramJSObjName:any;

// declare var telegramJSObjName:any;
@Component({
  selector: 'pr-root',
  standalone: true,
  imports: [RouterOutlet, FixAspectRatioDirective, InfoDialogComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'psychoRealm';
  myScreenOrientation = window.screen.orientation;

  private readonly telegramService = inject(TelegramWebappService);

  constructor() {}

  ngOnInit(): void {
    // telegramJSObjName.func1();
    setTimeout(() => {
      // console.log('telegramService', this.telegramService.initData);
      // if (window.telegram && window.telegram.webapp) {

      ;

        console.log('******Telegram Web App:', this.telegramService.initDataUnsafe);

      // } else {
      //   console.log('Telegram Web App not available');
      // }
      // // console.log("telegramJSObjName",telegramJSObjName.func1());
    }, 5000);
  }
}
