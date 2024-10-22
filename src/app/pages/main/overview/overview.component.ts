import { Component, ElementRef, ViewChild } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';
import { BalanceComponent } from '../../../components/balance/balance.component';
import { FarmingContainerComponent } from '../../../components/farming-container/farming-container.component';
import { ButtonModule } from 'primeng/button';
import { UserProfileComponent } from '../../../components/user-profile/user-profile.component';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { InfoButtonComponent } from '../../../shared/components/info-button/info-button.component';
import { ResourceService } from '../../../shared/services/resource.service';
import { BorderButtonComponent } from '../../../shared/components/border-button/border-button.component';
import { TranslateModule } from '@ngx-translate/core';
import { RewardDialogComponent } from '../../../shared/dialogs/reward-dialog/reward-dialog.component';
import { ChanceDialogComponent } from '../../../shared/dialogs/chance-dialog/chance-dialog.component';
import { ChanceMachineComponent } from './overview-chance-machine/overview-chance-machine.component';
import confetti from 'canvas-confetti';

@Component({
  selector: 'pr-overview',
  standalone: true,
  imports: [
    ProgressBarModule,
    BalanceComponent,
    FarmingContainerComponent,
    ButtonModule,
    InfoButtonComponent,
    UserProfileComponent,
    BorderButtonComponent,
    TranslateModule,
    RewardDialogComponent,
    ChanceDialogComponent,
    ChanceMachineComponent,
  ],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss',
  animations: [fadeAnimation],
})
export class OverviewComponent {
  @ViewChild('reCoinSub', { static: true }) reCoinSub!: ElementRef;
  centerX: number = 0;
  imageRotation = 'rotate(0)';

  claimable: boolean = false;
  rewardDialog: { visible: boolean; reward: number } = {
    visible: false,
    reward: 0,
  };

  constructor(private resourceService: ResourceService) {}

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.calculateImageCenter();
    }, 100);
  }

  calculateImageCenter() {
    this.centerX = window.innerWidth / 2;
  }

  private isHandleClickExecuted: boolean = false;
  handleClick(event: MouseEvent | TouchEvent) {
    if (!this.isHandleClickExecuted) {
      this.isHandleClickExecuted = true;

      let clientX: number, clientY: number;
      if (event instanceof MouseEvent) {
        clientX = event.clientX;
        clientY = event.clientY;
      } else {
        clientX = event.touches[0].clientX;
        clientY = event.touches[0].clientY;
      }

      //coin animation
      const rotate = clientX - this.centerX > 0 ? 5 : -5;
      this.imageRotation = `rotate(${rotate}deg) scale(0.99)`;

      //tap animation
      const reCoinSubElement = this.reCoinSub.nativeElement;
      const paragraph = document.createElement('p');
      paragraph.textContent = '+1';
      paragraph.style.position = 'fixed';
      paragraph.style.top = clientY - 45 + 'px';
      paragraph.style.left = clientX - 10 + 'px';
      paragraph.style.color = '#fff';
      paragraph.style.fontSize = '20px';
      paragraph.style.fontWeight = 'bold';

      paragraph.className = 'animated-element';
      reCoinSubElement.appendChild(paragraph);

      //timeouts
      setTimeout(() => {
        reCoinSubElement.removeChild(paragraph);
      }, 750);
      setTimeout(() => {
        this.imageRotation = `rotate(0) scale(1)`;
        this.isHandleClickExecuted = false;
      }, 150);
    }
  }

  /**
   *
   */
  claimCoins() {
    this.resourceService.claimCoins().subscribe({
      next: (reward: number) => {
        this.rewardDialog.reward = reward;
        this.rewardDialog.visible = true;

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
      },
      error: () => {
        //TODO:
      },
    });
  }
}
