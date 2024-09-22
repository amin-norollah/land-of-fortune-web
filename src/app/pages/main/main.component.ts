import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavComponent } from '../../components/nav/nav.component';
import { HeaderComponent } from '../../components/header/header.component';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';
import { MenuDialogComponent } from '../../shared/dialogs/menu-dialog/menu-dialog.component';

@Component({
  selector: 'pr-main',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, NavComponent, MenuDialogComponent],
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss',
  animations: [fadeAnimation],
})
export class MainComponent {
  menuVisible: boolean = false;

  onGestureChange(event: any) {
    //check if the event is a pinch gesture and  revent the default behavior
    if (event.type === 'pinch') event.preventDefault();

    console.log(event.type);
  }
}
