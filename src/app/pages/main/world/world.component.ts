import { Component } from '@angular/core';
import { MapElementComponent } from '../../../components/map/map-element.component';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';
import { IMapCoordinate } from '../../../shared/models/map.model';
import { VillageComponent } from '../../../components/village/village.component';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../shared/services/user.service';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { VillageService } from '../../../shared/services/village.service';
import { forkJoin, tap } from 'rxjs';
import { ConfigService } from '../../../shared/services/config.service';
import { TranslateModule } from '@ngx-translate/core';
import { BattleReportComponent } from '../../../components/battle-report/battle-report.component';

export type WorldMode = 'village' | 'map' | 'battle' | 'alliance';

@Component({
  selector: 'pr-world',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    MapElementComponent,
    SpinnerComponent,
    VillageComponent,
    BattleReportComponent,
  ],
  templateUrl: './world.component.html',
  styleUrl: './world.component.scss',
  animations: [fadeAnimation],
})
export class WorldComponent {
  isLoading: boolean = true;
  mode: WorldMode = 'battle'; //todo:

  targetCoordinate: IMapCoordinate | null = null;
  targetMapId: number = 1;

  constructor(
    private userService: UserService,
    private villageService: VillageService,
    private configService: ConfigService
  ) {}

  ngOnInit() {
    this.targetCoordinate = null;
    this.isLoading = true;

    forkJoin([this.villageService.getVillages(), this.userService.getUserConfig(), this.configService.getConfigs()])
      .pipe(
        tap(([villages, user]) => {
          //find capital and use its data for map
          const capital = villages.find((x) => x.capital);
          if (capital) {
            const temp = capital.coordinate.split(',');
            this.targetCoordinate = { x: +temp[0], y: +temp[1] };
            this.targetMapId = capital.mapId;
          }

          this.isLoading = false;
        })
      )
      .subscribe(() => {});
  }

  changeMode(event: Event, mode: WorldMode) {
    this.mode = mode;
    event.stopPropagation();
  }
}
