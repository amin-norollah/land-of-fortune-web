import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'pr-hexagon',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hexagon.component.html',
  styleUrl: './hexagon.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class HexagonComponent {
  private _extra: string | undefined;
  @Input()
  set extra(value: string | undefined) {
    this._extra = value;
    if (value) {
      const decode = value.split(',');

      //rotate
      this.rotate = this.getRotate(decode);

      //village
      const { enable, level, name } = this.getVillageName(decode);
      if (enable) {
        this.village.exist = enable;
        this.village.level = level;
        this.village.name = name;
        this.image = `vi-l${level}`;
      }
    }
  }
  @Input() image: string = 'se0';
  @Output() click = new EventEmitter();

  rotate: number = 0;
  village: {
    exist: boolean;
    level: string;
    name: string;
  } = {
    exist: false,
    level: '1',
    name: '',
  };

  constructor() {}

  oneClick(event: Event) {
    event.stopPropagation();
    this.click.emit();
  }

  getRotate(item: string[]) {
    const rotate = item.find((x) => x.includes('r'))?.slice(1, 2);
    return rotate ? +rotate : 0;
  }

  getVillageName(item: string[]) {
    const name = item.find((x) => x.includes('v'))?.split('-');

    if (!name) {
      return {
        enable: false,
        level: '',
        name: '',
      };
    }
    return {
      enable: true,
      level: name[1],
      name: name[2],
    };
  }
}
