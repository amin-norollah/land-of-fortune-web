import { Component, inject, isDevMode } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TelegramWebappService } from '@zakarliuka/ng-telegram-webapp';
import { UserService } from '../../shared/services/user.service';
import { SignupDialogComponent } from '../../shared/dialogs/signup-dialog/signup-dialog.component';
import { IUpdateUserConfig } from '../../shared/models/user.model';
import { SpinnerComponent } from '../../components/spinner/spinner.component';
import { ConfigService } from '../../shared/services/config.service';
import { catchError, delay, forkJoin, of, switchMap, tap, timer } from 'rxjs';
import { ResourceService } from '../../shared/services/resource.service';
import { fadeAnimation, fadeWithDelayAnimation } from '../../shared/animations/fadeAnimation';
import { JwtService } from '../../shared/services/jwt.service';
import { ImageLoaderService } from '../../shared/services/imageLoader.service';
import { HttpClient } from '@angular/common/http';
import { VersionService } from '../../shared/services/version.service';
import { LoginDialogComponent } from '../../shared/dialogs/login-manual-dialog/login-manual-dialog.component';

@Component({
  selector: 'pr-login',
  standalone: true,
  imports: [SignupDialogComponent, SpinnerComponent, LoginDialogComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  animations: [fadeAnimation, fadeWithDelayAnimation],
})
export class LoginComponent {
  signup: {
    visible: boolean;
    initialName: string;
  } = {
    visible: false,
    initialName: '',
  };

  loading = true;
  errorMessage = '';

  //reference code
  refCode?: string;

  //manual authentication
  isManual = false;

  //app version
  version: string = '';

  //telegram
  private readonly telegramService = inject(TelegramWebappService);
  constructor(
    private versionService: VersionService,
    private router: Router,
    private userService: UserService,
    private configService: ConfigService,
    private imageLoaderService: ImageLoaderService,
    private resourceService: ResourceService,
    private jwtService: JwtService,
    private route: ActivatedRoute
  ) {
    this.versionService.getVersion().subscribe((data) => {
      this.version = `v${data.major}.${data.minor}.${data.patch}`;
    });
  }

  ngAfterViewInit(): void {
    let telObj: any;
    // if (isDevMode()) {
    //   const id = this.route.snapshot.queryParams['user'];
    //   console.log('---> Dev Selected User:', id);

    //   switch (id) {
    //     case '1':
    //       telObj = {
    //         query_id: 'AAF48K1OAgAAAHjwrU7hJQW3',
    //         user: {
    //           id: 5614989432,
    //           first_name: 'Amin',
    //           last_name: '',
    //           username: 'Balrug',
    //           language_code: 'en',
    //           allows_write_to_pm: true,
    //         },
    //         auth_date: '1728232451',
    //         hash: '0fc123d0c164fb5099fd64f31ed14612cf04651eaa7971ddce0ba8110559b730',
    //       };
    //       break;
    //     case '2':
    //       telObj = {
    //         user: {
    //           id: 1561499432,
    //           first_name: 'New',
    //           last_name: '',
    //           username: 'New',
    //           language_code: 'en',
    //           allows_write_to_pm: true,
    //         },
    //         chat_instance: '9323571364877512836',
    //         chat_type: 'private',
    //         start_param: '18581',
    //         auth_date: '1728415013',
    //         hash: '18353a579d4a155708dc8224a212589d82cfa391a2d3480fbad1e2a0a1fd4b23',
    //       };
    //       break;
    //     case '3':
    //     default:
    //       telObj = {
    //         user: {
    //           id: 1661499000,
    //           first_name: 'New 2',
    //           last_name: '',
    //           username: 'New 2',
    //           language_code: 'en',
    //           allows_write_to_pm: true,
    //         },
    //         chat_instance: '3323572344877512836',
    //         chat_type: 'private',
    //         start_param: '18581',
    //         auth_date: '1728445013',
    //         hash: 'c5e62e37a0124f626aef8d6604afdc4dd2d11f4b490d9b214053882589096266',
    //       };
    //       break;
    //   }
    // } else {
    telObj = this.telegramService.initDataUnsafe;
    if (!telObj || !telObj.user) {
      this.isManual = true;
      this.loading = false;
      return;
    }
    // }

    //reference if exist
    this.refCode = telObj.start_param;

    this.userService.loginUsingTelegram(telObj).subscribe({
      next: (type: string) => {
        switch (type) {
          case 'new':
            //show user data and get confirmed
            this.signup.visible = true;
            this.signup.initialName = telObj.user ? `${telObj.user.first_name} ${telObj.user.last_name}` : '';
            if (this.signup.initialName === '') {
              this.signup.initialName = telObj.user?.username || '';
            }
            break;
          case 'exist':
            this.getAllRequiredData();
            break;
        }
      },
      error: (error: any) => {
        //user has no config
        if (error.status === 400) {
          this.signup.visible = true;
          return;
        }
        this.loading = false;
        this.errorMessage = error.error?.message || 'System maintenance underway. Sorry for the inconvenience.';
      },
    });
  }

  /**
   * if new user create account, then renew its token
   */
  onSetUserConfig(config: IUpdateUserConfig) {
    this.userService
      .createUserConfig({ ...config, refCode: this.refCode })
      .pipe(
        switchMap(() => of(null).pipe(delay(2000))), //2s delay
        switchMap(() => this.jwtService.getRefreshToken()),
        switchMap((refreshToken: string | null) =>
          this.userService.refreshToken(refreshToken).pipe(
            switchMap((accessToken: string) => this.jwtService.setToken(accessToken, refreshToken!)),
            tap(() => this.getAllRequiredData()),
            catchError((error) => {
              this.loading = false;
              this.errorMessage = 'UnAuthorize access. Please try to open the application again.';
              throw error;
            })
          )
        )
      )
      .subscribe();
  }

  /**
   * Manages the manual login or signup process based on the user type
   */
  manualLoginOrSignup(user: { type: 'new' | 'exist'; name?: string }) {
    switch (user.type) {
      case 'new':
        //show user data and get confirmed
        this.signup.visible = true;
        this.signup.initialName = user.name ?? '';
        break;
      case 'exist':
        this.getAllRequiredData();
        break;
    }
  }

  private getAllRequiredData() {
    this.userService.getUserConfig().subscribe({
      next: () => {
        forkJoin([
          this.configService.getConfigs(),
          this.resourceService.getResources(),
          this.resourceService.getCoins(),
          this.imageLoaderService.preFetchImages(),
          timer(2000),
        ]).subscribe({
          next: () => {
            this.router.navigate(['main/overview']);
          },
          error: () => {
            this.loading = false;
            this.errorMessage = 'System maintenance underway. Sorry for the inconvenience.';
          },
        });
      },
      error: (error) => {
        //user has no config
        if (error.status === 400) {
          this.signup.visible = true;
        }
        //other bugs
        else {
          this.loading = false;
          this.errorMessage = 'System maintenance underway. Sorry for the inconvenience.';
        }
      },
    });
  }
}
