import { Component } from '@angular/core';
import { MapElementComponent } from '../../components/map/map-element.component';
import { IMapCoordinate } from '../../shared/models/map.model';
import { Router } from '@angular/router';
import { SpinnerComponent } from '../../components/spinner/spinner.component';

@Component({
  selector: 'pr-map',
  standalone: true,
  imports: [MapElementComponent, SpinnerComponent],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss',
})
export class MapComponent {
  targetCoordinate: IMapCoordinate | null = null;

  constructor(private router: Router) {}

  ngOnInit() {
    this.targetCoordinate = null;

    //user location
    const temp = localStorage.getItem('PR_coordinate')?.split(',');
    setTimeout(() => {
      if (temp) this.targetCoordinate = { x: +temp[0], y: +temp[1] };
      else this.router.navigate(['login']);
    }, 3000);
  }
}
