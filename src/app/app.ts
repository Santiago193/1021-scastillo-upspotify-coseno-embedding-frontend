import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  template: `
    <!-- Barra de progreso de navegacion -->
    <div class="nav-progress-bar" [class.active]="navigating()">
      <div class="nav-progress-fill"></div>
    </div>

    <!-- Overlay de fade entre paginas -->
    <div class="page-transition-overlay" [class.fading]="fading()"></div>

    <router-outlet />
  `,
  styles: [`
    :host { display: block; height: 100%; }

    /* Barra de progreso superior tipo YouTube */
    .nav-progress-bar {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 3px;
      z-index: 9999;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .nav-progress-bar.active {
      opacity: 1;
    }

    .nav-progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #B026FF, #D426FF, #B026FF);
      background-size: 200% 100%;
      border-radius: 0 2px 2px 0;
      box-shadow: 0 0 10px rgba(176, 38, 255, 0.8);
      animation: none;
    }

    .nav-progress-bar.active .nav-progress-fill {
      animation: progress-advance 0.8s ease forwards, shimmer 1.2s linear infinite;
    }

    @keyframes progress-advance {
      0%   { width: 0%; }
      30%  { width: 40%; }
      60%  { width: 70%; }
      100% { width: 90%; }
    }

    @keyframes shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* Overlay fade entre paginas */
    .page-transition-overlay {
      position: fixed;
      inset: 0;
      background: #0A0A0A;
      z-index: 9998;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.15s ease;
    }

    .page-transition-overlay.fading {
      opacity: 0.5;
    }
  `]
})
export class App implements OnInit {
  navigating = signal(false);
  fading     = signal(false);

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.fading.set(true);
        this.navigating.set(true);
      }
      if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Termina la barra y quita el fade
        setTimeout(() => {
          this.navigating.set(false);
          this.fading.set(false);
        }, 150);
      }
    });
  }
}
