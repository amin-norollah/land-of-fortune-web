import { Injectable, WritableSignal, signal } from '@angular/core';
import { IMapCoordinate } from '../models/map.model';
import { IResource } from '../models/resource.model';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root',
})
export class GeneralService {
  public langSignal: WritableSignal<string> = signal(localStorage.getItem('def_lang') || 'en');

  constructor(private translateService: TranslateService) {}

  fixValue(input: number | string) {
    return Math.round(+input * 10000) / 10000;
  }

  formatNumber(input: number | string, digits: number, decimals: number): string {
    const number = typeof input === 'string' ? parseFloat(input) : input;
    const formattedNumber = number.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: false,
    });
    return formattedNumber;
  }

  formatFloats(rate: number | undefined, fixPoint: number = 2): string {
    if (!rate) return '0';

    const formatOptions: [number, string][] = [
      [1000, ''],
      [1000000, 'K'],
      [1000000000, 'M'],
      [1000000000000, 'B'],
    ];

    for (const [divisor, suffix] of formatOptions) {
      if (rate < divisor) {
        if (rate === 0) {
          return '0';
        } else return `${(rate / (divisor / 1000)).toFixed(fixPoint)}${suffix}`;
      }
    }
    return `${rate}`;
  }

  formatIntegers(rate: number | undefined, fixPoint: number = 1): string {
    if (!rate) return '0';

    const formatOptions: [number, string][] = [
      [1000, ''],
      [1000000, 'K'],
      [1000000000, 'M'],
      [1000000000000, 'B'],
    ];

    for (const [divisor, suffix] of formatOptions) {
      if (rate < divisor) {
        if (suffix === '') {
          return `${rate}`;
        } else return `${(rate / (divisor / 1000)).toFixed(fixPoint)}${suffix}`;
      }
    }
    return `${rate}`;
  }

  calcResource(res?: IResource): number {
    if (!res) return 0;

    const hours = this.getDifferenceInHours(new Date(Date.now()), new Date(res.updatedAt));

    const value = Math.min(
      res.maximum,
      Math.round((res.amount + hours * (res.rate - (res.consumption ?? 0))) * 100) / 100
    );

    if (value !== res.amount) {
      res.updatedAt = new Date(Date.now());
    }
    return value;
  }

  getDifferenceInHours(date1: Date, date2: Date): number {
    const diffInMilliseconds = Math.abs(date2.getTime() - date1.getTime());
    const diffInHours = diffInMilliseconds / (1000 * 60 * 60);
    return diffInHours;
  }

  secondsToTimeFormat(seconds: number): string {
    const days = Math.max(Math.floor(seconds / 86400), 0);
    const hours = Math.max(Math.floor((seconds % 86400) / 3600), 0);
    const minutes = Math.max(Math.floor(((seconds % 86400) % 3600) / 60), 0);
    const remainingSeconds = Math.max(Math.floor(((seconds % 86400) % 3600) % 60), 0);

    let timeFormat = '';

    if (days > 0) {
      timeFormat += `${days}day${days > 1 ? 's' : ''}`;
    }

    timeFormat += ` ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds
      .toString()
      .padStart(2, '0')}`;

    return timeFormat.trim();
  }

  convertStringToMapCoordinate(coo: string) {
    const tmp = coo.split(',');
    return { x: +tmp[0], y: +tmp[1] } as IMapCoordinate;
  }

  formatDateToString(_date: Date | string): string {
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
