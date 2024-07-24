import { TitleCasePipe } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'pr-internal-error-message',
  standalone: true,
  imports: [TitleCasePipe],
  templateUrl: './internal-error-message.component.html',
  styleUrl: './internal-error-message.component.scss',
})
export class InternalErrorMessageComponent {
  @Input() title: string = '';
}
