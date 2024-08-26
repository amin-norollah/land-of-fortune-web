import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StepperModule } from 'primeng/stepper';
import { DividerModule } from 'primeng/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { IMapBlocks, IMapTiles } from '../../models/map.model';

@Component({
  selector: 'pr-map-dialog',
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
  templateUrl: './map-dialog.component.html',
  styleUrl: './map-dialog.component.scss',
})
export class MapDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  @Input() mapId?: number;
  @Input() block?: IMapBlocks;
  @Input() tile?: IMapTiles;
  @Output() visibleChange = new EventEmitter<boolean>();

  mode: 'attack' | 'village' | 'territory' = 'territory';

  constructor(private tranService: TranslateService) {}

  onShow() {}

  onHide() {}

  applyConfig() {
    // const image = this.avatars.find((x) => x.id === this.selectedAvatar)?.code || this.avatars[0].code;
    // this.userConfigChange.emit({
    //   prefix: this.selectedPrefix,
    //   image: image,
    //   lang: this.selectedLanguage,
    // });
    // this.visible = false;
  }
}
