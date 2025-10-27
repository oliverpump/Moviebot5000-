import React from 'react';
import type { Movie } from '../types';

interface CategorizedListsProps {
  topPicks: Movie[];
  possibilities: Movie[];
  vetoed: Movie[];
  onMoveToWatched: (movie: Movie) => void;
}

const MovieCard: React.FC<{ movie: Movie; onMoveToWatched?: (movie: Movie) => void }> = ({ movie, onMoveToWatched }) => (
    <div className="bg-gray-900/70 p-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 overflow-hidden">
            <img src={movie.posterUrl} alt={movie.title} className="w-12 h-18 object-cover flex-shrink-0 filter saturate-125" />
            <div className="truncate">
                <p className="font-semibold text-white text-sm truncate">{movie.title}</p>
                <p className="text-xs text-gray-400">{movie.year}</p>
            </div>
        </div>
        {onMoveToWatched && (
            <button
                onClick={() => onMoveToWatched(movie)}
                className="text-xs uppercase px-2 py-1 border border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black transition-colors rounded-none flex-shrink-0"
            >
                Watched
            </button>
        )}
    </div>
);

const MovieList: React.FC<{ title: string; movies: Movie[]; borderColor: string; textColor: string; glowClass: string; onMoveToWatched?: (movie: Movie) => void; }> = ({ title, movies, borderColor, textColor, glowClass, onMoveToWatched }) => (
    <div className={`bg-black/50 p-4 border-2 ${borderColor} ${glowClass}`}>
        <h3 className={`text-xl font-bold mb-4 text-center pb-2 ${textColor} ${glowClass} uppercase tracking-widest`}>{title}</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {movies.length > 0 ? movies.map(movie => <MovieCard key={movie.id} movie={movie} onMoveToWatched={onMoveToWatched} />) : <p className="text-gray-500 text-center text-sm py-4">NO MOVIES LOGGED.</p>}
        </div>
    </div>
);


const CategorizedLists: React.FC<CategorizedListsProps> = ({ topPicks, possibilities, vetoed, onMoveToWatched }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-white text-center uppercase tracking-widest">Voting Results</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MovieList title="Top Picks" movies={topPicks} borderColor="border-green-500" textColor="text-green-400" glowClass="border-glow-green" onMoveToWatched={onMoveToWatched} />
        <MovieList title="Possibilities" movies={possibilities} borderColor="border-yellow-500" textColor="text-yellow-400" glowClass="border-glow-yellow" onMoveToWatched={onMoveToWatched} />
        <MovieList title="Vetoed" movies={vetoed} borderColor="border-red-500" textColor="text-red-400" glowClass="border-glow-red" />
      </div>
    </div>
  );
};

export default CategorizedLists;