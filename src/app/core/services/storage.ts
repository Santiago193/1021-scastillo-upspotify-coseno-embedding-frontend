import { Injectable } from '@angular/core';
import { Cancion } from '../models/cancion.model';

const HISTORY_KEY = 'upspotify_history';
const MAX_HISTORY  = 20;

@Injectable({ providedIn: 'root' })
export class StorageService {

  getHistory(): Cancion[] {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  addToHistory(cancion: Cancion): void {
    const history = this.getHistory();
    const exists  = history.findIndex(c => c.id === cancion.id);

    if (exists !== -1) {
      history.splice(exists, 1);
    }

    history.unshift(cancion);

    if (history.length > MAX_HISTORY) {
      history.splice(MAX_HISTORY);
    }

    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }

  getHistoryIds(): string[] {
    return this.getHistory().map(c => c.id);
  }

  clearHistory(): void {
    localStorage.removeItem(HISTORY_KEY);
  }

  hasHistory(): boolean {
    return this.getHistory().length > 0;
  }
}
