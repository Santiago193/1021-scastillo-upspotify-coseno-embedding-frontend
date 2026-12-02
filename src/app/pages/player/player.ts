import { Component, OnInit, OnDestroy, signal, computed, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { Navbar } from '../../shared/components/navbar/navbar';
import { StorageService } from '../../core/services/storage';
import { ApiService } from '../../core/services/api';
import { Cancion, CancionCompleta } from '../../core/models/cancion.model';

// Tipos de la YouTube IFrame API
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

@Component({
  selector: 'app-player',
  standalone: true,
  imports: [CommonModule, Navbar],
  templateUrl: './player.html',
  styleUrl: './player.css'
})
export class Player implements OnInit, OnDestroy {
  cancion         = signal<CancionCompleta | null>(null);
  recommendations = signal<Cancion[]>([]);
  loading         = signal(true);
  showLyrics      = signal(true);
  isPlaying       = signal(false);
  currentTime     = signal(0);
  duration        = signal(0);

  get progress(): number {
    const d = this.duration();
    return d > 0 ? (this.currentTime() / d) * 100 : 0;
  }

  formatTime(secs: number): string {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  songId     = '';
  excluirIds: string[] = [];
  searchMode = 'classic';

  private ytPlayer: any = null;
  private progressInterval: any = null;

  lyricsLines = computed(() => {
    const letra = this.cancion()?.letra ?? '';
    return letra.split('\n');
  });

  getPortada(): string {
    const c = this.cancion();
    if (!c) return '';
    if (c.portada) return c.portada;
    return `https://img.youtube.com/vi/${c.youtube_id}/hqdefault.jpg`;
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private storageService: StorageService,
    private apiService: ApiService,
    private ngZone: NgZone,
    private titleService: Title
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.songId = params['id'];
      this.route.queryParams.subscribe(qp => {
        this.excluirIds = (qp['excluir'] ?? '').split(',').filter(Boolean);
        this.searchMode = qp['mode'] ?? 'classic';
        this.loadSong();
      });
    });
  }

  ngOnDestroy(): void {
    this.destroyPlayer();
  }

  seek(event: MouseEvent): void {
    if (!this.ytPlayer) return;
    const bar = event.currentTarget as HTMLElement;
    const rect = bar.getBoundingClientRect();
    const pct  = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    this.ytPlayer.seekTo(pct * this.duration(), true);
  }

  togglePlay(): void {
    if (!this.ytPlayer) return;
    if (this.isPlaying()) {
      this.ytPlayer.pauseVideo();
    } else {
      this.ytPlayer.playVideo();
    }
  }

  skipPrev(): void {
    if (!this.ytPlayer) return;
    this.ytPlayer.seekTo(0, true);
  }

  skipNext(): void {
    // Navega a la primera recomendacion
    const recs = this.recommendations();
    if (recs.length > 0) this.onPlayRecommendation(recs[0]);
  }

  toggleLyrics(): void {
    this.showLyrics.update(v => !v);
  }

  onPlayRecommendation(cancion: Cancion): void {
    this.destroyPlayer();
    this.storageService.addToHistory(cancion);
    // Acumula excluir: lo que ya habia + la cancion actual
    const nuevoExcluir = [...this.excluirIds, this.songId]
      .filter((id, i, arr) => arr.indexOf(id) === i); // sin duplicados
    this.router.navigate(['/player', cancion.id], {
      queryParams: {
        excluir: nuevoExcluir.join(','),
        mode: this.searchMode
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/results'], {
      queryParams: { mode: this.searchMode }
    });
  }

  private loadSong(): void {
    this.loading.set(true);
    this.apiService.getSong(this.songId).subscribe(song => {
      this.cancion.set(song);
      this.storageService.addToHistory(song);

      const recommendObs = this.searchMode === 'ai'
        ? this.apiService.recommendAi(this.songId, this.excluirIds)
        : this.apiService.recommend(this.songId, this.excluirIds);

      recommendObs.subscribe(recs => {
        this.recommendations.set(recs);
        this.loading.set(false);
        // Actualiza el titulo del navegador con la cancion
        this.titleService.setTitle(`${song.titulo} — ${song.artista} | UPSpotify`);
        setTimeout(() => this.initYouTubePlayer(song.youtube_id), 300);
      });
    });
  }

  private initYouTubePlayer(videoId: string): void {
    if (window.YT && window.YT.Player) {
      this.createPlayer(videoId);
    } else {
      // Carga el script si no está cargado
      if (!document.getElementById('yt-api-script')) {
        const tag = document.createElement('script');
        tag.id  = 'yt-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
      window.onYouTubeIframeAPIReady = () => {
        this.ngZone.run(() => this.createPlayer(videoId));
      };
    }
  }

  private createPlayer(videoId: string): void {
    this.ytPlayer = new window.YT.Player('yt-player-container', {
      videoId,
      playerVars: {
        autoplay: 1,
        controls: 0,       // sin controles de YouTube
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
        iv_load_policy: 3,
      },
      events: {
        onReady: (e: any) => {
          e.target.playVideo();
          this.ngZone.run(() => {
            this.isPlaying.set(true);
            this.duration.set(e.target.getDuration());
          });
          // Intervalo para actualizar progreso cada segundo
          this.progressInterval = setInterval(() => {
            if (!this.ytPlayer) return;
            this.ngZone.run(() => {
              this.currentTime.set(this.ytPlayer.getCurrentTime() || 0);
              this.duration.set(this.ytPlayer.getDuration() || 0);
            });
          }, 500);
        },
        onStateChange: (e: any) => {
          this.ngZone.run(() => {
            // 1 = playing, 2 = paused
            this.isPlaying.set(e.data === 1);
          });
        }
      }
    });
  }

  private destroyPlayer(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
    if (this.ytPlayer) {
      try { this.ytPlayer.destroy(); } catch {}
      this.ytPlayer = null;
    }
  }
}
