"use client"
import React, { useState, useEffect } from 'react';
import AddPlayerForm from './AddPlayerForm';
import Player from '../Player/Player';
import VcfUploader from '../VfcUploader';

interface PlayerData {
  id: number;
  name: string;
  phone: string;
  cancel_count: number;
  book_count: number;
  need_deposit: boolean | null
  is_blocked: boolean
}

interface ApiPlayerData {
  id: number;
  name: string;
  phone: string;
  cancel_count: number;
  book_count: number;
  need_deposit: boolean | null
  is_blocked: boolean
}
interface PlayersProps{
  groupId: number 
}

const Players: React.FC<PlayersProps> = ({groupId}) => {
  const [players, setPlayers] = useState<PlayerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPlayers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ groupId: groupId }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const responseData = await response.json();
      const data: PlayerData[] = responseData.users.map((user: ApiPlayerData) => ({
        id: user.id,
        name: user.name,
        phone: user.phone,
        cancel_count: user.cancel_count,
        book_count: user.book_count,
        need_deposit: user.need_deposit,
        is_blocked: user.is_blocked
      }));
      setPlayers(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  const handleDeletePlayer = (deletedPlayerId: number) => {
    setPlayers(players.filter(player => player.id !== deletedPlayerId));
  };

  const filteredPlayers = players.filter(player => 
    player.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">اللاعبين</h1>
        
        {/* Skeleton for search bar */}
        <div className="mb-6 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="h-5 w-5 bg-gray-300 rounded"></div>
          </div>
          <div className="w-full h-12 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>
        
        {/* Skeleton for player cards */}
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-4 animate-pulse">
              <div className="flex justify-between items-center">
                <div className="flex-1 space-y-2">
                  <div className="h-5 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
                <div className="h-8 w-8 bg-gray-300 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Skeleton for add player form */}
        <div className="mt-6">
          <div className="bg-white rounded-lg shadow-md p-4 animate-pulse">
            <div className="h-5 bg-gray-300 rounded w-1/3 mb-4"></div>
            <div className="space-y-4">
              <div className="h-12 bg-gray-200 rounded-lg"></div>
              <div className="h-12 bg-gray-200 rounded-lg"></div>
              <div className="h-10 bg-gray-300 rounded w-1/3 mt-4"></div>
            </div>
          </div>
        </div>
        
        {/* Skeleton for player count text */}
        <div className="mt-6 text-center">
          <div className="h-4 bg-gray-200 rounded w-32 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-auto max-w-2xl mt-8 rounded-md shadow-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading players</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button 
              className="mt-3 bg-red-100 hover:bg-red-200 text-red-800 font-semibold py-1 px-3 rounded-md text-sm transition-colors duration-300"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className='flex gap-3 items-center justify-between mb-6'>
        <h1 className="text-2xl font-bold text-gray-800">اللاعبين</h1>
        <VcfUploader groupId={groupId} onComplete={fetchPlayers}/>
      </div>
      
      <div className="mb-6 relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="بحث في اللاعبين..."
          className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      {filteredPlayers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-2 text-lg font-medium text-gray-900">لم يتم العثور علي لاعبين</h3>
          <p className="mt-1 text-gray-500"></p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredPlayers.map((player) => (
            <Player initialBlockStatus={player.is_blocked} key={player.id} id={player.id} name={player.name} phone={player.phone} cancel_count={player.cancel_count} book_count={player.book_count} need_deposit={player.need_deposit} onDelete={handleDeletePlayer} />
          ))}
        </div>
      )}
      
      <div className="mt-6">
        <AddPlayerForm onPlayerAdded={fetchPlayers} groupId={groupId}/>
      </div>

      <div className="mt-6 text-center text-sm text-gray-500">
        عرض {filteredPlayers.length} من {players.length} لاعبين
      </div>
    </div>
  );
};

export default Players;