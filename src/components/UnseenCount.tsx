import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase';

interface unseenCountProps {
  groupId: number
}

const UnseenCount: React.FC<unseenCountProps> = ({ groupId }) => {
  const [unseenCount, setUnseenCount] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(true)

  async function fetchUnseenCount() {
    try {
      const { data, error } = await supabase
        .from("Group")
        .select("unseen_count")
        .eq("id", groupId)
        .single();

      if (error) {
        console.error("Error fetching unseen count:", error);
        return;
      }

      // Set the unseen count (use 0 if it's null)
      setUnseenCount(data.unseen_count || 0);
    } catch (err) {
      console.error("Failed to fetch unseen count:", err);
    } finally {
      setLoading(false);
    }
  }

  

  useEffect(() => {
    fetchUnseenCount();
    
  }, [groupId]);

  if (loading) {
    return (
      <div className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-200">
        <div className="w-3 h-3 border-2 border-t-green-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Only show the badge if there are unseen messages
  if (unseenCount === 0) {
    return null;
  }

  return (
    <div 
      className="flex items-center justify-center min-w-6 h-6 px-1 rounded-full bg-green-500 text-white text-xs font-bold"
      onClick={(e) => {
        e.stopPropagation(); // Prevent triggering parent click events
      }}
    >
      {unseenCount > 99 ? '99+' : unseenCount}
    </div>
  );
}

export default UnseenCount