import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MapElementComponent } from '../../../components/map/map-element.component';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';
import { IMapCoordinate } from '../../../shared/models/map.model';
import { VillageComponent } from '../../../components/village/village.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'pr-world',
  standalone: true,
  imports: [CommonModule, MapElementComponent, SpinnerComponent, VillageComponent],
  templateUrl: './world.component.html',
  styleUrl: './world.component.scss',
})
export class WorldComponent {
  isLoading: boolean = true;
  mode: 'village' | 'map' | 'alliance' = 'village';

  targetCoordinate: IMapCoordinate | null = null;

  constructor(private router: Router) {}

  ngOnInit() {
    this.targetCoordinate = null;

    //user location
    const temp = localStorage.getItem('PR_coordinate')?.split(',');
    setTimeout(() => {
      //TODO:
      // if (temp) this.targetCoordinate = { x: +temp[0], y: +temp[1] };
      // else this.router.navigate(['login']);

      this.isLoading = false;
    }, 300);
  }
}
