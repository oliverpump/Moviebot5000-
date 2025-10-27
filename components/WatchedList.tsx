import React, { useState } from 'react';
import type { WatchedMovie } from '../types';
import StarIcon from './icons/StarIcon';
import TrashIcon from './icons/TrashIcon';

interface WatchedListProps {
  watchedMovies: WatchedMovie[];
  onAddWatched: (title: string) => void;
  onRateWatched: (id: string, rating: number) => void;
  onRemoveWatched: (id: string) => void;
  isLoading: boolean;
}

const StarRating: React.FC<{ rating: number; onRate: (rating: number) => void }> = ({ rating, onRate }) => {
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onRate(star)}
          onMouseEnter={() => setHoverRating(star)}
          onMouseLeave={() => setHoverRating(0)}
        >
          <StarIcon
            className={`w-5 h-5 transition-colors duration-200 ${
              (hoverRating || rating) >= star ? 'text-yellow-400' : 'text-gray-600'
            }`}
          />
        </button>
      ))}
    </div>
  );
};

const WatchedList: React.FC<WatchedListProps> = ({ watchedMovies, onAddWatched, onRateWatched, onRemoveWatched, isLoading }) => {
  const [newMovieTitle, setNewMovieTitle] = useState('');

  const handleAddWatched = (e: React.FormEvent) => {
    e.preventDefault();
    onAddWatched(newMovieTitle.trim());
    setNewMovieTitle('');
  };

  return (
    <div className="bg-black/50 p-6 border-2 border-gray-700">
      <h2 className="text-2xl font-bold mb-4 text-white uppercase tracking-widest">Watched History</h2>
      
      <form onSubmit={handleAddWatched} className="flex gap-2 mb-4">
        <input
          type="text"
          value={newMovieTitle}
          onChange={(e) => setNewMovieTitle(e.target.value)}
          placeholder="Log a watched movie..."
          className="flex-grow bg-black text-white border-2 border-gray-600 rounded-none px-3 py-2 focus:outline-none focus:border-purple-500"
        />
        <button type="submit" className="bg-purple-800 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-none transition duration-200" disabled={isLoading}>
          {isLoading ? '...' : 'Log'}
        </button>
      </form>

      <div className="max-h-96 overflow-y-auto pr-2 space-y-2">
        {watchedMovies.length === 0 && <p className="text-gray-500 text-center py-4">WATCH HISTORY IS EMPTY.</p>}
        {watchedMovies.map(movie => (
          <div key={movie.id} className="bg-gray-900/70 p-3 flex justify-between items-center">
            <div>
              <p className="font-semibold">{movie.title}</p>
              <p className="text-sm text-gray-400">{movie.year}</p>
            </div>
            <div className="flex items-center gap-3">
              <StarRating rating={movie.rating} onRate={(rating) => onRateWatched(movie.id, rating)} />
               <button onClick={() => onRemoveWatched(movie.id)} className="text-gray-500 hover:text-red-500 transition duration-200">
                  <TrashIcon />
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WatchedList;