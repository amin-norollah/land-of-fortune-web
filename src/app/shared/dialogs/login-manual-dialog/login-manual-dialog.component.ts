import { ChangeDetectorRef, Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { IUpdateUserConfig } from '../../models/user.model';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DividerModule } from 'primeng/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { fadeAnimation } from '../../animations/fadeAnimation';
import { GreenButtonComponent } from '../../components/green-button/green-button.component';
import { PasswordModule } from 'primeng/password';
import { GoogleAuthService } from '../../services/google-auth.service';
import { environment } from '../../../../environments/environment';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'pr-login-manual-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    BaseDialogComponent,
    DialogButtonComponent,
    GreenButtonComponent,
    DividerModule,
    PasswordModule,
  ],
  templateUrl: './login-manual-dialog.component.html',
  styleUrl: './login-manual-dialog.component.scss',
  animations: [fadeAnimation],
})
export class LoginDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() loggedInOrSignedUp = new EventEmitter<{ type: 'new' | 'exist'; name?: string }>();

  mode: 'sign-in' | 'sign-up' = 'sign-in';
  loading: boolean = false;
  emailForm: FormGroup;
  get email() {
    return this.emailForm.get('email');
  }
  get password() {
    return this.emailForm.get('password');
  }
  get confirmPassword() {
    return this.emailForm.get('confirmPassword');
  }
  messages: string[] = [];

  //google auth
  googleAuthStarted: boolean = false;
  googleUser: any;

  constructor(
    private tranService: TranslateService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private googleAuthService: GoogleAuthService,
    private userService: UserService
  ) {
    this.emailForm = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: this.mode === 'sign-in' ? [] : [Validators.required],
      },
      { validators: this.passwordsMatchValidator.bind(this) }
    );

    effect(() => {
      this.googleUser = this.googleAuthService.user();
      const googleToken = this.googleAuthService.googleTokenSignal();
      if (googleToken) {
        this.googleAuthStarted = false;
        //send googleToken to backend
        this.userService.loginUsingGoogle(googleToken).subscribe({
          next: (type: string) => {
            this.visible = false;
            this.loggedInOrSignedUp.emit({ type: type as 'new' | 'exist', name: this.googleUser.name });
          },
          error: (error: any) => {
            this.messages = [this.tranService.instant('page.sign-in.errors.' + error.error.message)];
          },
        });
      }
    });
  }

  /**
   *
   */
  ngOnInit() {
    this.emailForm.valueChanges.subscribe(() => {
      this.updateMessages();
    });
  }

  /**
   *
   */
  passwordsMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    if (this.mode === 'sign-in') {
      return null;
    }

    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    // If the passwords do not match, return an error object
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordsMismatch: true };
    }

    return null; // No errors if passwords match or confirm password validation is skipped
  }

  /**
   *
   */
  updateMessages() {
    this.messages = []; // Clear previous messages

    if (this.email?.invalid && (this.email.dirty || this.email.touched)) {
      if (this.email.errors?.['required']) {
        this.messages.push(this.tranService.instant('page.sign-in.errors.email.req'));
      }
      if (this.email.errors?.['email']) {
        this.messages.push(this.tranService.instant('page.sign-in.errors.email.invalid'));
      }
    }

    if (this.password?.invalid && (this.password.dirty || this.password.touched)) {
      if (this.password.errors?.['required']) {
        this.messages.push(this.tranService.instant('page.sign-in.errors.password.req'));
      }
      if (this.password.errors?.['minlength']) {
        this.messages.push(this.tranService.instant('page.sign-in.errors.password.invalid'));
      }
    }

    if (this.confirmPassword?.invalid && (this.confirmPassword.dirty || this.confirmPassword.touched)) {
      if (this.confirmPassword.errors?.['required']) {
        this.messages.push(this.tranService.instant('page.sign-in.errors.confirm-password.req'));
      }
    }

    if (
      this.emailForm.errors?.['passwordsMismatch'] &&
      (this.confirmPassword?.dirty || this.confirmPassword?.touched)
    ) {
      this.messages.push(this.tranService.instant('page.sign-in.errors.confirm-password.invalid'));
    }

    this.cdr.detectChanges();
  }

  /**
   *
   */
  signIn() {
    if (this.emailForm.valid) {
      this.userService.loginManually(this.email!.value, this.password!.value).subscribe({
        next: () => {
          this.visible = false;
          this.loggedInOrSignedUp.emit({ type: 'exist' });
        },
        error: (error: any) => {
          this.messages = [this.tranService.instant('page.sign-in.errors.' + error.error.message)];
          console.error(error);
        },
      });
    } else {
      this.updateMessages();
    }
  }

  /**
   *
   */
  signup() {
    if (this.emailForm.valid) {
      this.userService.createManually(this.email!.value, this.password!.value).subscribe({
        next: () => {
          this.visible = false;
          this.loggedInOrSignedUp.emit({ type: 'new', name: '' });
        },
        error: (error: any) => {
          this.messages = [this.tranService.instant('page.sign-in.errors.' + error.error.message)];
        },
      });
    } else {
      this.updateMessages();
    }
  }

  /**
   *
   */
  signUsingGoogle() {
    if (!this.googleAuthStarted) {
      this.googleAuthService.signIn();
      this.googleAuthStarted = true;
    }
  }

  // signOutGoogle() {
  //   this.googleAuthService.signOut();
  // }

  openTelegram() {
    window.open(environment.telUrl, '_blank');
  }

  /**
   * Close keyboard on 'Return' key press
   */
  closeKeyboardOnReturn(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.keyCode === 13) {
      // Remove focus from the input element
      const input = event.target as HTMLInputElement;
      input.blur();
    }
  }
}
