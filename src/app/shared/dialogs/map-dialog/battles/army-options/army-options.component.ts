import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IArmySelected, PeopleFixTypes } from '../../../../models/people.model';
import { TranslateModule } from '@ngx-translate/core';
import { GeneralService } from '../../../../services/general.service';

@Component({
  selector: 'pr-map-dialog-army-options',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './army-options.component.html',
  styleUrl: './army-options.component.scss',
})
export class ArmyOptionsComponent {
  @Input() data?: IArmySelected;
  @Input() width = 100;

  @Output() clicked = new EventEmitter<PeopleFixTypes>();

  constructor(protected generalService: GeneralService) {}

  onClicked() {
    if (this.data && !this.data.disabled) this.clicked.emit(this.data.name);
  }
}
