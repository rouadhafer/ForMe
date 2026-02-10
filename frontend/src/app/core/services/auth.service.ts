import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';

export interface AuthResponse { token: string; }

type JwtPayload = {
  roles?: string[];
  uid?: number;
  sub?: string;
  exp?: number;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'forme_token';
  private loggedInSubject = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this.loggedInSubject.asObservable();

  private apiUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  register(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    profession?: string;
    partnerId?: number | null;
    partnerCode?: string | null;
  }) {
    return this.http.post<void>(`${this.apiUrl}/auth/register`, payload);
  }

  login(payload: { email: string; password: string }) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, payload).pipe(
      tap(res => {
        localStorage.setItem(this.TOKEN_KEY, res.token);
        this.loggedInSubject.next(true);
        
        // Debug: log the decoded token to check roles
        console.log('Decoded token:', this.decodeToken());
      })
    );
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    this.loggedInSubject.next(false);
  }

  getToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAdmin(): boolean {
    const payload = this.decodeToken();
    console.log('Checking admin - payload:', payload); // Debug log
    
    if (!payload || !payload.roles) {
      console.log('No payload or roles found');
      return false;
    }
    
    const roles = payload.roles;
    console.log('User roles:', roles); // Debug log
    
    const isAdmin = roles.includes('ROLE_ADMIN') || roles.includes('ROLE_SUPER_ADMIN');
    console.log('Is admin?', isAdmin); // Debug log
    
    return isAdmin;
  }

  private decodeToken(): JwtPayload | null {
    const token = this.getToken();
    if (!token) {
      console.log('No token found');
      return null;
    }

    const parts = token.split('.');
    if (parts.length !== 3) {
      console.log('Invalid token format');
      return null;
    }

    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
      );
      const decoded = JSON.parse(json);
      console.log('Decoded JWT:', decoded); // Debug log
      return decoded;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  private hasToken() {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }
}