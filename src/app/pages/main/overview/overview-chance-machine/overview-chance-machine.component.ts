import { Component, effect } from '@angular/core';
import { InfoButtonComponent } from '../../../../shared/components/info-button/info-button.component';
import { ChanceDialogComponent } from '../../../../shared/dialogs/chance-dialog/chance-dialog.component';
import { UserService } from '../../../../shared/services/user.service';
import { GeneralService } from '../../../../shared/services/general.service';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'pr-chance-machine',
  standalone: true,
  imports: [CommonModule, InfoButtonComponent, ChanceDialogComponent, TranslateModule],
  templateUrl: './overview-chance-machine.component.html',
  styleUrl: './overview-chance-machine.component.scss',
})
export class ChanceMachineComponent {
  chanceDialog: { visible: boolean } = { visible: false };

  isLoading: boolean = true;
  readyToPlay: boolean = false;

  lastTry?: Date;
  timestamp: string = 'Chance Machine';
  checkTimeout?: any;

  constructor(
    private userService: UserService,
    private generalService: GeneralService,
    private translateService: TranslateService
  ) {
    this.timestamp = this.translateService.instant('chance-machine.name');

    effect(() => {
      this.lastTry = userService.configSignal()?.lastTryChance;
      this.isLoading = false;
    });
  }

  /**
   *
   */
  ngOnInit(): void {
    this.checkToTryChance();
  }

  /**
   *
   */
  ngOnDestroy(): void {
    if (this.checkTimeout) {
      clearTimeout(this.checkTimeout);
    }
  }

  /**
   * 
   * @param event 
   */
  infoClicked(event: MouseEvent) {
    event.stopPropagation();
  }

  /**
   *
   */
  private checkToTryChance() {
    this.checkTimeout = setTimeout(() => {
      if (this.isLoading) {
        this.checkToTryChance();
        return;
      }

      if (!this.lastTry) {
        this.readyToPlay = true;
      } else {
        const timestamp = (Date.now() - new Date(this.lastTry).getTime()) / 1000;

        // 12 hours in seconds
        if (timestamp > 43200) {
          this.readyToPlay = true;
        } else {
          this.timestamp = this.generalService.secondsToTimeFormat(43200 - timestamp); //time remaining until 12 hours
          this.readyToPlay = false;
        }
      }
      this.checkToTryChance();
    }, 1000);
  }

  /**
   *
   */
  chanceMachineClicked() {
    if (this.readyToPlay) {
      this.chanceDialog.visible = true;
    }
  }
}
