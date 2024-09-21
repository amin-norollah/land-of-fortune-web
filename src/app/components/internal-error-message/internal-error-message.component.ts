import { TitleCasePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'pr-internal-error-message',
  standalone: true,
  imports: [TitleCasePipe],
  templateUrl: './internal-error-message.component.html',
  styleUrl: './internal-error-message.component.scss',
})
export class InternalErrorMessageComponent {
  @Input() titleKey: string = '';

  title: string = '';
  description: string = '';

  constructor(private translateService: TranslateService) {}

  ngOnInit(): void {
    const tmp = this.translateService.instant(this.titleKey);
    this.title = this.translateService.instant('internal-errors.title').replace('${1}', tmp);
    this.description = this.translateService.instant('internal-errors.description').replace('${1}', tmp);
  }
}
