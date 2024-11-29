import { Component, Input } from '@angular/core';
import { IBattleNews } from '../../../shared/models/attack.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { WorldMode } from '../../../pages/main/world/world.component';
import { GeneralService } from '../../../shared/services/general.service';

@Component({
  selector: 'pr-battle-news',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './battle-news.component.html',
  styleUrl: './battle-news.component.scss',
})
export class BattleNewsComponent {
  @Input() news!: IBattleNews;
  @Input() mapId: number = 1;

  constructor(
    private router: Router,
    private translateService: TranslateService,
    protected generalService: GeneralService
  ) {}

  getPrefix() {
    return this.translateService.instant('user-prefix.' + this.news.report.profile.prefix.toLowerCase());
  }

  getTitle() {
    return this.translateService
      .instant('comp.battle-report.news.' + this.news.report.messageType + '.title')
      .replace('${1}', this.news.report.messageData);
  }

  getMessage() {
    return this.translateService
      .instant('comp.battle-report.news.' + this.news.report.messageType + '.description')
      .replace('${1}', this.news.report.messageData);
  }

  /**
   *
   */
  goToMap() {
    const mode: WorldMode = 'map';
    //update query parameter without reloading
    this.router.navigate(['/main/world'], {
      queryParams: {
        mode: mode,
        location: `${this.mapId},${this.news.coordinate},${this.news.tileId}`,
      },
    });
  }
}
