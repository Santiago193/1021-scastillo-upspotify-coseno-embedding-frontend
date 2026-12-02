import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/splash/splash').then(m => m.Splash),
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home').then(m => m.Home),
  },
  {
    path: 'results',
    loadComponent: () => import('./pages/results/results').then(m => m.Results),
  },
  {
    path: 'player/:id',
    loadComponent: () => import('./pages/player/player').then(m => m.Player),
  },
  {
    path: 'voice-search',
    loadComponent: () => import('./pages/voice-search/voice-search').then(m => m.VoiceSearch),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
