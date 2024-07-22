import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GeneralService {
  constructor() {}

  fixValue(input: number | string) {
    return Math.round(+input * 10000) / 10000;
  }

  formatNumber(input: number | string, digits: number, decimals: number): string {
    const formattedNumber = (+input).toFixed(decimals).slice(0, -decimals + digits);

    return formattedNumber;
  }
}
