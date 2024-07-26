import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FixAspectRatioDirective } from './shared/directives/fix-aspect-ratio.directive';
import { InfoDialogComponent } from './shared/dialogs/info-dialog/info-dialog.component';

@Component({
  selector: 'pr-root',
  standalone: true,
  imports: [RouterOutlet, FixAspectRatioDirective, InfoDialogComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'psychoRealm';
  myScreenOrientation = window.screen.orientation;

  constructor() {}

  ngOnInit(): void {
  }

}
