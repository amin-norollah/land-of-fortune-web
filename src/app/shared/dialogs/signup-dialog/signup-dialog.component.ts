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
      name: 'Spanish',
    },
    {
      id: 'pt',
      name: 'Portuguese',
    },
    {
      id: 'ru',
      name: 'Russian',
    },
    {
      id: 'fr',
      name: 'French',
    },
    {
      id: 'sv',
      name: 'Swedish',
    },
    {
      id: 'de',
      name: 'German',
    },
    {
      id: 'zh',
      name: 'Chinese',
    },
    {
      id: 'ja',
      name: 'Japanese',
    },
    {
      id: 'hi',
      name: 'Hindi',
    },
    {
      id: 'ar',
      name: 'Arabic',
    },
    {
      id: 'fa',
      name: 'Persian',
    },
  ];
  selectedLanguage: string = 'en';

  //avatars
  selectedAvatar = Math.ceil(Math.random() * 12);
  avatars: { id: number; code: string; img: string }[] = [
    /////////
    {
      id: 1,
      code: 'm-1',
      img: 'assets/avatars/signup/m-1.jpg',
    },
    {
      id: 2,
      code: 'm-2',
      img: 'assets/avatars/signup/m-2.jpg',
    },
    {
      id: 7,
      code: 'w-1',
      img: 'assets/avatars/signup/w-1.jpg',
    },
    {
      id: 8,
      code: 'w-2',
      img: 'assets/avatars/signup/w-2.jpg',
    },
    /////////
    {
      id: 3,
      code: 'm-3',
      img: 'assets/avatars/signup/m-3.jpg',
    },
    {
      id: 4,
      code: 'm-4',
      img: 'assets/avatars/signup/m-4.jpg',
    },
    {
      id: 9,
      code: 'w-3',
      img: 'assets/avatars/signup/w-3.jpg',
    },
    {
      id: 10,
      code: 'w-4',
      img: 'assets/avatars/signup/w-4.jpg',
    },
    /////////
    {
      id: 5,
      code: 'm-5',
      img: 'assets/avatars/signup/m-5.jpg',
    },
    {
      id: 6,
      code: 'm-6',
      img: 'assets/avatars/signup/m-6.jpg',
    },
    {
      id: 11,
      code: 'w-5',
      img: 'assets/avatars/signup/w-5.jpg',
    },
    {
      id: 12,
      code: 'w-6',
      img: 'assets/avatars/signup/w-6.jpg',
    },
  ];

  giftNotification: boolean = false;

  constructor(private tranService: TranslateService) {}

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

  selectAvatar(avatar: { id: number; img: string }) {
    this.selectedAvatar = avatar.id;
  }

  switchLanguage() {
    this.tranService.use(this.selectedLanguage);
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
    const image = this.avatars.find((x) => x.id === this.selectedAvatar)?.code || this.avatars[0].code;
    this.userConfigChange.emit({
      prefix: this.selectedPrefix,
      name: this.name ?? 'New User',
      image: image,
      lang: this.selectedLanguage,
    });
    this.visible = false;
  }
}
