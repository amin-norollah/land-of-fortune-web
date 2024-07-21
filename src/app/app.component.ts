import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UserService } from './shared/services/user.service';
import { HeaderComponent } from './components/header/header.component';
import { NavComponent } from './components/nav/nav.component';

@Component({
  selector: 'pr-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, NavComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'psychoRealm';

  constructor(private userService: UserService) {
    this.userService.getUser('').subscribe((user) => {
      console.log(user);
      localStorage.setItem('PR_userId', user.id.toString());
      localStorage.setItem('PR_username', user.username.toString());
      localStorage.setItem('PR_coordinate', user.coordinate);
    });
  }
}
