import { Injectable, WritableSignal, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

declare const google: any;

@Injectable({
  providedIn: 'root',
})
export class GoogleAuthService {
  googleTokenSignal: WritableSignal<any> = signal(null);
  user: WritableSignal<any> = signal(null);

  constructor() {
    this.initializeGoogleAuth();
  }

  /**
   *
   */
  private initializeGoogleAuth() {
    window.onload = () => {
      // Initialize the Google Auth library
      google.accounts.id.initialize({
        client_id: environment.googleClientId,
        callback: (response: any) => this.handleCredentialResponse(response),
      });
    };
  }

  /**
   *
   */
  private handleCredentialResponse(response: any) {
    const userData = this.decodeJwtResponse(response.credential);
    this.googleTokenSignal.set(response.credential);
    this.user.set(userData);
  }

  /**
   *
   */
  private decodeJwtResponse(token: string) {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  }

  /**
   *
   */
  signIn() {
    google.accounts.id.prompt(); // Opens the Google sign-in prompt
  }

  /**
   *
   */
  signOut() {
    google.accounts.id.disableAutoSelect();
    this.googleTokenSignal.set(null);
    this.user.set(null);
  }
}
