import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { Navbar } from '../../shared/components/navbar/navbar';
import { StorageService } from '../../core/services/storage';
import { ApiService } from '../../core/services/api';
import { Cancion } from '../../core/models/cancion.model';

type ViewMode = 'carousel' | 'list';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './results.html',
  styleUrl: './results.css'
})
export class Results implements OnInit {
  query       = signal('');
  searchMode  = signal('classic');
  viewMode    = signal<ViewMode>('carousel');
  results     = signal<Cancion[]>([]);
  activeIndex = signal(0);
  loading     = signal(true);

  error       = signal('');

  activeCard = computed(() => this.results()[this.activeIndex()] ?? null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private storageService: StorageService,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.query.set(params['q'] ?? '');
      this.searchMode.set(params['mode'] ?? 'classic');
      this.loadResults();
    });
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
  }

  prev(): void {
    if (this.activeIndex() > 0) this.activeIndex.update(i => i - 1);
  }

  next(): void {
    if (this.activeIndex() < this.results().length - 1) this.activeIndex.update(i => i + 1);
  }

  goTo(index: number): void {
    this.activeIndex.set(index);
  }

  getCardClass(index: number): string {
    const diff = index - this.activeIndex();
    if (diff === 0)  return 'card-active';
    if (diff === -1) return 'card-prev';
    if (diff === 1)  return 'card-next';
    if (diff < -1)   return 'card-far-prev';
    return 'card-far-next';
  }

  onPlay(cancion: Cancion): void {
    this.storageService.addToHistory(cancion);
    this.router.navigate(['/player', cancion.id], {
      queryParams: {
        excluir: this.results().map(c => c.id).join(','),
        mode: this.searchMode()
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  goToVoiceSearch(): void {
    this.router.navigate(['/voice-search']);
  }

  onNewSearch(event: Event): void {
    const input = (event.target as HTMLInputElement).value.trim();
    if (!input) return;
    this.router.navigate(['/results'], {
      queryParams: { q: input, mode: this.searchMode() }
    });
  }

  private touchStartX = 0;

  onTouchStart(e: TouchEvent): void {
    this.touchStartX = e.touches[0].clientX;
  }

  onTouchEnd(e: TouchEvent): void {
    const diff = this.touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? this.next() : this.prev();
  }

  private loadResults(): void {
    this.loading.set(true);
    this.error.set('');
    this.activeIndex.set(0);
    const query = this.query();

    // Si la query llega vacía, vuelve al home
    if (!query.trim()) {
      this.router.navigate(['/home']);
      return;
    }

    const obs = this.searchMode() === 'ai'
      ? this.apiService.searchAi(query)
      : this.apiService.search(query);

    obs.pipe(
      catchError(() => {
        this.error.set('No se pudo conectar con el servidor. Intenta de nuevo.');
        return of([]);
      })
    ).subscribe(results => {
      this.results.set(results);
      this.loading.set(false);
    });
  }
}
