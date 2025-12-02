import { Component } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class NavbarComponent {
  currentUserName = '';

  constructor(private auth: AuthService, private router: Router) {
    this.auth.getCurrentUser().subscribe(u => this.currentUserName = u ? u.name : '');
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
