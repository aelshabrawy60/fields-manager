"use client"
import AddField from '@/components/AddField'
import React from 'react'
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import SignInPage from '@/app/signin/page';
import Loading from '@/components/Loading';
import { supabase } from '@/lib/supabase';
import CreateSharedTabel from '@/components/CreateSharedTabel';
import { redirect } from "next/navigation";


function page() {
  const {user, groupId, loading} = useAuth()

  useEffect(()=>{

  }, [groupId])

  if(loading){
    return(
      <Loading/>
    )
  }
  if(!loading && !user){
    return <SignInPage/>
  }

  async function handleAddSharedTable(link: string){
    const {data, error} = await supabase.from("profiles").update({onboarding_step: 2, onboarding_table_link: link}).eq("group_id", groupId)
    window.location.href = "/platform/tabels";
  }
  return (
    <div className='p-4'>
        <CreateSharedTabel onAdd={handleAddSharedTable} onBoard={true}/>
    </div>
  )
}

export default page