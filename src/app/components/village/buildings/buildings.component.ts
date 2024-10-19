import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IBuildingUpdate, IBuildingsWithUpdateRequests } from '../../../shared/models/building.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'pr-buildings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './buildings.component.html',
  styleUrl: './buildings.component.scss',
})
export class BuildingsComponent {
  @Input() top: string = '';
  @Input() right: string = '';
  @Input() left: string = '';
  @Input() bottom: string = '';

  @Input() name: string = '';
  @Input() building?: IBuildingsWithUpdateRequests;
  @Input() image: string = '';
  @Input() imageSize: number = 0;
  @Input() zIndex?: number;

  @Output() onClick = new EventEmitter<IBuildingsWithUpdateRequests>();

  checkBuildingUpdate(update: IBuildingUpdate) {
    const finish = new Date(update.finishAt).getTime();
    const now = new Date().getTime();
    const diff = finish - now;

    return diff > 0;
  }

  clickOnBuilding() {
    return this.name ? this.onClick.emit(this.building) : null;
  }
}
