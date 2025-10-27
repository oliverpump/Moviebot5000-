import React, { useState } from 'react';
import TrashIcon from './icons/TrashIcon';

interface UserSelectorProps {
  users: string[];
  currentUser: string | null;
  onAddUser: (name: string) => void;
  onRemoveUser: (name: string) => void;
  onSetCurrentUser: (name: string) => void;
}

const UserSelector: React.FC<UserSelectorProps> = ({ users, currentUser, onAddUser, onRemoveUser, onSetCurrentUser }) => {
  const [newUserName, setNewUserName] = useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    onAddUser(newUserName.trim());
    setNewUserName('');
  };

  return (
    <div className="bg-black/50 p-6 border-2 border-purple-500 border-glow-magenta">
      <h2 className="text-2xl font-bold mb-4 text-purple-400 text-glow-magenta uppercase tracking-widest">The Group</h2>
      
      <form onSubmit={handleAddUser} className="flex gap-2 mb-4">
        <input
          type="text"
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
          placeholder="Add friend..."
          className="flex-grow bg-black text-white border-2 border-gray-600 rounded-none px-3 py-2 focus:outline-none focus:border-purple-500"
        />
        <button type="submit" className="bg-transparent hover:bg-purple-500 text-purple-400 hover:text-black font-bold py-2 px-4 rounded-none border-2 border-purple-500 transition duration-200">
          Add
        </button>
      </form>

      <ul className="space-y-2 mb-4">
        {users.map(user => (
          <li key={user} className="flex justify-between items-center bg-gray-900/70 p-2">
            <span className="font-medium">{user}</span>
            <button onClick={() => onRemoveUser(user)} className="text-gray-500 hover:text-red-500 transition duration-200">
              <TrashIcon />
            </button>
          </li>
        ))}
      </ul>
      
      {users.length > 0 && (
         <div>
            <label htmlFor="user-select" className="block text-sm font-medium text-gray-300 mb-1 uppercase">Who's Voting?</label>
            <select
                id="user-select"
                value={currentUser || ''}
                onChange={(e) => onSetCurrentUser(e.target.value)}
                className="w-full bg-black text-white border-2 border-gray-600 px-3 py-2 rounded-none focus:outline-none focus:border-purple-500"
            >
                {users.map(user => (
                <option key={user} value={user}>
                    {user}
                </option>
                ))}
            </select>
        </div>
      )}
    </div>
  );
};

export default UserSelector;