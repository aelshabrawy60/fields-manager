"use client";
import StaticSlots from '@/components/StaticSlots';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import SignInPage from '../signin/page';

const StaticSlotsPage = () => {
  const {user, groupId, loading} = useAuth()

  useEffect(()=>{

  }, [groupId])

  if(loading){
    return(
      <div>loading...</div>
    )
  }
  if(!loading && !user){
    return <SignInPage/>
  }
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <StaticSlots groupId={groupId}/>
    </div>
  );
};

export default StaticSlotsPage;