import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

type SplashPhase = 'idle' | 'btn-shrink' | 'ripple' | 'done';

@Component({
  selector: 'app-splash',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './splash.html',
  styleUrl: './splash.css'
})
export class Splash {
  phase: SplashPhase = 'idle';

  constructor(private router: Router) {}

  onBegin(): void {
    if (this.phase !== 'idle') return;

    // Fase 1: boton desaparece, aparece el AI orb loader (800ms)
    this.phase = 'btn-shrink';

    setTimeout(() => {
      // Fase 2: ondas ripple salen del circulo
      this.phase = 'ripple';

      setTimeout(() => {
        // Fase 3: navega al home
        this.phase = 'done';
        this.router.navigate(['/home']);
      }, 2800);
    }, 900);
  }
}
