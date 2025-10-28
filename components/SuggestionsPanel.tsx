
import React, { useState } from 'react';
import type { Suggestion, Vote } from '../types';
import Spinner from './Spinner';
import PlayIcon from './icons/PlayIcon';
import InfoIcon from './icons/InfoIcon';

interface SuggestionsPanelProps {
  suggestions: Suggestion[];
  users: string[];
  currentUser: string | null;
  onGetSuggestions: () => void;
  onAddManualSuggestion: (title: string) => void;
  onVote: (suggestionId: string, vote: Vote) => void;
  isLoading: boolean;
}

const SuggestionCard: React.FC<{ suggestion: Suggestion; users: string[]; currentUser: string | null; onVote: (id: string, vote: Vote) => void; }> = ({ suggestion, users, currentUser, onVote }) => {
    const hasVoted = currentUser && suggestion.votes[currentUser];
    const voters = Object.keys(suggestion.votes);

    return (
        <div className="bg-gray-900/50 border-2 border-gray-700 transform transition-all duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3">
                <div className="md:col-span-1">
                    <img src={suggestion.posterUrl} alt={`Poster for ${suggestion.title}`} className="object-cover w-full h-full filter saturate-150 contrast-125" />
                </div>
                <div className="md:col-span-2 p-6 flex flex-col justify-between">
                    <div>
                        <h3 className="text-2xl font-bold text-white">{suggestion.title} <span className="text-lg font-normal text-gray-400">({suggestion.year})</span></h3>
                        <p className="text-gray-300 mt-2 text-sm">{suggestion.synopsis}</p>
                        <div className="mt-4 flex items-center gap-4">
                            <a href={suggestion.trailerUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-cyan-400 border border-cyan-500 px-3 py-1 hover:bg-cyan-500 hover:text-black transition-colors duration-200 rounded-none">
                                <PlayIcon className="w-4 h-4" />
                                <span>Trailer</span>
                            </a>
                            <a href={suggestion.infoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-purple-400 border border-purple-500 px-3 py-1 hover:bg-purple-500 hover:text-black transition-colors duration-200 rounded-none">
                                <InfoIcon className="w-4 h-4" />
                                <span>More Info</span>
                            </a>
                        </div>
                    </div>
                    <div className="mt-6">
                        <div className="mb-4">
                            <p className="text-sm text-gray-400 mb-1 uppercase">Voters: {voters.length} of {users.length}</p>
                            <div className="flex flex-wrap gap-2">
                                {users.map(user => (
                                    <span key={user} className={`px-2 py-1 text-xs ${suggestion.votes[user] ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
                                        {user}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <button onClick={() => onVote(suggestion.id, 'yes')} disabled={!currentUser || !!hasVoted} className="bg-transparent border-2 border-green-500 text-green-400 hover:bg-green-500 hover:text-black font-bold py-2 px-4 rounded-none disabled:border-gray-600 disabled:text-gray-600 disabled:bg-transparent disabled:cursor-not-allowed transition duration-200">YES</button>
                            <button onClick={() => onVote(suggestion.id, 'maybe')} disabled={!currentUser || !!hasVoted} className="bg-transparent border-2 border-yellow-500 text-yellow-400 hover:bg-yellow-500 hover:text-black font-bold py-2 px-4 rounded-none disabled:border-gray-600 disabled:text-gray-600 disabled:bg-transparent disabled:cursor-not-allowed transition duration-200">MAYBE</button>
                            <button onClick={() => onVote(suggestion.id, 'no')} disabled={!currentUser || !!hasVoted} className="bg-transparent border-2 border-red-500 text-red-400 hover:bg-red-500 hover:text-black font-bold py-2 px-4 rounded-none disabled:border-gray-600 disabled:text-gray-600 disabled:bg-transparent disabled:cursor-not-allowed transition duration-200">NO</button>
                        </div>
                         {!currentUser && <p className="text-xs text-center text-yellow-400 mt-2">SELECT A USER TO VOTE.</p>}
                         {currentUser && hasVoted && <p className="text-xs text-center text-gray-400 mt-2">VOTE CAST. AWAITING OTHERS.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

const SuggestionsPanel: React.FC<SuggestionsPanelProps> = ({ suggestions, users, currentUser, onGetSuggestions, onAddManualSuggestion, onVote, isLoading }) => {
  const [manualTitle, setManualTitle] = useState('');

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddManualSuggestion(manualTitle.trim());
    setManualTitle('');
  };

  return (
    <div className="bg-black/50 p-6 border-2 border-cyan-500 border-glow-cyan">
      <h2 className="text-2xl font-bold mb-4 text-cyan-400 text-glow-cyan uppercase tracking-widest">Suggestions & Voting</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <button onClick={onGetSuggestions} className="w-full bg-transparent border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black font-bold py-3 px-4 rounded-none flex items-center justify-center gap-2 transition duration-200 disabled:border-gray-600 disabled:text-gray-600 disabled:bg-transparent" disabled={isLoading}>
          {isLoading ? <Spinner/> : "GET AI SUGGESTIONS"}
        </button>
        <form onSubmit={handleManualAdd} className="flex gap-2">
          <input
            type="text"
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Suggest manually..."
            className="flex-grow bg-black text-white border-2 border-gray-600 rounded-none px-3 py-2 focus:outline-none focus:border-cyan-500"
          />
          <button type="submit" className="bg-gray-800 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-none" disabled={isLoading}>
            Add
          </button>
        </form>
      </div>
      
      <div className="space-y-8">
        {isLoading && suggestions.length === 0 && (
          <div className="flex justify-center items-center min-h-[400px]">
            <Spinner />
          </div>
        )}
        {!isLoading && suggestions.length === 0 && (
          <div className="text-center py-10 min-h-[400px] flex justify-center items-center">
            <p className="text-gray-400">No suggestions yet. Get some AI suggestions or add one manually!</p>
          </div>
        )}
        {suggestions.map(suggestion => (
           <SuggestionCard 
             key={suggestion.id}
             suggestion={suggestion} 
             users={users} 
             currentUser={currentUser} 
             onVote={onVote} 
            />
        ))}
      </div>

    </div>
  );
};

export default SuggestionsPanel;