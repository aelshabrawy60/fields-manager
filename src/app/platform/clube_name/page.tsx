"use client"
import { useAuth } from '@/context/AuthContext'
import React, { useEffect, useState } from 'react'
import SignInPage from '@/app/signin/page'
import Loading from '@/components/Loading'
import { supabase } from '@/lib/supabase';

function ClubSettingsPage() {
  const [clubName, setClubName] = useState<string>("")
  const [originalName, setOriginalName] = useState<string>("")
  const [isUpdating, setIsUpdating] = useState<boolean>(false)
  const [statusMessage, setStatusMessage] = useState<{type: 'success' | 'error', text: string} | null>(null)
  const {user, groupId, loading} = useAuth()

  useEffect(() => {
    async function fetchClubDetails() {
      if (groupId) {
        const { data, error } = await supabase
          .from("Group")
          .select("name")
          .eq("id", groupId)
          .single();
        
        if (data && !error) {
          setClubName(data.name);
          setOriginalName(data.name);
        }
      }
    }
    
    fetchClubDetails();
  }, [groupId])

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setClubName(e.target.value);
    setStatusMessage(null);
  }

  async function updateName() {
    if (!clubName.trim()) {
      setStatusMessage({type: 'error', text: 'لا يمكن أن يكون اسم النادي فارغًا'});
      return;
    }
    
    setIsUpdating(true);
    setStatusMessage(null);
    
    try {
      const {data, error} = await supabase
        .from("Group")
        .update({"name": clubName})
        .eq("id", groupId);
      
      if (error) {
        setStatusMessage({type: 'error', text: error.message});
      } else {
        setStatusMessage({type: 'success', text: 'تم تحديث اسم النادي بنجاح!'});
        setOriginalName(clubName);
      }
    } catch (err) {
      setStatusMessage({type: 'error', text: 'حدث خطأ غير متوقع'});
    } finally {
      setIsUpdating(false);
    }
  }

  if(loading){
    return <Loading/>
  }
  
  if(!loading && !user){
    return <SignInPage/>
  }
  
  return (
    <div className="max-w-2xl mx-auto p-6" dir="rtl">
      <div className="bg-white shadow-md rounded-lg p-6">
        
        <div className="space-y-4">
          <div>
            <label 
              htmlFor="clubName" 
              className="block text-sm font-medium mb-1 text-gray-700"
            >
              اسم النادي
            </label>
            <input
              id="clubName"
              type="text"
              value={clubName}
              onChange={handleNameChange}
              placeholder="أدخل اسم النادي"
              className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isUpdating}
            />
            <p className="text-sm text-gray-500 mt-1">
              سيتم عرض هذا الاسم لجميع الأعضاء
            </p>
          </div>
          
          {statusMessage && (
            <div className={`p-3 rounded-md text-sm ${
              statusMessage.type === 'success' 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {statusMessage.text}
            </div>
          )}
          
          <div className="flex justify-start mt-6">
            <button
              onClick={updateName}
              disabled={isUpdating || clubName === originalName || !clubName.trim()}
              className={`px-4 py-2 rounded-md text-white font-medium ${
                isUpdating || clubName === originalName || !clubName.trim()
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 transition-colors'
              }`}
            >
              {isUpdating ? 'جارِ التحديث...' : 'تحديث اسم النادي'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ClubSettingsPage