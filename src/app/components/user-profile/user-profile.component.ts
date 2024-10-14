import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, effect } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { StorageMap } from '@ngx-pwa/local-storage';
import { InfoButtonComponent } from '../../shared/components/info-button/info-button.component';
import { IUserConfig } from '../../shared/models/user.model';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-user-profile',
  standalone: true,
  imports: [TitleCasePipe, InfoButtonComponent, DecimalPipe, TranslateModule],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss',
})
export class UserProfileComponent {
  configSignal?: IUserConfig;

  constructor(
    private userService: UserService,
    private storage: StorageMap
  ) {
    //signals
    effect(() => {
      this.configSignal = this.userService.configSignal();
    });
  }

  ngOnInit(): void {
    //call to ensure at least one component fetch config for signal process
    this.userService.getUserConfig().subscribe(() => {});
  }

  getRank() {
    const rank = this.configSignal?.scores.rank || 100000;
    return rank >= 10000 ? '+100,000' : rank;
  }

  getScore(mode: 'attack' | 'defense' | 'total') {
    switch (mode) {
      case 'attack':
        return (this.configSignal?.scores?.attack || 0) * 100;
      case 'defense':
        return (this.configSignal?.scores?.defense || 0) * 100;
      case 'total':
        if (this.configSignal && this.configSignal.scores) {
          if (this.configSignal.scores.defense)
            return (this.configSignal.scores.attack / this.configSignal.scores.defense) * 100;
          else return this.configSignal.scores.attack * 100;
        } else return 0;
    }
  }
}
