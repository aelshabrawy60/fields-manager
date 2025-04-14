"use client"
import WithdrawsList from '@/components/WithdrawsList'
import { useAuth } from '@/context/AuthContext'
import React, { useEffect } from 'react'
import SignInPage from '@/app/signin/page'
import Loading from '@/components/Loading'
import CreateWithdraw from '@/components/CreateWithdraw'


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
    <div>
        <CreateWithdraw groupId={groupId}/>
        <WithdrawsList groupId={groupId}/>
    </div>
    
  )
}

export default page