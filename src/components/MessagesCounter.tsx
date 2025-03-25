import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

const MessagesCounter = () => {
  const [count, setCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { user, groupId, loading: authLoading } = useAuth();

  const fetchCount = async () => {
    if (!groupId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase
        .from('Group')
        .select('messages_count')
        .eq('id', groupId)
        .single();

      if (error) throw error;
      
      setCount(data?.messages_count || 0);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch message count');
      console.error('Error fetching message count:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && groupId) {
      fetchCount();
    }
  }, [groupId, authLoading]);

  const handleRefresh = () => {
    fetchCount();
  };

  return (
    <div dir="rtl" className="bg-white rounded-lg shadow p-4 transition-all duration-300 hover:shadow-md border border-gray-100">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-medium text-gray-600">استهلاك الرسائل اليوم</h3>
        <button 
          onClick={handleRefresh}
          disabled={isLoading || authLoading}
          className="text-green-500 hover:text-green-700 focus:outline-none transition-colors duration-200"
          aria-label="تحديث"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {authLoading || isLoading ? (
        <div className="animate-pulse flex justify-between items-center">
          <div className="h-6 bg-gray-200 rounded mb-2 w-24"></div>
          <div className="h-2 bg-gray-200 rounded w-16"></div>
        </div>
      ) : error ? (
        <div className="flex items-center text-red-500 text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>حدث خطأ أثناء التحميل</span>
        </div>
      ) : (
        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-gray-800">{count}</div>
          <div className="text-xs text-gray-500">رسالة</div>
        </div>
      )}
    </div>
  );
};

export default MessagesCounter;