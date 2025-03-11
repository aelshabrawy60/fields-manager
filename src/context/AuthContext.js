"use client"
// context/AuthContext.js
import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client';
const AuthContext = createContext()

export function AuthProvider({ children }) {
  const supabase = createClient();
  const [user, setUser] = useState(null)
  const [groupId, setGroupId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadUserData() {
      const { data: {user: userData } } = await supabase.auth.getUser()
      
      if (userData) {
        setUser(userData)
        
        // Fetch group ID just once
        const { data, error } = await supabase
          .from('Group')
          .select('id')
          .eq("user_id", userData.id)
          .single()
          
        if (data) setGroupId(data.id)
      }
      
      setLoading(false)
    }
    
    loadUserData()

  }, [supabase])
  
  return (
    <AuthContext.Provider value={{ user, groupId, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use the auth context
export function useAuth() {
  return useContext(AuthContext)
}