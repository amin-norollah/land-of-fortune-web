import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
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
    private translateService: TranslateService,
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

          let defLang = localStorage.getItem('def_lang');
          if (this.selectedLanguage && defLang !== this.selectedLanguage.id) {
            defLang = this.selectedLanguage.id;
            localStorage.setItem('def_lang', defLang);
            this.translateService.setDefaultLang(defLang);
          }
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }
}
