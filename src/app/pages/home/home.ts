import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Navbar } from '../../shared/components/navbar/navbar';
import { SongCard } from '../../shared/components/song-card/song-card';
import { StorageService } from '../../core/services/storage';
import { ApiService } from '../../core/services/api';
import { Cancion } from '../../core/models/cancion.model';

type SearchMode = 'classic' | 'ai';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar, SongCard],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  query = '';
  searchMode = signal<SearchMode>('classic');
  popularSongs = signal<Cancion[]>([]);
  recommendedSongs = signal<Cancion[]>([]);
  hasHistory = signal(false);

  constructor(
    private router: Router,
    private storageService: StorageService,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.hasHistory.set(this.storageService.hasHistory());
    this.loadPopular();
    if (this.hasHistory()) {
      this.loadRecommended();
    }
  }

  setSearchMode(mode: SearchMode): void {
    this.searchMode.set(mode);
  }

  onSearch(): void {
    if (!this.query.trim()) return;
    this.router.navigate(['/results'], {
      queryParams: { q: this.query.trim(), mode: this.searchMode() }
    });
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter') this.onSearch();
  }

  goToVoiceSearch(): void {
    this.router.navigate(['/voice-search'], {
      queryParams: { mode: this.searchMode() }
    });
  }

  onPlaySong(cancion: Cancion): void {
    this.storageService.addToHistory(cancion);
    this.router.navigate(['/player', cancion.id]);
  }

  private loadPopular(): void {
    this.apiService.getPopular().subscribe(songs => {
      this.popularSongs.set(songs);
    });
  }

  private loadRecommended(): void {
    const ids = this.storageService.getHistoryIds();
    this.apiService.recommendHistory(ids).subscribe(songs => {
      this.recommendedSongs.set(songs);
    });
  }
}
