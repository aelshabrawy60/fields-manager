"use client"
// components/ChatList.tsx
import React, { useEffect, useState, useRef } from 'react';
import { format } from 'date-fns';

// Types for our data structure
interface Message {
  role: string;
  message: string;
}

interface OpenConfirmation {
  intent: string;
  day: string;
  fromH: string;
  toH: string;
  fieldId: number;
  slotId: number | null;
  confirmationId: string;
}

interface Chat {
  id: number;
  created_at: string;
  phone: string;
  chat_history: Message[];
  group_id: number;
  open_confirmation: OpenConfirmation | null;
}

interface ChatListProps {
  groupId: number;
}

const ChatList: React.FC<ChatListProps> = ({ groupId }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [filteredChats, setFilteredChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showPendingOnly, setShowPendingOnly] = useState<boolean>(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/chats', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ groupId }),
        });

        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }

        const data = await response.json();
        setChats(data);
        setFilteredChats(data);
        
        // Auto-select the first chat
        if (data.length > 0) {
          setSelectedChat(data[0]);
        } else {
          setSelectedChat(null);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    // Reset state when group changes
    setChats([]);
    setFilteredChats([]);
    setSelectedChat(null);
    setLoading(true);
    setError(null);
    
    fetchChats();
  }, [groupId]);

  // Filter chats based on search and pending status
  useEffect(() => {
    let result = chats;
    
    if (searchTerm) {
      result = result.filter(chat => 
        chat.phone.includes(searchTerm) || 
        chat.chat_history.some(msg => msg.message.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (showPendingOnly) {
      result = result.filter(chat => chat.open_confirmation !== null);
    }
    
    setFilteredChats(result);
    
    // If current selection is no longer in filtered results, select first available
    if (selectedChat && !result.some(chat => chat.id === selectedChat.id) && result.length > 0) {
      setSelectedChat(result[0]);
    }
  }, [searchTerm, showPendingOnly, chats, selectedChat]);

  // Scroll to bottom of messages when chat changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedChat]);

  // Format date for chat previews
  const formatPreviewDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return format(date, 'HH:mm');
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return format(date, 'dd/MM/yyyy');
    }
  };

  // Get the last message for preview
  const getLastMessage = (chat: Chat) => {
    if (chat.chat_history.length === 0) return '';
    return chat.chat_history[chat.chat_history.length - 1].message;
  };

  // Generate initials or icon for avatar
  const getAvatarContent = (phone: string) => {
    // Extract last two digits for simple avatar
    return phone.slice(-2);
  };

  // Determine status color based on confirmation
  const getStatusColor = (chat: Chat) => {
    if (!chat.open_confirmation) return 'bg-gray-300';
    if (chat.open_confirmation.intent === 'A') return 'bg-green-500';
    if (chat.open_confirmation.intent === 'C') return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  const getConfirmationTypeText = (intent: string) => {
    switch (intent) {
      case 'A': return 'Booking';
      case 'C': return 'Cancellation';
      default: return intent;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full bg-gray-50 p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading chats...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-full bg-gray-50 p-8">
        <div className="bg-red-50 text-red-600 p-6 rounded-lg shadow-md max-w-md w-full">
          <div className="flex items-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="font-semibold text-lg">Error Loading Chats</h3>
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
    <div className="flex h-full overflow-hidden">
      {/* Chat List Sidebar */}
      <div className="w-full md:w-1/3 lg:w-1/4 bg-white border-r border-gray-200 flex flex-col h-full">
        <div className="p-4 bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
          <h1 className="text-xl font-semibold text-gray-800 mb-3">Chats</h1>
          
          {/* Search Box */}
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search chats..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-3 top-2.5 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            {searchTerm && (
              <button 
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                onClick={() => setSearchTerm('')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          
          {/* Filter Toggle */}
          <div className="flex items-center mt-3">
            <label className="inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={showPendingOnly} 
                onChange={() => setShowPendingOnly(!showPendingOnly)}
                className="sr-only peer"
              />
              <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              <span className="ms-3 text-sm font-medium text-gray-600">Show pending only</span>
            </label>
          </div>
        </div>
        
        <div className="overflow-y-auto flex-grow">
          {filteredChats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-gray-500 mb-1">No chats found</p>
              <p className="text-gray-400 text-sm">
                {searchTerm ? 'Try adjusting your search' : showPendingOnly ? 'No pending confirmations' : 'No chats in this group yet'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredChats.map((chat) => (
                <div 
                  key={chat.id} 
                  className={`p-4 cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                    selectedChat?.id === chat.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                  onClick={() => setSelectedChat(chat)}
                >
                  <div className="flex items-start">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
                        {getAvatarContent(chat.phone)}
                      </div>
                      <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ${getStatusColor(chat)} border-2 border-white`}></span>
                    </div>
                    
                    <div className="ml-3 flex-1 min-w-0">
                      <div className="flex justify-between">
                        <h2 className="font-medium text-gray-900 truncate" dir="auto">
                          {chat.phone}
                        </h2>
                        <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                          {formatPreviewDate(chat.created_at)}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-500 truncate mt-1 max-w-[220px]" dir="auto">
                        {getLastMessage(chat)}
                      </p>
                      
                      {chat.open_confirmation && (
                        <div className="flex mt-1.5">
                          <span className={`text-xs px-2 py-0.5 rounded-full flex items-center ${
                            chat.open_confirmation.intent === 'A' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full mr-1 ${
                              chat.open_confirmation.intent === 'A' 
                                ? 'bg-green-500' 
                                : 'bg-yellow-500'
                            }`}></span>
                            {getConfirmationTypeText(chat.open_confirmation.intent)} pending
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Detail View */}
      <div className="hidden md:flex md:flex-col md:w-2/3 lg:w-3/4 bg-gray-50 h-full">
        {selectedChat ? (
          <div className="flex flex-col h-full">
            {/* Chat Header */}
            <div className="bg-white p-4 shadow-sm border-b flex justify-between items-center sticky top-0 z-10">
              <div className="flex items-center">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
                    {getAvatarContent(selectedChat.phone)}
                  </div>
                  <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ${getStatusColor(selectedChat)} border-2 border-white`}></span>
                </div>
                <div className="ml-3">
                  <h2 className="font-medium text-gray-900" dir="auto">{selectedChat.phone}</h2>
                  <p className="text-xs text-gray-500">
                    Created: {new Date(selectedChat.created_at).toLocaleString()} • Chat ID: {selectedChat.id}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center">
                {selectedChat.open_confirmation && (
                  <div className={`px-3 py-1 rounded-full text-sm flex items-center mr-3 ${
                    selectedChat.open_confirmation.intent === 'A' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    <span className={`w-2 h-2 rounded-full mr-2 ${
                      selectedChat.open_confirmation.intent === 'A' 
                        ? 'bg-green-500' 
                        : 'bg-yellow-500'
                    }`}></span>
                    {getConfirmationTypeText(selectedChat.open_confirmation.intent)} pending
                  </div>
                )}
                
                <button className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>
              </div>
            </div>
            
            {/* Chat Messages */}
            <div className="flex-grow p-4 overflow-y-auto bg-[url('/chat-pattern.png')] bg-repeat bg-opacity-10">
              <div className="space-y-3 max-w-3xl mx-auto">
                <div className="text-center my-6">
                  <span className="bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-xs">
                    {new Date(selectedChat.created_at).toLocaleDateString()} - Chat Started
                  </span>
                </div>
                
                {selectedChat.chat_history.map((message, index) => {
                  const isUser = message.role === 'user';
                  const isArabic = /[\u0600-\u06FF]/.test(message.message);
                  
                  return (
                    <div 
                      key={index} 
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'} group`}
                    >
                      {!isUser && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2 self-end">
                          A
                        </div>
                      )}
                      
                      <div 
                        className={`max-w-[85%] p-3 rounded-lg shadow-sm relative ${
                          isUser 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-white text-gray-800 rounded-bl-none'
                        } ${isArabic ? 'text-right' : ''}`}
                        dir={isArabic ? 'rtl' : 'ltr'}
                      >
                        <p className="whitespace-pre-line">{message.message}</p>
                        
                        <div className={`text-xs mt-1 opacity-0 group-hover:opacity-100 transition ${
                          isUser ? 'text-blue-200 text-right' : 'text-gray-400'
                        }`}>
                          {index === 0 ? 'First message' : 
                           `Message ${index + 1}/${selectedChat.chat_history.length}`}
                        </div>
                        
                        {isUser && (
                          <div className="absolute top-0 right-0 -mr-3 mt-1 w-3 h-3 bg-blue-600 transform rotate-45"></div>
                        )}
                        
                        {!isUser && (
                          <div className="absolute top-0 left-0 -ml-3 mt-1 w-3 h-3 bg-white transform rotate-45"></div>
                        )}
                      </div>
                      
                      {isUser && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white text-xs font-bold ml-2 self-end">
                          U
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>
            
            {/* Confirmation Details */}
            {selectedChat.open_confirmation && (
              <div className="bg-white p-4 border-t shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-gray-700">Pending Confirmation</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    selectedChat.open_confirmation.intent === 'A' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {getConfirmationTypeText(selectedChat.open_confirmation.intent)}
                  </span>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium">Date:</span>
                    <span className="ml-2">{selectedChat.open_confirmation.day}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">Time:</span>
                    <span className="ml-2">{selectedChat.open_confirmation.fromH} - {selectedChat.open_confirmation.toH}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium">Field ID:</span>
                    <span className="ml-2">{selectedChat.open_confirmation.fieldId}</span>
                  </div>
                  
                  {selectedChat.open_confirmation.slotId && (
                    <div className="flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                      <span className="font-medium">Slot ID:</span>
                      <span className="ml-2">{selectedChat.open_confirmation.slotId}</span>
                    </div>
                  )}
                  
                  <div className="col-span-2 pt-2 mt-2 border-t border-gray-200">
                    <div className="flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span className="font-medium text-xs text-gray-500">Confirmation ID:</span>
                      <span className="ml-2 text-xs text-gray-500 font-mono">{selectedChat.open_confirmation.confirmationId}</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-3 flex space-x-2">
                  <button className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition text-sm font-medium flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Approve
                  </button>
                  <button className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition text-sm font-medium flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-lg mb-1">Select a chat to view details</p>
            <p className="text-sm max-w-md text-center">
              Choose a conversation from the left panel to view the chat history and details
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;