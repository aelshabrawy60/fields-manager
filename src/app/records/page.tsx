"use client"

import Records from '@/components/Records'
import { useAuth } from '@/context/AuthContext'
import React, { useEffect } from 'react'
import SignInPage from '../signin/page'

function page() {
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
    <div>
        <Records groupId={groupId}/>
    </div>
  )
}

export default page