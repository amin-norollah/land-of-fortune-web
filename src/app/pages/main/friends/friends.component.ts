import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessagesModule } from 'primeng/messages';
import { IFriends } from '../../../shared/models/friends.model';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { InfoButtonComponent } from '../../../shared/components/info-button/info-button.component';

@Component({
  selector: 'pr-friends',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InfoButtonComponent, InputTextModule, MessagesModule, DecimalPipe],
  templateUrl: './friends.component.html',
  styleUrl: './friends.component.scss',
  animations: [fadeAnimation],
})
export class FriendsComponent {
  invitationLink: string = 'https://t.me/psycho_realm?referral=ab359d91c51003bf';
  showInvitationMsg: boolean = false;

  friends: IFriends[] = [
    {
      id: 'sdf',
      name: 'amin',
      level: 1,
      reward: 10.3,
    },
    {
      id: 'sdf',
      name: 'ali',
      level: 2,
      reward: 50.01,
    },
    {
      id: 'sdf',
      name: 'mohammad hossein',
      level: 13,
      reward: 80.12,
    },
  ];

  constructor() {
     this.friends = [...this.friends, ...this.friends, ...this.friends, ...this.friends, ...this.friends, ...this.friends];
  }

  copyInviteLink() {
    navigator.clipboard
      .writeText(this.invitationLink)
      .then(() => {
        this.showInvitationMsg = true;
        setTimeout(() => {
          this.showInvitationMsg = false;
        }, 10000);
      })
      .catch((error) => {
        console.error('Failed to copy text: ', error);
      });
  }

  onShared() {}
  onInvite() {}
}
