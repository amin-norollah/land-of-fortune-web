import { Component } from '@angular/core';
import { MapElementComponent } from '../../../components/map/map-element.component';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';
import { IMapCoordinate } from '../../../shared/models/map.model';
import { VillageComponent } from '../../../components/village/village.component';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../shared/services/user.service';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';

@Component({
  selector: 'pr-world',
  standalone: true,
  imports: [CommonModule, MapElementComponent, SpinnerComponent, VillageComponent],
  templateUrl: './world.component.html',
  styleUrl: './world.component.scss',
  animations: [fadeAnimation],
})
export class WorldComponent {
  isLoading: boolean = true;
  mode: 'village' | 'map' | 'alliance' = 'village';

  targetCoordinate: IMapCoordinate | null = null;

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.targetCoordinate = null;

    //user location
    this.userService.getUserConfig().subscribe((user) => {
      //todo:
      // const temp = user.coordinate.split(',');
      // this.targetCoordinate = { x: +temp[0], y: +temp[1] };
    });
  }
}
``