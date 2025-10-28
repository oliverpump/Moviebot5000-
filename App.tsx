import React, { useState, useEffect, useCallback } from 'react';
import type { WatchedMovie, Suggestion, Vote, Movie } from './types';
import UserSelector from './components/UserSelector';
import WatchedList from './components/WatchedList';
import SuggestionsPanel from './components/SuggestionsPanel';
import CategorizedLists from './components/CategorizedLists';
import FirebaseSetup from './components/FirebaseSetup';
import { getMovieSuggestions, getMovieDetails } from './services/geminiService';
import { onAppStateChange, updateStateInFirebase, AppData } from './services/firebaseService';
import { isFirebaseConfigured } from './firebaseConfig';

// Helper to read current user from localStorage safely
const getInitialUser = (): string | null => {
  try {
    const savedItem = localStorage.getItem('movieNight-currentUser');
    if (savedItem) {
      return JSON.parse(savedItem);
    }
  } catch (error) {
    console.warn(`Error reading localStorage key “movieNight-currentUser”:`, error);
  }
  return null;
};


export default function App() {
  const [appData, setAppData] = useState<AppData>({
    users: [],
    watchedMovies: [],
    suggestions: [],
    topPicks: [],
    possibilities: [],
    vetoed: [],
  });
  const [currentUser, setCurrentUser] = useState<string | null>(getInitialUser);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    // Subscribe to real-time updates from Firebase
    const unsubscribe = onAppStateChange((data) => {
      setAppData(data);
      
      // Ensure currentUser is valid after data sync
      if (currentUser && data.users && !data.users.includes(currentUser)) {
          const newUser = data.users[0] || null;
          setCurrentUser(newUser);
      } else if (!currentUser && data.users && data.users.length > 0) {
          setCurrentUser(data.users[0]);
      }
    });

    // Unsubscribe on component unmount
    return () => unsubscribe();
  }, [currentUser]);
  
  // Effect to save currentUser to localStorage for local convenience
  useEffect(() => {
    try {
      localStorage.setItem('movieNight-currentUser', JSON.stringify(currentUser));
    } catch (error) {
      console.warn('Could not save currentUser to localStorage', error);
    }
  }, [currentUser]);
  
  const { users, watchedMovies, suggestions, topPicks, possibilities, vetoed } = appData;

  const handleAddUser = async (name: string) => {
    if (name && !users.includes(name)) {
      try {
        await updateStateInFirebase({ users: [...users, name] });
      } catch (e: any) {
        setError(`Failed to add user: ${e.message}`);
      }
    }
  };

  const handleRemoveUser = async (name: string) => {
    try {
      const newUsers = users.filter(u => u !== name);
      await updateStateInFirebase({ users: newUsers });
      if (currentUser === name) {
        setCurrentUser(newUsers.length > 0 ? newUsers[0] : null);
      }
    } catch (e: any) {
        setError(`Failed to remove user: ${e.message}`);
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
        await updateStateInFirebase({ watchedMovies: [newWatchedMovie, ...watchedMovies] });
      } else if (watchedMovies.some(m => m.title.toLowerCase() === details.title.toLowerCase())) {
        setError("This movie is already in your watched list.");
      } else {
        setError("Could not find movie details.");
      }
    } catch (e: any) {
      setError(`Failed to fetch movie details: ${e.message}`);
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRateWatched = async (id: string, rating: number) => {
    try {
      const newWatchedMovies = watchedMovies.map(m => m.id === id ? { ...m, rating } : m);
      await updateStateInFirebase({ watchedMovies: newWatchedMovies });
    } catch (e: any) {
        setError(`Failed to rate movie: ${e.message}`);
    }
  };
  
  const handleRemoveWatched = async (id: string) => {
    try {
      const newWatchedMovies = watchedMovies.filter(m => m.id !== id);
      await updateStateInFirebase({ watchedMovies: newWatchedMovies });
    } catch (e: any) {
        setError(`Failed to remove watched movie: ${e.message}`);
    }
  };

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const newSuggestionsFromAI = await getMovieSuggestions(watchedMovies, vetoed);
      const suggestionsWithVotes = newSuggestionsFromAI.map(s => ({
        ...s,
        id: `${s.title}-${s.year}-${Math.random()}`,
        votes: {},
      })).filter(s => !suggestions.some(ex => ex.title === s.title && ex.year === s.year));
      await updateStateInFirebase({ suggestions: [...suggestions, ...suggestionsWithVotes] });
    } catch (e: any) {
      setError(`Failed to get AI suggestions: ${e.message}`);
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
        await updateStateInFirebase({ suggestions: [...suggestions, newSuggestion] });
       } else if (suggestions.some(s => s.title.toLowerCase() === details.title.toLowerCase())) {
        setError("This movie has already been suggested.");
       } else {
        setError("Could not find details for this movie.");
       }
    } catch (e: any) {
      setError(`Failed to fetch movie details: ${e.message}`);
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = useCallback(async (suggestionId: string, vote: Vote) => {
    if (!currentUser) return;
    
    try {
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
      
      if (updatedSuggestion && Object.keys(updatedSuggestion.votes).length === users.length) {
        const { votes, ...movieDetails } = updatedSuggestion;
        const allVotes = Object.values(votes);

        let newTopPicks = [...topPicks];
        let newPossibilities = [...possibilities];
        let newVetoed = [...vetoed];
        
        if (allVotes.some(v => v === 'no')) {
          newVetoed = [movieDetails, ...vetoed];
        } else if (allVotes.every(v => v === 'yes')) {
          newTopPicks = [movieDetails, ...topPicks];
        } else {
          newPossibilities = [movieDetails, ...possibilities];
        }
        
        const finalSuggestions = suggestions.filter(s => s.id !== suggestionId);
        
        await updateStateInFirebase({
          suggestions: finalSuggestions,
          topPicks: newTopPicks,
          possibilities: newPossibilities,
          vetoed: newVetoed
        });
      } else {
        await updateStateInFirebase({ suggestions: newSuggestions });
      }
    } catch (e: any) {
      setError(`Failed to process vote: ${e.message}`);
    }
  }, [currentUser, users, suggestions, topPicks, possibilities, vetoed]);


  const handleMoveToWatched = async (movie: Movie) => {
    if (watchedMovies.some(m => m.title.toLowerCase() === movie.title.toLowerCase())) {
        setError(`${movie.title} is already in your watched list.`);
        const newTopPicks = topPicks.filter(p => p.id !== movie.id);
        const newPossibilities = possibilities.filter(p => p.id !== movie.id);
        try {
          await updateStateInFirebase({ topPicks: newTopPicks, possibilities: newPossibilities });
        } catch(e: any) {
          setError(`Failed to clean up lists: ${e.message}`);
        }
        return;
    }

    const newWatchedMovie: WatchedMovie = {
      id: Date.now().toString(),
      title: movie.title,
      year: movie.year,
      rating: 0,
    };

    const newWatchedList = [newWatchedMovie, ...watchedMovies];
    const newTopPicks = topPicks.filter(p => p.id !== movie.id);
    const newPossibilities = possibilities.filter(p => p.id !== movie.id);

    try {
      await updateStateInFirebase({
        watchedMovies: newWatchedList,
        topPicks: newTopPicks,
        possibilities: newPossibilities,
      });
    } catch (e: any) {
      setError(`Failed to move movie to watched: ${e.message}`);
    }
  };


  if (!isFirebaseConfigured) {
    return <FirebaseSetup />;
  }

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
            <svg className="fill-current h-6 w-6 text-red-400" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>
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