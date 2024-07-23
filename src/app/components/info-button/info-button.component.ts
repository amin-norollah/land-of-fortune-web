import { Component, EventEmitter, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'pr-info-button',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './info-button.component.html',
  styleUrl: './info-button.component.scss'
})
export class InfoButtonComponent {
@Output() click = new EventEmitter<void>();


onClicked(){
  this.click.emit();
}
}
