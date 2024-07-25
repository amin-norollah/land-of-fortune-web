import { TitleCasePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { IUser } from '../../shared/models/user.model';
import { InfoButtonComponent } from '../info-button/info-button.component';
import { UserService } from '../../shared/services/user.service';

@Component({
  selector: 'pr-user-profile',
  standalone: true,
  imports: [TitleCasePipe, InfoButtonComponent],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss',
})
export class UserProfileComponent {
  user: IUser = {
    id: 0,
    name: 'amin',
    image: '',
    prefix: 'overlord',
    telegramId: '',
    username: 'balrug',
    coordinate: '',
    scores: {
      total: 0,
      attack: 0,
      defense: 0,
    },
  };

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.userService.getUser().subscribe((user: IUser) => (this.user = user));
  }
}
