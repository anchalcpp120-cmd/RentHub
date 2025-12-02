import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { v4 as uuid } from 'uuid';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser$ = new BehaviorSubject<User | null>(null);

  constructor(private storage: StorageService) {
    const data = this.storage.read();
    const uid = localStorage.getItem('rentHubLogged');
    if (uid) {
      const u = (data.users || []).find((x: User) => x.id === uid);
      if (u) this.currentUser$.next(u);
    }
  }

  getCurrentUser(): Observable<User | null> {
    return this.currentUser$.asObservable();
  }

  loginUser(email: string, password: string): Observable<User | null> {
    const data = this.storage.read();
    const user = (data.users || []).find((u: User) => u.email === email && u.password === password);
    if (user) {
      localStorage.setItem('rentHubLogged', user.id);
      this.currentUser$.next(user);
      return of(user);
    }
    return of(null);
  }

  registerUser(name: string, email: string, password: string): Observable<User> {
    const data = this.storage.read();
    const exists = (data.users || []).find((u: User) => u.email === email);
    if (exists) throw new Error('Email already used'); // simple error
    const newUser: User = { id: uuid(), name, email, password };
    data.users.push(newUser);
    this.storage.write(data);
    localStorage.setItem('rentHubLogged', newUser.id);
    this.currentUser$.next(newUser);
    return of(newUser);
  }

  logout() {
    localStorage.removeItem('rentHubLogged');
    this.currentUser$.next(null);
  }
}
