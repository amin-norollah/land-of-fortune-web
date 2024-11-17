import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'compactNumber',
  standalone: true,
})
export class CompactNumberPipe implements PipeTransform {
  transform(value: number, fractionDigits: number = 2): string {
    if (value < 100000) {
      return value.toFixed(fractionDigits).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    } else if (value < 1000000) {
      return `${(value / 1000).toFixed(fractionDigits)} K`;
    } else if (value < 1000000000) {
      return `${(value / 1000000).toFixed(fractionDigits)} M`;
    } else {
      return `${(value / 1000000000).toFixed(fractionDigits)} B`;
    }
  }
}
