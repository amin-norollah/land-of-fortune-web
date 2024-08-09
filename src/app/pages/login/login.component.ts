import { Component, inject, isDevMode } from '@angular/core';
import { Router } from '@angular/router';
import { TelegramWebappService } from '@zakarliuka/ng-telegram-webapp';
import { UserService } from '../../shared/services/user.service';
import { SignupDialogComponent } from '../../shared/dialogs/signup-dialog/signup-dialog.component';
import { IUpdateUserConfig } from '../../shared/models/user.model';
import { SpinnerComponent } from '../../components/spinner/spinner.component';
import { ConfigService } from '../../shared/services/config.service';
import { Observable, forkJoin } from 'rxjs';
import { ResourceService } from '../../shared/services/resource.service';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';

@Component({
  selector: 'pr-login',
  standalone: true,
  imports: [SignupDialogComponent, SpinnerComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  animations: [fadeAnimation],
})
export class LoginComponent {
  signup: {
    visible: boolean;
  } = {
    visible: false,
  };

  waitObservable = new Observable((observer) => {
    const timer = setTimeout(() => {
      observer.next();
      observer.complete();
    }, 3500);

    return () => clearTimeout(timer);
  });

  errorMessage = '';

  //telegram
  private readonly telegramService = inject(TelegramWebappService);
  constructor(
    private router: Router,
    private userService: UserService,
    private configService: ConfigService,
    private resourceService: ResourceService
  ) {}

  ngAfterViewInit(): void {
    // console.log('******Telegram Web App:', this.telegramService.initDataUnsafe);

    let telObj;
    if (isDevMode()) {
      telObj = {
        query_id: 'AAF48K1OAgAAAHjwrU5Agk4X',
        user: {
          id: 5614989432,
          first_name: 'Amin',
          last_name: '',
          username: 'Balrug',
          language_code: 'en',
          allows_write_to_pm: true,
        },
        auth_date: '1722237858',
        hash: '5c4d058afeef8d3b4f9d57a1a9c5fe9af2d3a780a8444c9778852607a282f283',
      };
    } else telObj = this.telegramService.initDataUnsafe;

    this.userService.login(telObj).subscribe({
      next: (type: string) => {
        switch (type) {
          case 'new':
            //show user data and get confirmD
            this.signup.visible = true;
            break;
          case 'exist':
            this.getAllRequiredData();
            break;
        }
      },
      error: (error: any) => {
        this.errorMessage = error.error?.message || 'System maintenance underway. Sorry for the inconvenience.';
      },
    });
  }

  onSetUserConfig(config: IUpdateUserConfig) {
    this.userService.createUserConfig(config).subscribe(() => this.getAllRequiredData());
  }

  private getAllRequiredData() {
    forkJoin([
      this.configService.getConfigs(),
      this.userService.getUserConfig(),
      this.resourceService.getResources(),
      this.waitObservable,
    ]).subscribe(() => {
      this.router.navigate(['main/overview']);
    });
  }
}
