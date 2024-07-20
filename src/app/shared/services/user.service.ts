import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, map } from 'rxjs';
import { IUser } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  constructor(private httpService: HttpService) {}

  getUser(id: string): Observable<IUser> {
    return this.httpService.get(`user`).pipe(map((result) => result.data));
  }
}
