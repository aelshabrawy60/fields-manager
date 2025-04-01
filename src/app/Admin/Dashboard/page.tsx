"use client"
// pages/dashboard.tsx
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import ChatList from '@/components/ChatList';

interface Group {
  id: number;
  created_at: string;
  name: string | null;
  phone: string | null;
  user_id: string | null;
  messages_count: number;
  telegram_username: string | null;
}

const Dashboard: React.FC = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showSidebar, setShowSidebar] = useState<boolean>(true);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/groups');
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }

        const data = await response.json();
        setGroups(data);
        
        // Auto-select the first group if none is selected
        if (data.length > 0 && !selectedGroupId) {
          setSelectedGroupId(data[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchGroups();
  }, [selectedGroupId]);

  // Get display name for group
  const getGroupDisplayName = (group: Group) => {
    if (group.name) return group.name;
    if (group.phone) return group.phone;
    if (group.telegram_username) return `@${group.telegram_username}`;
    if (group.user_id) return `User: ${group.user_id.substring(0, 8)}...`;
    return `Group ${group.id}`;
  };

  // Get initials or icon for avatar
  const getAvatarContent = (group: Group) => {
    if (group.name) {
      const words = group.name.split(' ');
      if (words.length >= 2) {
        return `${words[0][0]}${words[1][0]}`.toUpperCase();
      }
      return group.name.substring(0, 2).toUpperCase();
    }
    
    if (group.telegram_username) return 'TG';
    if (group.phone) return group.phone.slice(-2);
    return group.id.toString();
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  // Toggle sidebar on mobile
  const toggleSidebar = () => {
    setShowSidebar(!showSidebar);
  };

  if (loading && groups.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && groups.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="bg-red-50 text-red-600 p-6 rounded-lg shadow-md max-w-md w-full">
          <div className="flex items-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="font-semibold text-lg">Error Loading Groups</h3>
          </div>
          <p>{error}</p>
          <button 
            className="mt-4 w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Top Navigation */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <button
                type="button"
                className="md:hidden px-4 py-2 text-gray-500 hover:text-gray-600"
                onClick={toggleSidebar}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-2xl font-bold text-gray-800">Chat Dashboard</h1>
            </div>
            
            <div className="flex items-center">
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {groups.length} Groups
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-grow flex overflow-hidden">
        {/* Sidebar - Group List */}
        <aside className={`
          bg-white w-full md:w-64 lg:w-72 border-r border-gray-200 
          ${showSidebar ? 'block' : 'hidden'} 
          md:block transition-all duration-300 ease-in-out
          ${selectedGroupId && !showSidebar ? 'md:hidden' : ''}
          z-10 md:relative absolute inset-0
        `}>
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search groups..." 
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <span className="absolute left-3 top-2.5 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </span>
              </div>
            </div>
            
            <div className="overflow-y-auto flex-grow">
              {groups.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <p className="text-gray-500 mb-1">No groups found</p>
                  <p className="text-gray-400 text-sm">
                    Create a new group to get started
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {groups.map((group) => (
                    <div 
                      key={group.id} 
                      className={`p-4 cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                        selectedGroupId === group.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                      }`}
                      onClick={() => {
                        setSelectedGroupId(group.id);
                        setShowSidebar(false);
                      }}
                    >
                      <div className="flex items-center">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                          {getAvatarContent(group)}
                        </div>
                        
                        <div className="ml-3 flex-1 min-w-0">
                          <div className="flex justify-between">
                            <h2 className="font-medium text-gray-900 truncate" dir="auto">
                              {getGroupDisplayName(group)}
                            </h2>
                            <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                              {formatDate(group.created_at)}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-500 mt-1">
                            {group.messages_count} messages
                            {group.telegram_username && <span className="ml-2">• Telegram</span>}
                            {group.phone && <span className="ml-2">• Phone</span>}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-200">
              <button 
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition font-medium flex items-center justify-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                New Group
              </button>
            </div>
          </div>
        </aside>

        {/* Main content area - Chat List */}
        <main className={`
          flex-1 overflow-hidden
          ${showSidebar && selectedGroupId ? 'hidden' : 'block'} 
          md:block transition-all duration-300 ease-in-out
          bg-gray-50
        `}>
          {selectedGroupId ? (
            <>
              <div className="md:hidden bg-white p-3 shadow-sm flex items-center">
                <button 
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition mr-2"
                  onClick={() => setShowSidebar(true)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h2 className="font-medium text-gray-900">
                  {getGroupDisplayName(groups.find(g => g.id === selectedGroupId) || groups[0])}
                </h2>
              </div>
              <ChatList groupId={selectedGroupId} />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-gray-300 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <h2 className="text-xl font-medium text-gray-700 mb-2">No Group Selected</h2>
              <p className="text-gray-500 max-w-md">
                Select a group from the sidebar to view its chats and messages
              </p>
              <button 
                className="mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition font-medium"
                onClick={() => setShowSidebar(true)}
              >
                Select a Group
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;