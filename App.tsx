import React, { useState, useEffect, useCallback } from 'react';
import type { WatchedMovie, Suggestion, Vote, Movie } from './types';
import UserSelector from './components/UserSelector';
import WatchedList from './components/WatchedList';
import SuggestionsPanel from './components/SuggestionsPanel';
import CategorizedLists from './components/CategorizedLists';
import { getMovieSuggestions, getMovieDetails } from './services/geminiService';

export default function App() {
  const [users, setUsers] = useState<string[]>(['Alice', 'Bob']);
  const [currentUser, setCurrentUser] = useState<string | null>('Alice');
  const [watchedMovies, setWatchedMovies] = useState<WatchedMovie[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [topPicks, setTopPicks] = useState<Movie[]>([]);
  const [possibilities, setPossibilities] = useState<Movie[]>([]);
  const [vetoed, setVetoed] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddUser = (name: string) => {
    if (name && !users.includes(name)) {
      setUsers([...users, name]);
    }
  };

  const handleRemoveUser = (name: string) => {
    setUsers(users.filter(u => u !== name));
    if (currentUser === name) {
      setCurrentUser(users.length > 1 ? users.find(u => u !== name) || null : null);
    }
  };

  const handleAddWatched = async (title: string) => {
    if (!title) return;
    setIsLoading(true);
    setError(null);
    try {
      const details = await getMovieDetails(title);
      if (details && !watchedMovies.some(m => m.title.toLowerCase() === details.title.toLowerCase())) {
        const newWatchedMovie: WatchedMovie = {
          id: Date.now().toString(),
          title: details.title,
          year: details.year,
          rating: 0,
        };
        setWatchedMovies([newWatchedMovie, ...watchedMovies]);
      } else if (watchedMovies.some(m => m.title.toLowerCase() === details.title.toLowerCase())) {
        setError("This movie is already in your watched list.");
      } else {
        setError("Could not find movie details.");
      }
    } catch (e) {
      setError("Failed to fetch movie details. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRateWatched = (id: string, rating: number) => {
    setWatchedMovies(watchedMovies.map(m => m.id === id ? { ...m, rating } : m));
  };
  
  const handleRemoveWatched = (id: string) => {
    setWatchedMovies(watchedMovies.filter(m => m.id !== id));
  };

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const newSuggestions = await getMovieSuggestions(watchedMovies, vetoed);
      const suggestionsWithVotes = newSuggestions.map(s => ({
        ...s,
        id: `${s.title}-${s.year}-${Math.random()}`,
        votes: {},
      })).filter(s => !suggestions.some(ex => ex.title === s.title && ex.year === s.year));
      setSuggestions(prev => [...prev, ...suggestionsWithVotes]);
    } catch (e) {
      setError("Failed to get AI suggestions. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddManualSuggestion = async (title: string) => {
    if (!title) return;
    setIsLoading(true);
    setError(null);
    try {
      const details = await getMovieDetails(title);
       if (details && !suggestions.some(s => s.title.toLowerCase() === details.title.toLowerCase())) {
        const newSuggestion: Suggestion = {
          ...details,
          id: Date.now().toString(),
          votes: {},
        };
        setSuggestions(prev => [...prev, newSuggestion]);
       } else if (suggestions.some(s => s.title.toLowerCase() === details.title.toLowerCase())) {
        setError("This movie has already been suggested.");
       } else {
        setError("Could not find details for this movie.");
       }
    } catch (e) {
      setError("Failed to fetch movie details. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = useCallback((suggestionId: string, vote: Vote) => {
    if (!currentUser) return;
    
    let updatedSuggestion: Suggestion | undefined;
    
    const newSuggestions = suggestions.map(s => {
      if (s.id === suggestionId) {
        updatedSuggestion = {
          ...s,
          votes: { ...s.votes, [currentUser]: vote },
        };
        return updatedSuggestion;
      }
      return s;
    });

    setSuggestions(newSuggestions);
    
    // Check if vote is complete and move the card
    if (updatedSuggestion && Object.keys(updatedSuggestion.votes).length === users.length) {
      const { votes, ...movieDetails } = updatedSuggestion;
      const allVotes = Object.values(votes);

      if (allVotes.some(v => v === 'no')) {
        setVetoed(prev => [movieDetails, ...prev]);
      } else if (allVotes.every(v => v === 'yes')) {
        setTopPicks(prev => [movieDetails, ...prev]);
      } else {
        setPossibilities(prev => [movieDetails, ...prev]);
      }
      
      // Remove from suggestions list after a short delay for animation
      setTimeout(() => {
        setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
      }, 300);
    }
  }, [currentUser, users, suggestions]);

  const handleMoveToWatched = (movie: Movie) => {
    if (watchedMovies.some(m => m.title.toLowerCase() === movie.title.toLowerCase())) {
        setError(`${movie.title} is already in your watched list.`);
        setTopPicks(prev => prev.filter(p => p.id !== movie.id));
        setPossibilities(prev => prev.filter(p => p.id !== movie.id));
        return;
    }

    const newWatchedMovie: WatchedMovie = {
      id: Date.now().toString(),
      title: movie.title,
      year: movie.year,
      rating: 0,
    };

    setWatchedMovies(prev => [newWatchedMovie, ...prev]);
    setTopPicks(prev => prev.filter(p => p.id !== movie.id));
    setPossibilities(prev => prev.filter(p => p.id !== movie.id));
  };


  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold text-cyan-400 tracking-widest uppercase text-glow-cyan">
          Movie Night Planner
        </h1>
        <p className="text-lg text-gray-400 mt-2">
          INPUT://Collaborate_Suggest_Vote
        </p>
      </header>
      
      {error && (
        <div className="bg-black border-2 border-red-500 text-red-400 px-4 py-3 relative mb-6" role="alert">
          <strong className="font-bold uppercase">Error:// </strong>
          <span className="block sm:inline">{error}</span>
          <span className="absolute top-0 bottom-0 right-0 px-4 py-3 cursor-pointer" onClick={() => setError(null)}>
            <svg className="fill-current h-6 w-6 text-red-400" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="_0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>
          </span>
        </div>
      )}

      <main className="space-y-12">
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <UserSelector
              users={users}
              currentUser={currentUser}
              onAddUser={handleAddUser}
              onRemoveUser={handleRemoveUser}
              onSetCurrentUser={setCurrentUser}
            />
          </div>
          <div className="lg:col-span-2">
            <SuggestionsPanel
              suggestions={suggestions}
              users={users}
              currentUser={currentUser}
              onGetSuggestions={handleGetSuggestions}
              onAddManualSuggestion={handleAddManualSuggestion}
              onVote={handleVote}
              isLoading={isLoading}
            />
          </div>
        </section>

        <section>
          <CategorizedLists
            topPicks={topPicks}
            possibilities={possibilities}
            vetoed={vetoed}
            onMoveToWatched={handleMoveToWatched}
          />
        </section>
        
        <section>
          <WatchedList
            watchedMovies={watchedMovies}
            onAddWatched={handleAddWatched}
            onRateWatched={handleRateWatched}
            onRemoveWatched={handleRemoveWatched}
            isLoading={isLoading}
          />
        </section>
      </main>
    </div>
  );
}