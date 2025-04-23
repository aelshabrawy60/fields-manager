"use client"
import AddField from '@/components/AddField'
import React, { useState } from 'react'
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import SignInPage from '@/app/signin/page';
import Loading from '@/components/Loading';
import { supabase } from '@/lib/supabase';
import { redirect } from "next/navigation";

function Page() {
  const {user, groupId, loading} = useAuth()
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    // Your effect logic here
  }, [groupId])

  if(loading){
    return <Loading/>
  }
  
  if(!loading && !user){
    return <SignInPage/>
  }

  const delay = (ms:number) => new Promise((resolve) => setTimeout(resolve, ms));

  async function handleFieldAdd() {
    try {
      setIsUpdating(true);
      const { data, error } = await supabase
        .from("profiles")
        .update({ onboarding_step: 1 })
        .eq("group_id", groupId);
      
      if(error) {
        console.error("Update error:", error);
        return; // Return early if there's an error
      }
      
      console.log("Update successful:", data);
      window.location.href = "/platform/tabels";
    } catch (err) {
      console.error("Something went wrong:", err);
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className='p-4'>
      <AddField 
        onFieldAdded={handleFieldAdd} 
        fieldsData={[]} 
        groupId={groupId} 
        onBoard={true}
      />
      {isUpdating && <p>Updating...</p>}
    </div>
  )
}

export default Page