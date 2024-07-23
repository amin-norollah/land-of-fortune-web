import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'pr-login',
  standalone: true,
  imports: [],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  constructor(private router: Router) {}

  goTo() {
    this.router.navigate(['main/overview']);
  }
}
