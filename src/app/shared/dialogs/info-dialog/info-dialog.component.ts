import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { TranslateService } from '@ngx-translate/core';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';

@Component({
  selector: 'pr-info-dialog',
  standalone: true,
  imports: [BaseDialogComponent, SpinnerComponent],
  templateUrl: './info-dialog.component.html',
  styleUrl: './info-dialog.component.scss',
})
export class InfoDialogComponent {
  private _image: string = '';
  @Input()
  set image(value: string) {
    this._image = value !== '' ? `assets/dialogs/info/${value}.jpg` : '';
  }
  get image(): string {
    return this._image;
  }
  @Input() translateKey: string = '';

  @Input() height: string = '85%';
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

  protected loaded: boolean = false;
  protected title: string = '';
  protected texts: string[] = [];

  constructor(private translateService: TranslateService) {}

  onShow() {
    const value = this.translateService.instant('info.' + this.translateKey);
    this.title = value.title;
    this.texts = value.descriptions;
    this.loaded = true;
  }

  onHide() {
    this.title = '';
    this.texts = [];
    this.loaded = false;
  }
}
