import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, effect } from '@angular/core';
import { IUserConfigResponse, UserService } from '../../shared/services/user.service';
import { StorageMap } from '@ngx-pwa/local-storage';
import { InfoButtonComponent } from '../../shared/components/info-button/info-button.component';
import { IUSerData, IUserConfig, IUserScores } from '../../shared/models/user.model';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-user-profile',
  standalone: true,
  imports: [TitleCasePipe, InfoButtonComponent, DecimalPipe, TranslateModule],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss',
})
export class UserProfileComponent {
  // data?: IUserConfigResponse;

  userSignal: IUSerData | null = null;
  scoresSignal: IUserScores | null = null;
  configSignal: IUserConfig | null = null;

  constructor(private userService: UserService, private storage: StorageMap) {
    //signals
    effect(() => {
      this.userSignal = this.userService.userSignal();
      this.scoresSignal = this.userService.scoresSignal();
      this.configSignal = this.userService.configSignal();
    });
  }

  ngOnInit(): void {
    //call to ensure at least one component fetch config for signal process
    this.userService.getUserConfig().subscribe(() => {});
  }

  getRank() {
    const rank = this.scoresSignal?.rank || 100000;
    return rank >= 10000 ? '+100,000' : rank;
  }

  getTotal() {
    if (this.scoresSignal && this.scoresSignal.defense)
      return (this.scoresSignal.attack / this.scoresSignal.defense) * 100;
    else return 0;
  }
}
