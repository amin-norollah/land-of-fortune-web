import { Component } from '@angular/core';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { TabMenuModule } from 'primeng/tabmenu';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'pr-tasks',
  standalone: true,
  imports: [TabMenuModule],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss',
  animations: [fadeAnimation],
})
export class TasksComponent {
  activeTab: MenuItem;
  tabs: MenuItem[] = [
    {
      id: "main",
      label: 'Main',
    },
    {
      id: "ref",
      label: 'Referrals',
    },
    {
      id: "special",
      label: 'Special',
    },
  ];

  constructor() {
    this.activeTab = this.tabs[0];
  }

  onActiveTabChange(event: any) {
    this.activeTab = event;
  }
}
