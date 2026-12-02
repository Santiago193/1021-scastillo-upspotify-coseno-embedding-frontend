export interface Cancion {
  id: string;
  titulo: string;
  artista: string;
  album: string;
  genero: string;
  fragmento: string;
  portada?: string;
  youtube_id: string;
  similitud?: number;
}

export interface CancionCompleta extends Cancion {
  letra: string;
}

export interface SearchRequest {
  query: string;
}

export interface RecommendRequest {
  id: string;
  excluir: string[];
}

export interface HistoryRequest {
  ids: string[];
}
