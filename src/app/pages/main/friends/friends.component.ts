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
import { UserService } from '../../../shared/services/user.service';
import { DialogButtonComponent } from '../../../shared/components/dialog-button/dialog-button.component';
import { environment } from '../../../../environments/environment';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';
import { ResourceService } from '../../../shared/services/resource.service';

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
    DialogButtonComponent,
    SpinnerComponent,
  ],
  templateUrl: './friends.component.html',
  styleUrl: './friends.component.scss',
  animations: [fadeAnimation],
})
export class FriendsComponent {
  isLoading = true;
  invitationLink: string = '';
  showInvitationMsg: boolean = false;

  friends: IFriends[] = [];
  rewards: number = 0;

  constructor(
    protected generalService: GeneralService,
    private translateService: TranslateService,
    private friendsService: FriendsService,
    private userService: UserService,
    private resourceService: ResourceService
  ) {
    effect(() => {
      this.friends = this.friendsService.friendsSignal();
      this.rewards = this.friends.reduce((total, x) => total + x.rate, 0);

      //create referral code
      const userConfigId = this.userService.configSignal()?.id;
      if (userConfigId) {
        const paramValue = (userConfigId + 18580).toString();
        this.invitationLink = environment.telUrl + '?startapp=' + paramValue;
      }
    });
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.friendsService.getFriends().subscribe(() => {
      this.resourceService.getCoins(false).subscribe(() => {});
      this.isLoading = false;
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

  onShared() {
    if (navigator.share) {
      navigator
        .share({
          title: 'Land of Fortune',
          text: 'Join the Land of Fortune community today and start building your virtual empire!',
          url: this.invitationLink,
        })
        .then(() => console.log('Successful share'))
        .catch((error) => console.error('Error sharing:', error));
    } else {
      alert('Sharing not supported in your browser');
    }
  }

  onInvite() {
    const url = encodeURIComponent(this.invitationLink);
    const text = encodeURIComponent('Join the Land of Fortune community today and start building your virtual empire!');
    const telegramUrl = `https://t.me/share/url?url=${url}&text=${text}`;

    window.open(telegramUrl, '_blank');
  }

  getFriendsInvitationMessage(): string {
    if (this.friends.length > 0) {
      return this.translateService.instant('page.friends.friends');
    } else {
      return '';
    }
  }
}
