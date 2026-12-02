import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Cancion } from '../../../core/models/cancion.model';

@Component({
  selector: 'app-song-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './song-card.html',
  styleUrl: './song-card.css'
})
export class SongCard {
  @Input() cancion!: Cancion;
  @Input() variant: 'default' | 'compact' | 'horizontal' = 'default';
  @Output() play = new EventEmitter<Cancion>();

  onPlay(): void {
    this.play.emit(this.cancion);
  }

  getSimilitudPercent(): string {
    if (this.cancion.similitud === undefined || this.cancion.similitud === null) return '';
    return (this.cancion.similitud * 100).toFixed(0) + '%';
  }

  getPortada(): string {
    if (this.cancion.portada) return this.cancion.portada;
    return `https://img.youtube.com/vi/${this.cancion.youtube_id}/mqdefault.jpg`;
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    // Intenta con hqdefault si mqdefault falla, luego pone placeholder SVG
    if (img.src.includes('mqdefault')) {
      img.src = `https://img.youtube.com/vi/${this.cancion.youtube_id}/hqdefault.jpg`;
    } else {
      // Placeholder SVG inline como data URI
      img.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180' viewBox='0 0 320 180'%3E%3Crect width='320' height='180' fill='%231a1a2e'/%3E%3Cpath d='M160 65v36.6A14 14 0 1 0 167 101V79h14V65h-21z' fill='%23B026FF' opacity='.6'/%3E%3C/svg%3E`;
      img.onerror = null; // evita loop infinito
    }
  }
}
