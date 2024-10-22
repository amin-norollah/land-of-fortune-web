import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';
import { ChanceItemComponent } from './chance-item/chance-item.component';
import { timer, forkJoin } from 'rxjs';
import { GreenButtonComponent } from '../../components/green-button/green-button.component';
import { fadeAnimation } from '../../animations/fadeAnimation';
import { UserService } from '../../services/user.service';
import { IChanceMachine } from '../../models/chanceMachine.model';
import confetti from 'canvas-confetti';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-chance-dialog',
  standalone: true,
  imports: [BaseDialogComponent, SpinnerComponent, ChanceItemComponent, GreenButtonComponent, TranslateModule],
  templateUrl: './chance-dialog.component.html',
  styleUrl: './chance-dialog.component.scss',
  animations: [fadeAnimation],
})
export class ChanceDialogComponent {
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

  items: {
    continue: boolean;
    selectedId?: number;
    highlight?: boolean;
    stopped: boolean;
  }[] = [
    {
      continue: false,
      stopped: false,
    },
    {
      continue: false,
      stopped: false,
    },
    {
      continue: false,
      stopped: false,
    },
    {
      continue: false,
      stopped: false,
    },
    {
      continue: false,
      stopped: false,
    },
    {
      continue: false,
      stopped: false,
    },
  ];

  reward?: number;
  waiting = false;
  error: boolean = false;
  numOfStables = 0;

  constructor(private userService: UserService) {}

  async onShow() {
    this.reward = undefined;
    this.waiting = false;
    this.error = false;
    this.numOfStables = 0;
    this.items = [
      {
        continue: false,
        stopped: false,
      },
      {
        continue: false,
        stopped: false,
      },
      {
        continue: false,
        stopped: false,
      },
      {
        continue: false,
        stopped: false,
      },
      {
        continue: false,
        stopped: false,
      },
      {
        continue: false,
        stopped: false,
      },
    ];
  }

  onHide() {}

  startMachine() {
    //start machine
    this.items.forEach((_, index) => {
      setTimeout(() => {
        this.items[index].continue = true;
      }, index * 200);
    });
    this.waiting = true;
    this.error = false;

    //send API request
    forkJoin([this.userService.tryChance(), timer(2000)]).subscribe({
      next: ([data]) => {
        this.items.forEach((_, index) => {
          setTimeout(() => {
            this.items[index].continue = false;
            this.items[index].selectedId = data.chances[index];
          }, index * 200);
        });

        //stop machine when ever it is ready
        this.stopMachine(data);
      },
      error: () => {
        this.error = true;
      },
    });
  }

  stopMachine(data: IChanceMachine) {
    setTimeout(() => {
      if (!this.items.some((x) => x.stopped === false)) {
        this.reward = data.rewards;
        this.items.forEach((_, index) => {
          this.items[index].highlight = data.chances[index] === data.selectedId;
        });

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
      } else {
        this.stopMachine(data);
      }
    }, 500);
  }
}
