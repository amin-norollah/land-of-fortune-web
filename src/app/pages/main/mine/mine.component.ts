import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { FarmingContainerComponent } from '../../../components/farming-container/farming-container.component';

@Component({
  selector: 'pr-mine',
  standalone: true,
  imports: [ButtonModule, ProgressBarModule,FarmingContainerComponent],
  templateUrl: './mine.component.html',
  styleUrl: './mine.component.scss',
})
export class MineComponent {
 
}
