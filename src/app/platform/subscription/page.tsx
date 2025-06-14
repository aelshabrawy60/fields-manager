"use client"
import SignInPage from '@/app/signin/page'
import Loading from '@/components/Loading'
import SubscriptionStatus from '@/components/SubscriptionStatus'
import { useAuth } from '@/context/AuthContext'
import React, { useEffect } from 'react'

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
  return (
    <div className='p-4'>
        <SubscriptionStatus groupId={groupId}/>
    </div>
  )
}

export default page