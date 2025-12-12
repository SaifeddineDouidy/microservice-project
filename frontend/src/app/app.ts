import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  template: `
    @if (authService.isLoggedIn) {
      <nav class="navbar">
        <div class="nav-brand">🛒 Micro-Achat</div>
        <div class="nav-user">
          <span>Bienvenue, {{ authService.userName }}</span>
          <button class="logout-btn" (click)="logout()">Déconnexion</button>
        </div>
      </nav>
    }
    <router-outlet></router-outlet>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 2rem;
      background: rgba(26, 26, 46, 0.95);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    
    .nav-brand {
      color: white;
      font-size: 1.2rem;
      font-weight: 600;
    }
    
    .nav-user {
      display: flex;
      align-items: center;
      gap: 1rem;
      color: rgba(255, 255, 255, 0.8);
    }
    
    .logout-btn {
      background: rgba(255, 255, 255, 0.1);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.2);
      padding: 0.5rem 1rem;
      border-radius: 8px;
      cursor: pointer;
      transition: background 0.2s;
    }
    
    .logout-btn:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  `]
})
export class App implements OnInit {
  authService = inject(AuthService);

  ngOnInit(): void {
    // Auth service is initialized in its constructor
  }

  logout(): void {
    this.authService.logout();
  }
}
