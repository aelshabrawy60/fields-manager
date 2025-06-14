"use client";
import StaticSlots from '@/components/StaticSlots';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import SignInPage from '@/app/signin/page';
import Loading from '@/components/Loading';
import { useRouter } from 'next/router';

const StaticSlotsPage = () => {
  const {user, groupId, role, loading, onboardStep, onboardTableLink, isSubscriptionValid, isFreeTrail, warning} = useAuth()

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

  return (
    <div className="min-h-screen bg-gray-50 py-2">
      <StaticSlots groupId={groupId}/>
    </div>
  );
};

export default StaticSlotsPage;