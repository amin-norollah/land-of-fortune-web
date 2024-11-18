import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DividerModule } from 'primeng/divider';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogButtonComponent } from '../../../../../components/dialog-button/dialog-button.component';
import { RedButtonComponent } from '../../../../../components/red-button/red-button.component';
import { PeopleService } from '../../../../../services/people.service';
import { IPeopleType } from '../../../../../models/config.model';
import { IPeople } from '../../../../../models/people.model';

@Component({
  selector: 'pr-dismiss-barracks-item',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    InputNumberModule,
    RedButtonComponent,
    DialogButtonComponent,
    DividerModule,
  ],
  templateUrl: './dismiss-barracks-item.component.html',
  styleUrl: './dismiss-barracks-item.component.scss',
})
export class DismissBarracksItemComponent {
  isLoading: boolean = true;

  private _person!: IPeople;
  @Input()
  get person(): IPeople {
    return this._person;
  }
  set person(value: IPeople) {
    this._person = value;

    this.checkMaxNum();
    this.disableControl = false;
    this.error = false;
    this.vilId = value.villageId;
  }

  @Input() peopleType?: IPeopleType;

  num: number = 0;
  maxNum: number = 0;
  disableControl: boolean = false;
  error: boolean = false;

  vilId: number = 0;

  constructor(
    private peopleService: PeopleService,
    private cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    this.cdr.detectChanges();
  }

  checkMaxNum() {
    this.maxNum = this.person.amount - this.person.block - this.person.training;
  }

  sendRequest() {
    this.disableControl = true;
    this.error = false;
    this.peopleService
      .dismiss({
        villageId: this.vilId,
        peopleId: this.person.id,
        num: this.num,
      })
      .subscribe((result: boolean) => {
        if (!result) {
          //error message
          this.error = true;
        }

        //reset
        this.num = 0;
        this.disableControl = false;
      });
  }
}
