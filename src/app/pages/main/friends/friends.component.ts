import { Component, effect } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessagesModule } from 'primeng/messages';
import { IFriends } from '../../../shared/models/friends.model';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { InfoButtonComponent } from '../../../shared/components/info-button/info-button.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FriendsService } from '../../../shared/services/friends.service';
import { GeneralService } from '../../../shared/services/general.service';

@Component({
  selector: 'pr-friends',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TranslateModule,
    InfoButtonComponent,
    InputTextModule,
    MessagesModule,
    DecimalPipe,
  ],
  templateUrl: './friends.component.html',
  styleUrl: './friends.component.scss',
  animations: [fadeAnimation],
})
export class FriendsComponent {
  invitationLink: string = 'https://t.me/psycho_realm?referral=ab359d91c51003bf';
  showInvitationMsg: boolean = false;

  friends: IFriends[] = [];
  rewards: number = 0;

  constructor(
    protected generalService: GeneralService,
    private translateService: TranslateService,
    private friendsService: FriendsService
  ) {
    effect(() => {
      this.friends = this.friendsService.friendsSignal();
      this.rewards = this.friends.reduce((total, x) => total + x.rate, 0);
    });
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

  getFriendsInvitationMessage(): string {
    if (this.friends.length > 0) {
      return this.translateService.instant('page.friends.friends');
    } else {
      return '';
    }
  }
}
