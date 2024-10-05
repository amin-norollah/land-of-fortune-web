import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IResponse } from '../models/response.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  constructor(private http: HttpClient) {}

  /**
   * Performs a GET request to the specified endpoint.
   * @param endpoint The API endpoint to make the request to.
   * @returns An Observable that emits the response data.
   */
  get(endpoint: string): Observable<IResponse<any>> {
    const url = `${environment.apiUrl}/${endpoint}`;
    return this.http.get<IResponse<any>>(url);
  }

  /**
   * Performs a POST request to the specified endpoint with the provided data.
   * @param endpoint The API endpoint to make the request to.
   * @param data The data to be sent in the request body.
   * @returns An Observable that emits the response data.
   */
  post(endpoint: string, data: any): Observable<IResponse<any>> {
    const url = `${environment.apiUrl}/${endpoint}`;
    return this.http.post<IResponse<any>>(url, data);
  }

  /**
   * Performs a PUT request to the specified endpoint with the provided data.
   * @param endpoint The API endpoint to make the request to.
   * @param data The data to be sent in the request body.
   * @returns An Observable that emits the response data.
   */
  put(endpoint: string, data: any): Observable<IResponse<any>> {
    const url = `${environment.apiUrl}/${endpoint}`;
    return this.http.put<IResponse<any>>(url, data);
  }

  /**
   * Performs a DELETE request to the specified endpoint.
   * @param endpoint The API endpoint to make the request to.
   * @returns An Observable that emits the response data.
   */
  delete(endpoint: string): Observable<IResponse<any>> {
    const url = `${environment.apiUrl}/${endpoint}`;
    return this.http.delete<IResponse<any>>(url);
  }
}
