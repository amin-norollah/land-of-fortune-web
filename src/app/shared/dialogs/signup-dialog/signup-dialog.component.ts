import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { IUpdateUserConfig, UserPrefix } from '../../models/user.model';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StepperModule } from 'primeng/stepper';
import { DividerModule } from 'primeng/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { fadeAnimation } from '../../animations/fadeAnimation';
import confetti from 'canvas-confetti';
import { AvatarComponent } from '../../../components/avatar/avatar.component';
import { GeneralService } from '../../services/general.service';

@Component({
  selector: 'pr-signup-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TitleCasePipe,
    TranslateModule,
    BaseDialogComponent,
    DialogButtonComponent,
    RadioButtonModule,
    StepperModule,
    DividerModule,
    AvatarComponent,
  ],
  templateUrl: './signup-dialog.component.html',
  styleUrl: './signup-dialog.component.scss',
  animations: [fadeAnimation],
})
export class SignupDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  @Input() initialName: string = '';
  @Input() buttonLoading: boolean = false;
  @Input() closable: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() userConfigChange = new EventEmitter<IUpdateUserConfig>();

  //name
  name: string = '';

  //prefixes
  userPrefix: UserPrefix[] = ['king', 'queen', 'monarch', 'overlord'];
  selectedPrefix: UserPrefix = 'king';

  //languages
  languages: { id: string; name: string }[] = [
    {
      id: 'en',
      name: 'English',
    },
    {
      id: 'es',
      name: 'Spanish - Español',
    },
    {
      id: 'pt',
      name: 'Portuguese - Português',
    },
    {
      id: 'fr',
      name: 'French - Français',
    },
    {
      id: 'zh',
      name: 'Chinese - 中文',
    },
    {
      id: 'ja',
      name: 'Japanese - 日本語',
    },
    {
      id: 'ru',
      name: 'Russian - Русский',
    },
    {
      id: 'sv',
      name: 'Swedish - Svenska',
    },
    {
      id: 'de',
      name: 'German - Deutsch',
    },
    {
      id: 'hi',
      name: 'Hindi - हिंदी',
    },
    {
      id: 'ar',
      name: 'Arabic - العربية',
    },
    {
      id: 'fa',
      name: 'Persian - فارسی',
    },
  ];
  selectedLanguage: string = 'en';

  //avatars
  selectedAvatar: string = 'm-1';

  giftNotification: boolean = false;

  constructor(
    private tranService: TranslateService,
    private generalService: GeneralService
  ) {
    const rnd1 = Math.random();
    const rnd2 = Math.floor(Math.random() * 19) + 1;
    this.selectedAvatar = rnd1 >= 0.5 ? `m-${rnd2}` : `w-${rnd2}`;
  }

  onShow() {
    this.name = this.initialName;
    this.giftNotification = false;
  }

  // preventSpecialCharacters(event: KeyboardEvent) {
  //   const regex = /^[A-Za-z0-9 ._-]+$/; // Regex to match forbidden characters
  //   const key = event.key;

  //   // Prevent the input if the key matches the regex
  //   if (!regex.test(key)) {
  //     event.preventDefault();
  //   }
  // }
  preventSpecialCharacters(event: KeyboardEvent) {
    // Unicode regex to allow letters, numbers, and spaces from any language, but disallow special symbols
    const regex = /^[\p{L}\p{N}\s]+$/u; // \p{L} = any kind of letter from any language, \p{N} = any kind of digit, \s = spaces
    const key = event.key;

    // Prevent the input if the key doesn't match the allowed characters
    if (!regex.test(key)) {
      event.preventDefault();
    }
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

  selectAvatar(code: string) {
    this.selectedAvatar = code;
  }

  switchLanguage() {
    // this.tranService.use(this.selectedLanguage);
    this.generalService.langSignal.set(this.selectedLanguage);
  }

  enableGiftNotification() {
    this.giftNotification = true;

    //congrats animation
    setTimeout(() => {
      confetti({
        particleCount: 350,
        spread: 70,
        scalar: 0.85,
        startVelocity: 60,
        origin: { y: 0.9, x: 0 },
        zIndex: 100000,
      });

      confetti({
        particleCount: 150,
        spread: 90,
        scalar: 0.85,
        gravity: 0.6,
        startVelocity: 80,
        origin: { y: 1.05 },
        zIndex: 100000,
      });

      confetti({
        particleCount: 350,
        spread: 70,
        scalar: 0.85,
        startVelocity: 60,
        origin: { y: 0.9, x: 1 },
        zIndex: 100000,
      });
    }, 650);
  }

  applyConfig() {
    this.userConfigChange.emit({
      prefix: this.selectedPrefix,
      name: this.name ?? 'New User',
      image: this.selectedAvatar,
      lang: this.selectedLanguage,
    });
    this.visible = false;
  }
}
