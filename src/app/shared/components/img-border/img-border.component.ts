import { Component, Input } from '@angular/core';

@Component({
  selector: 'pr-img-border',
  standalone: true,
  imports: [],
  templateUrl: './img-border.component.html',
  styleUrl: './img-border.component.scss',
})
export class ImageBorderComponent {
  @Input() image: string = '';
}
