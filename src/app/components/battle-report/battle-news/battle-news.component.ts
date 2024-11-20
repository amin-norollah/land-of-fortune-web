import { Component, Input } from '@angular/core';
import { IBattleNews } from '../../../shared/models/attack.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { WorldMode } from '../../../pages/main/world/world.component';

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
    private translateService: TranslateService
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
    console.log(this.news.coordinate);
    this.router.navigate(['/main/world'], {
      queryParams: {
        mode: mode,
        location: `${this.mapId},${this.news.coordinate},${15}`,
      },
    });
  }

  formatDate(_date: Date): string {
    const date = new Date(_date);
    const now = new Date();
    const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false };
    const formattedTime = date.toLocaleTimeString(this.translateService.defaultLang, timeOptions);

    // Check if the date is today or yesterday
    const isToday = date.toDateString() === now.toDateString();
    const isYesterday = new Date(now.setDate(now.getDate() - 1)).toDateString() === date.toDateString();

    if (isToday) {
      return `${formattedTime} ${this.translateService.instant('general.today')}`;
    } else if (isYesterday) {
      return `${formattedTime} ${this.translateService.instant('general.yesterday')}`;
    } else {
      const dayOptions: Intl.DateTimeFormatOptions = { weekday: 'long' };
      const dayName = date.toLocaleDateString(this.translateService.defaultLang, dayOptions);
      return `${formattedTime} ${dayName}`;
    }
  }
}
