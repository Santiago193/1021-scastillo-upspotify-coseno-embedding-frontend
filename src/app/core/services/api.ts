import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { Cancion, CancionCompleta, SearchRequest, RecommendRequest, HistoryRequest } from '../models/cancion.model';
import { environment } from '../../../environments/environment';

const API_URL  = environment.apiUrl;
const USE_MOCK = environment.useMock;

@Injectable({ providedIn: 'root' })
export class ApiService {

  constructor(private http: HttpClient) {}

  // ---- Busqueda clasica ----

  search(query: string): Observable<Cancion[]> {
    if (USE_MOCK) return of(MOCK_SEARCH_RESULTS).pipe(delay(600));
    return this.http.post<Cancion[]>(`${API_URL}/search`, { query } as SearchRequest);
  }

  searchAi(query: string): Observable<Cancion[]> {
    if (USE_MOCK) return of(MOCK_SEARCH_RESULTS).pipe(delay(900));
    return this.http.post<Cancion[]>(`${API_URL}/search/ai`, { query } as SearchRequest);
  }

  // ---- Recomendaciones ----

  recommend(id: string, excluir: string[] = []): Observable<Cancion[]> {
    if (USE_MOCK) return of(MOCK_RECOMMENDATIONS).pipe(delay(400));
    return this.http.post<Cancion[]>(`${API_URL}/recommend`, { id, excluir } as RecommendRequest);
  }

  recommendAi(id: string, excluir: string[] = []): Observable<Cancion[]> {
    if (USE_MOCK) return of(MOCK_RECOMMENDATIONS).pipe(delay(500));
    return this.http.post<Cancion[]>(`${API_URL}/recommend/ai`, { id, excluir } as RecommendRequest);
  }

  recommendHistory(ids: string[]): Observable<Cancion[]> {
    if (USE_MOCK) return of(MOCK_POPULAR.slice(0, 4)).pipe(delay(500));
    return this.http.post<Cancion[]>(`${API_URL}/recommend/history`, { ids } as HistoryRequest);
  }

  recommendHistoryAi(ids: string[]): Observable<Cancion[]> {
    if (USE_MOCK) return of(MOCK_POPULAR.slice(0, 4)).pipe(delay(600));
    return this.http.post<Cancion[]>(`${API_URL}/recommend/history/ai`, { ids } as HistoryRequest);
  }

  // ---- Canciones ----

  getPopular(): Observable<Cancion[]> {
    if (USE_MOCK) return of(MOCK_POPULAR).pipe(delay(400));
    return this.http.get<Cancion[]>(`${API_URL}/popular`);
  }

  getSong(id: string): Observable<CancionCompleta> {
    if (USE_MOCK) return of(MOCK_SONG_DETAIL).pipe(delay(400));
    return this.http.get<CancionCompleta>(`${API_URL}/song/${id}`);
  }
}

// ================================================================
// MOCK DATA — reemplazar automaticamente cuando USE_MOCK = false
// ================================================================

export const MOCK_POPULAR: Cancion[] = [
  { id: '1',  titulo: 'Bohemian Rhapsody',    artista: 'Queen',                      album: 'A Night at the Opera',   genero: 'Rock',      fragmento: 'Is this the real life?',          youtube_id: 'fJ9rUzIMcZQ' },
  { id: '2',  titulo: 'Blinding Lights',      artista: 'The Weeknd',                 album: 'After Hours',            genero: 'Pop',       fragmento: 'I been tryna call...',            youtube_id: '4NRXx6U8ABQ' },
  { id: '3',  titulo: 'Shape of You',         artista: 'Ed Sheeran',                 album: 'Divide',                 genero: 'Pop',       fragmento: 'The club isn\'t the best place', youtube_id: 'JGwWNGJdvx8' },
  { id: '4',  titulo: 'Despacito',            artista: 'Luis Fonsi',                 album: 'Vida',                   genero: 'Reggaeton', fragmento: 'Sí, sabes que ya llevo un rato', youtube_id: 'kTJczUoc26U' },
  { id: '5',  titulo: 'Stay With Me',         artista: 'Sam Smith',                  album: 'In the Lonely Hour',     genero: 'Pop',       fragmento: 'Guess it\'s true...',             youtube_id: 'pB-5XG-DbAA' },
  { id: '6',  titulo: 'Uptown Funk',          artista: 'Mark Ronson ft. Bruno Mars', album: 'Uptown Special',         genero: 'Pop',       fragmento: 'Don\'t believe me just watch',   youtube_id: 'OPf0YbXqDm0' },
  { id: '7',  titulo: 'Someone Like You',     artista: 'Adele',                      album: '21',                     genero: 'Pop',       fragmento: 'I heard that you\'re settled',   youtube_id: 'hLQl3WQQoQ0' },
  { id: '8',  titulo: 'Levitating',           artista: 'Dua Lipa',                   album: 'Future Nostalgia',       genero: 'Pop',       fragmento: 'If you wanna run away with me',  youtube_id: 'TUVcZfQe-Kw' },
];

export const MOCK_SEARCH_RESULTS: Cancion[] = [
  { id: 'r1',  titulo: 'Vivo por Amarte',         artista: 'Mana',             album: 'Cuando los Angeles Lloran', genero: 'Rock',  fragmento: 'Vivo por amarte...',            youtube_id: 'fJ9rUzIMcZQ', similitud: 0.95 },
  { id: 'r2',  titulo: 'Te Amo',                  artista: 'Ricky Martin',     album: 'Ricky Martin',              genero: 'Balada', fragmento: 'Te amo, te amo...',             youtube_id: '4NRXx6U8ABQ', similitud: 0.87 },
  { id: 'r3',  titulo: 'Corazon Espinado',         artista: 'Santana',          album: 'Supernatural',              genero: 'Rock',  fragmento: 'Corazon espinado...',           youtube_id: 'JGwWNGJdvx8', similitud: 0.84 },
  { id: 'r4',  titulo: 'Oye Mi Amor',             artista: 'Mana',             album: 'Donde Jugaran los Ninos',   genero: 'Rock',  fragmento: 'Oye mi amor...',                youtube_id: 'kTJczUoc26U', similitud: 0.81 },
  { id: 'r5',  titulo: 'Labios Compartidos',       artista: 'Mana',             album: 'Amar es Combatir',          genero: 'Rock',  fragmento: 'Labios compartidos...',         youtube_id: 'pB-5XG-DbAA', similitud: 0.78 },
  { id: 'r6',  titulo: 'Volvi a Nacer',            artista: 'Carlos Vives',     album: 'Corazon Profundo',          genero: 'Salsa', fragmento: 'Y volvi a nacer...',            youtube_id: 'OPf0YbXqDm0', similitud: 0.75 },
  { id: 'r7',  titulo: 'Beso a Beso',              artista: 'Pablo Alboran',    album: 'Tanto',                     genero: 'Pop',   fragmento: 'Beso a beso...',                youtube_id: 'hLQl3WQQoQ0', similitud: 0.72 },
  { id: 'r8',  titulo: 'Por Amarte',               artista: 'Enrique Iglesias', album: 'Enrique',                   genero: 'Balada', fragmento: 'Por amarte...',                youtube_id: 'TUVcZfQe-Kw', similitud: 0.70 },
  { id: 'r9',  titulo: 'Amarte es un Placer',      artista: 'Luis Miguel',      album: 'Amarte es un Placer',       genero: 'Balada', fragmento: 'Amarte es un placer...',       youtube_id: 'fJ9rUzIMcZQ', similitud: 0.68 },
  { id: 'r10', titulo: 'Cuando Me Enamoro',        artista: 'Enrique Iglesias', album: 'Euphoria',                  genero: 'Pop',   fragmento: 'Cuando me enamoro...',          youtube_id: '4NRXx6U8ABQ', similitud: 0.65 },
];

export const MOCK_RECOMMENDATIONS: Cancion[] = [
  { id: 'rec1', titulo: 'Oye Mi Amor',              artista: 'Mana',   album: 'Donde Jugaran los Ninos',   genero: 'Rock',   fragmento: 'Oye mi amor...',               youtube_id: 'JGwWNGJdvx8', similitud: 0.88 },
  { id: 'rec2', titulo: 'Labios Compartidos',        artista: 'Mana',   album: 'Amar es Combatir',          genero: 'Rock',   fragmento: 'Labios compartidos...',        youtube_id: 'kTJczUoc26U', similitud: 0.84 },
  { id: 'rec3', titulo: 'Cuando los Angeles Lloran', artista: 'Mana',   album: 'Cuando los Angeles Lloran', genero: 'Rock',   fragmento: 'Cuando los angeles lloran...', youtube_id: 'pB-5XG-DbAA', similitud: 0.80 },
];

export const MOCK_SONG_DETAIL: CancionCompleta = {
  id: 'r1',
  titulo: 'Vivo por Amarte',
  artista: 'Mana',
  album: 'Cuando los Angeles Lloran',
  genero: 'Rock Latino',
  fragmento: 'Vivo por amarte, muero por tenerte...',
  youtube_id: 'fJ9rUzIMcZQ',
  similitud: 0.95,
  letra: `Vivo por amarte
Muero por tenerte
Sin ti no puedo vivir

Eres el aire que respiro
La luz de mis ojos
El latir de mi corazon

Te necesito aqui
No puedo estar sin ti
Tu eres mi razon de ser

Vivo por amarte
Muero por tenerte
Sin ti no puedo vivir

Solo tu puedes calmar
Este fuego que siento
Solo tu eres mi verdad

Y si te vas me muero
Porque tu eres mi cielo
Mi sol y mi luna eres tu`
};
