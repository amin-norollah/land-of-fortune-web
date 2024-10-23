import { Component, effect } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';
import { FarmingContainerComponent } from '../../../components/farming-container/farming-container.component';
import { BalanceComponent } from '../../../components/balance/balance.component';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { InfoButtonComponent } from '../../../shared/components/info-button/info-button.component';
import { IResource, ResourceFixTypes } from '../../../shared/models/resource.model';
import { ResourceService } from '../../../shared/services/resource.service';
import { GeneralService } from '../../../shared/services/general.service';
import { RedButtonComponent } from '../../../shared/components/red-button/red-button.component';
import { GreenButtonComponent } from '../../../shared/components/green-button/green-button.component';
import { TradeDialogComponent } from '../../../shared/dialogs/trade-dialog/trade-dialog.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-mine',
  standalone: true,
  imports: [
    RedButtonComponent,
    GreenButtonComponent,
    ProgressBarModule,
    FarmingContainerComponent,
    InfoButtonComponent,
    BalanceComponent,
    TradeDialogComponent,
    TranslateModule,
  ],
  templateUrl: './mine.component.html',
  styleUrl: './mine.component.scss',
  animations: [fadeAnimation],
})
export class MineComponent {
  wood?: IResource;
  iron?: IResource;
  stone?: IResource;
  food?: IResource;

  trade: { visible: boolean; mode: 'sell' | 'buy'; resourceType: ResourceFixTypes } = {
    visible: false,
    mode: 'buy',
    resourceType: 'food',
  };

  constructor(
    protected generalService: GeneralService,
    private resourceService: ResourceService
  ) {
    //signals
    effect(() => {
      this.wood = this.resourceService.woodSignal();
      this.iron = this.resourceService.ironSignal();
      this.stone = this.resourceService.stoneSignal();
      this.food = this.resourceService.foodSignal();
    });
  }

  ngOnInit(): void {}

  /**
   *
   */
  openTradingWindow(mode: 'sell' | 'buy', type: ResourceFixTypes) {
    this.trade.mode = mode;
    this.trade.resourceType = type;
    this.trade.visible = true;
  }
}
