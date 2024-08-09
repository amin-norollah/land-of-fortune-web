import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IBuildingsWithUpdateRequests } from '../../../shared/models/building.model';

@Component({
  selector: 'pr-buildings',
  standalone: true,
  imports: [],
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
  @Input() imageSize: string = '50%';

  @Output() onClick = new EventEmitter<IBuildingsWithUpdateRequests>();
}
