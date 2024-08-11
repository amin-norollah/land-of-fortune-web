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
  wood: IResource | null = null;
  iron: IResource | null = null;
  stone: IResource | null = null;
  food: IResource | null = null;

  woodProduction: string = '0';
  ironProduction: string = '0';
  stoneProduction: string = '0';
  foodProduction: string = '0';

  trade: { visible: boolean; mode: 'sell' | 'buy'; resourceType: ResourceFixTypes } = {
    visible: false,
    mode: 'buy',
    resourceType: 'food',
  };

  constructor(protected generalService: GeneralService, private resourceService: ResourceService) {
    //signals
    effect(() => {
      this.wood = this.resourceService.woodSignal();
      this.iron = this.resourceService.ironSignal();
      this.stone = this.resourceService.stoneSignal();
      this.food = this.resourceService.foodSignal();

      console.log(this.food);

      this.woodProduction = this.calcValue('wood');
      this.ironProduction = this.calcValue('iron');
      this.stoneProduction = this.calcValue('stone');
      this.foodProduction = this.calcValue('food');
    });
  }

  ngOnInit(): void {
    //update amount each 3 secs
    setInterval(() => {
      this.woodProduction = this.calcValue('wood');
      this.ironProduction = this.calcValue('iron');
      this.stoneProduction = this.calcValue('stone');
      this.foodProduction = this.calcValue('food');
    }, 1000);
  }

  calcValue(type: ResourceFixTypes) {
    switch (type) {
      case 'stone':
        if (this.stone)
          return this.generalService.formatProductionRate(
            this.generalService.calcResource(
              this.stone?.amount,
              this.stone?.rate,
              this.stone?.maximum,
              this.stone?.updatedAt
            )
          );
        else return '0';

      case 'iron':
        if (this.iron)
          return this.generalService.formatProductionRate(
            this.generalService.calcResource(
              this.iron?.amount,
              this.iron?.rate,
              this.iron?.maximum,
              this.iron?.updatedAt
            )
          );
        else return '0';

      case 'wood':
        if (this.wood)
          return this.generalService.formatProductionRate(
            this.generalService.calcResource(
              this.wood?.amount,
              this.wood?.rate,
              this.wood?.maximum,
              this.wood?.updatedAt
            )
          );
        else return '0';

      case 'food':
        if (this.food)
          return this.generalService.formatProductionRate(
            this.generalService.calcResource(
              this.food?.amount,
              this.food?.rate,
              this.food?.maximum,
              this.food?.updatedAt
            )
          );
        else return '0';
      default:
        return '0';
    }
  }

  /**
   *
   */
  openTradingWindow(mode: 'sell' | 'buy', type: ResourceFixTypes) {
    this.trade.mode = mode;
    this.trade.resourceType = type;
    this.trade.visible = true;
  }
}
