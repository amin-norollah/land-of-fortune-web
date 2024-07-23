import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { FarmingContainerComponent } from '../../../components/farming-container/farming-container.component';
import { InfoButtonComponent } from '../../../components/info-button/info-button.component';

@Component({
  selector: 'pr-mine',
  standalone: true,
  imports: [ButtonModule, ProgressBarModule, FarmingContainerComponent, InfoButtonComponent],
  templateUrl: './mine.component.html',
  styleUrl: './mine.component.scss',
})
export class MineComponent {}
