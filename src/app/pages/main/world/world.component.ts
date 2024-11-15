import { Component } from '@angular/core';
import { MapElementComponent } from '../../../components/map/map-element.component';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';
import { IMapCoordinate } from '../../../shared/models/map.model';
import { VillageComponent } from '../../../components/village/village.component';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../shared/services/user.service';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { VillageService } from '../../../shared/services/village.service';
import { finalize, forkJoin, tap } from 'rxjs';
import { ConfigService } from '../../../shared/services/config.service';
import { TranslateModule } from '@ngx-translate/core';
import { BattleReportComponent } from '../../../components/battle-report/battle-report.component';
import { ActivatedRoute, Router } from '@angular/router';
import { WorldItemComponent } from './world-item/world-item.component';
import { InternalErrorMessageComponent } from '../../../components/internal-error-message/internal-error-message.component';
import { AttackService } from '../../../shared/services/attack.service';
import { RoyalFamilyComponent } from '../../../components/royal-family/royal-family.component';
import { SquadComponent } from '../../../components/squad/squad.component';

export type WorldMode = 'village' | 'map' | 'report' | 'squad' | 'royal';

@Component({
  selector: 'pr-world',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    InternalErrorMessageComponent,
    MapElementComponent,
    SpinnerComponent,
    VillageComponent,
    BattleReportComponent,
    WorldItemComponent,
    RoyalFamilyComponent,
    SquadComponent,
  ],
  templateUrl: './world.component.html',
  styleUrl: './world.component.scss',
  animations: [fadeAnimation],
})
export class WorldComponent {
  isLoading: boolean = true;
  isError: boolean = false;
  mode: WorldMode = 'village';

  targetCoordinate: IMapCoordinate | null = null;
  targetMapId: number = 1;
  targetTile: number = 9;

  constructor(
    private userService: UserService,
    private attackService: AttackService,
    private villageService: VillageService,
    private configService: ConfigService,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) {
    this.activatedRoute.queryParams.subscribe((params) => {
      this.mode = params['mode'] || 'village';
    });
  }

  ngOnInit() {
    this.targetCoordinate = null;
    this.isLoading = true;
    this.isError = false;

    //first get attacks to calculate changes in villages
    this.attackService.getAttacks().subscribe(() => {
      //then get all related data in parallel
      forkJoin([this.villageService.getVillages(), this.userService.getUserConfig(), this.configService.getConfigs()])
        .pipe(
          tap(([villages, userConfig]) => {
            const capital = villages.find((village) => village.capital);
            if (capital) {
              const [x, y] = capital.coordinate.split(',').map(Number);
              this.targetCoordinate = { x, y };
              this.targetMapId = capital.mapId;
              this.targetTile = capital.tileId;
            }
          }),
          finalize(() => {
            this.isLoading = false;
          })
        )
        .subscribe({
          error: () => {
            this.isError = true;
          },
        });
    });
  }

  changeMode(mode: WorldMode) {
    this.mode = mode;

    //update query parameter without reloading
    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: { mode: this.mode },
      queryParamsHandling: 'merge',
    });
  }
}
