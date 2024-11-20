import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { TranslateModule } from '@ngx-translate/core';
import { GreenButtonComponent } from '../../components/green-button/green-button.component';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { IUserConfig, UserPrefix } from '../../models/user.model';
import { UserService } from '../../services/user.service';
import { RedButtonComponent } from '../../components/red-button/red-button.component';
import { InfoDialogComponent } from '../info-dialog/info-dialog.component';
import { RoadmapDialogComponent } from '../roadmap-dialog/roadmap-dialog.component';
import { VersionService } from '../../services/version.service';

@Component({
  selector: 'pr-menu-dialog',
  standalone: true,
  imports: [
    FormsModule,
    BaseDialogComponent,
    RoadmapDialogComponent,
    TranslateModule,
    GreenButtonComponent,
    RedButtonComponent,
    DialogButtonComponent,
    DropdownModule,
    InfoDialogComponent,
  ],
  templateUrl: './menu-dialog.component.html',
  styleUrl: './menu-dialog.component.scss',
})
export class MenuDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }
  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }
  @Input() reward: number = 0;

  @Output() visibleChange = new EventEmitter<boolean>();

  isModified: boolean = false;
  isLoading: boolean = false;

  //name
  name: string = '';

  //prefixes
  selectedPrefix: UserPrefix = 'king';
  userPrefix: UserPrefix[] = ['king', 'queen', 'monarch', 'overlord'];

  //languages
  selectedLanguage?: { id: string; name: string };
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

  //signals
  configSignal?: IUserConfig;

  //links
  roadmap: { visible: boolean; translateKey: string } = {
    visible: false,
    translateKey: 'road-map',
  };
  terms: { visible: boolean; translateKey: string } = {
    visible: false,
    translateKey: 'terms-of-service',
  };

  //app version
  version: string = '';

  constructor(
    private userService: UserService,
    private versionService: VersionService
  ) {
    effect(() => {
      this.configSignal = this.userService.configSignal();
    });

    this.versionService.getVersion().subscribe((data) => {
      this.version = `v${data.major}.${data.minor}.${data.patch}`;
    });
  }

  onShow() {
    this.isModified = false;

    if (this.configSignal) {
      this.name = this.configSignal.name;
      this.selectedLanguage = this.languages.find((x) => x.id === this.configSignal?.lang);
      this.selectedPrefix = this.configSignal.prefix;
    }
  }

  preventSpecialCharacters(event: KeyboardEvent) {
    const regex = /^[A-Za-z0-9 ._-]+$/; // Regex to match forbidden characters
    const key = event.key;

    // Prevent the input if the key matches the regex
    if (!regex.test(key)) {
      event.preventDefault();
    }

    this.isModified = true;
  }

  /**
   *
   */
  update() {
    this.isLoading = true;

    this.userService
      .updateUserConfig({
        name: this.name,
        prefix: this.selectedPrefix,
        lang: this.selectedLanguage?.id,
      })
      .subscribe({
        next: () => {
          this.isModified = false;
          this.isLoading = false;
          this.visible = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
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
