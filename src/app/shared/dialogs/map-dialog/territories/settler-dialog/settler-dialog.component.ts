import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RedButtonComponent } from '../../../../components/red-button/red-button.component';
import { GreenButtonComponent } from '../../../../components/green-button/green-button.component';
import { DialogModule } from 'primeng/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { VillageService } from '../../../../services/village.service';
import { IMapCoordinate } from '../../../../models/map.model';
import { MapService } from '../../../../services/map.service';

@Component({
  selector: 'pr-settler-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, RedButtonComponent, GreenButtonComponent, TranslateModule],
  templateUrl: './settler-dialog.component.html',
  styleUrl: './settler-dialog.component.scss',
})
export class SettlerDialogComponent {
  @Input() mapId?: number;
  @Input() coordinate?: IMapCoordinate;
  @Input() tileId?: number;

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
  @Output() close = new EventEmitter<boolean>();

  placeholder: string = '';
  name: string = '';

  constructor(
    private vilService: VillageService,
    private mapService: MapService
  ) {}

  /**
   *
   */
  onShown() {
    this.vilService.getRandomVillageName().subscribe((name) => {
      this.placeholder = name;
    });
  }

  /**
   *
   */
  onHidden() {
    this.visible = false;
  }

  /**
   *
   */
  onCreate() {
    if (this.name === '') this.name = this.placeholder;

    if (this.mapId && this.coordinate && this.tileId)
      this.vilService
        .useSettler({
          title: this.name,
          mapId: this.mapId,
          coordinate: `${this.coordinate.x},${this.coordinate.y}`,
          tileId: this.tileId,
        })
        .subscribe(() => {
          this.visible = false;
          this.close.emit(false);

          //reload map
          this.mapService.mapReloadSignal.set(true);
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
