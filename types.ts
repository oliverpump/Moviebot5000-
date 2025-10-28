
export interface WatchedMovie {
  id: string;
  title: string;
  year: string;
  rating: number;
}

export interface Movie {
  id: string;
  title: string;
  year: string;
  synopsis: string;
  posterUrl: string;
  trailerUrl: string;
  infoUrl: string;
}

export type Vote = 'yes' | 'maybe' | 'no';

export interface Suggestion extends Movie {
  votes: { [userName: string]: Vote };
}