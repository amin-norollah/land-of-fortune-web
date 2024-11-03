import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../../shared/dialogs/base-dialog/base-dialog.component';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';
import { DialogButtonComponent } from '../../shared/components/dialog-button/dialog-button.component';
import { TranslateModule } from '@ngx-translate/core';
import { BorderButtonComponent } from '../../shared/components/border-button/border-button.component';
import { ResourceService } from '../../shared/services/resource.service';

interface IAvatarData {
  id: number;
  code: string;
  type: 'men' | 'women';
  image: string;
}

@Component({
  selector: 'pr-avatar',
  standalone: true,
  imports: [BaseDialogComponent, BorderButtonComponent, DialogButtonComponent, TranslateModule],
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.scss',
  animations: [fadeAnimation],
})
export class AvatarComponent implements AfterViewInit {
  @Input() imageFormat: 'jpg' | 'png' = 'jpg';
  @Input() imageCode: string = '';
  @Input() imageWidth: string = '70px';
  @Input() needCoins: boolean = false;
  @Input() hasEditIcon = false;
  @Input() editAnimationTime: number = 4000;
  @Output() selectedAvatar = new EventEmitter<string>();

  dialogVisible = false;
  editIconVisible = false;

  //avatars
  selectedToView: string = '';
  selectedAvatarId = 1;
  avatars: IAvatarData[] = [];

  //enoughCoins
  enoughCoins = false;

  constructor(
    private cdr: ChangeDetectorRef,
    private resourceService: ResourceService
  ) {
    const men = new Array(19).fill({}).map((_, i) => {
      const index = i + 1;
      return {
        id: index,
        code: 'm-' + index,
        type: 'men',
        image: 'assets/avatars/jpg/medium/m-' + index + '.jpg',
      } as IAvatarData;
    });
    const women = new Array(19).fill({}).map((_, i) => {
      const index = i + 1;
      return {
        id: index + 19,
        code: 'w-' + index,
        type: 'women',
        image: 'assets/avatars/jpg/medium/w-' + index + '.jpg',
      } as IAvatarData;
    });

    this.avatars = [...men, ...women];

    this.selectedToView = this.avatars[0].image.replace('medium', 'high');

    //check coins
    effect(() => {
      this.enoughCoins = (this.resourceService.coinSignal()?.amount || 0) >= 5000;
    });
  }

  ngAfterViewInit(): void {
    if (this.hasEditIcon) {
      setTimeout(() => {
        this.editIconVisible = true;
        setTimeout(() => {
          this.editIconVisible = false;
        }, this.editAnimationTime);
      }, 1500);
    }
    this.selectedAvatarId = this.avatars.find((x) => x.code === this.imageCode)?.id || 1;

    this.cdr.detectChanges();
  }

  /**
   *
   */
  openSelectAvatar() {
    this.dialogVisible = true;
  }

  /**
   *
   */
  selectAvatar(id: number) {
    this.selectedAvatarId = id;
    this.selectedToView = this.avatars.find((x) => x.id === id)!.image.replace('medium', 'high');
  }

  /**
   *
   */
  applyAvatar() {
    const avatar = this.avatars.find((x) => x.id === this.selectedAvatarId);
    if (avatar) {
      this.selectedAvatar.emit(avatar?.code);
      this.imageCode = avatar.code;
      this.dialogVisible = false;
    }
  }
}
