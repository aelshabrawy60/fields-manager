"use client"

import Records from '@/components/Records'
import { useAuth } from '@/context/AuthContext'
import React, { useEffect } from 'react'
import SignInPage from '@/app/signin/page'
import Loading from '@/components/Loading'
import VerifyPhone from '@/components/VerifyPhone'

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
        <Records groupId={groupId}/>
    </div>
  )
}

export default page