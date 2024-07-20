import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HttpService {
  private apiUrl = 'http://localhost:3000/api/v1';

  constructor(private http: HttpClient) {}

  /**
   * Performs a GET request to the specified endpoint.
   * @param endpoint The API endpoint to make the request to.
   * @returns An Observable that emits the response data.
   */
  get(endpoint: string): Observable<any> {
    const url = `${this.apiUrl}/${endpoint}`;
    return this.http.get(url);
  }

  /**
   * Performs a POST request to the specified endpoint with the provided data.
   * @param endpoint The API endpoint to make the request to.
   * @param data The data to be sent in the request body.
   * @returns An Observable that emits the response data.
   */
  post(endpoint: string, data: any): Observable<any> {
    const url = `${this.apiUrl}/${endpoint}`;
    return this.http.post(url, data);
  }

  /**
   * Performs a PUT request to the specified endpoint with the provided data.
   * @param endpoint The API endpoint to make the request to.
   * @param data The data to be sent in the request body.
   * @returns An Observable that emits the response data.
   */
  put(endpoint: string, data: any): Observable<any> {
    const url = `${this.apiUrl}/${endpoint}`;
    return this.http.put(url, data);
  }

  /**
   * Performs a DELETE request to the specified endpoint.
   * @param endpoint The API endpoint to make the request to.
   * @returns An Observable that emits the response data.
   */
  delete(endpoint: string): Observable<any> {
    const url = `${this.apiUrl}/${endpoint}`;
    return this.http.delete(url);
  }
}
