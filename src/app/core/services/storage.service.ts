import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private key = 'rentHubData_v1';

  read(): any {
    const raw = localStorage.getItem(this.key);
    if (!raw) {
      const initial = { users: [], posts: [] };
      localStorage.setItem(this.key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  }

  write(data: any) {
    localStorage.setItem(this.key, JSON.stringify(data));
  }
}
