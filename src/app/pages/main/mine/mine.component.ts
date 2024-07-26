import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { FarmingContainerComponent } from '../../../components/farming-container/farming-container.component';
import { InfoButtonComponent } from '../../../components/info-button/info-button.component';
import { BalanceComponent } from '../../../components/balance/balance.component';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';

@Component({
  selector: 'pr-mine',
  standalone: true,
  imports: [ButtonModule, ProgressBarModule, FarmingContainerComponent, InfoButtonComponent, BalanceComponent],
  templateUrl: './mine.component.html',
  styleUrl: './mine.component.scss',
  animations: [fadeAnimation],
})
export class MineComponent {}
