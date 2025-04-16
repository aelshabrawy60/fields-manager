"use client"


import Players from '@/components/Players/players'
import { useAuth } from '@/context/AuthContext'
import React, { useEffect } from 'react'
import SignInPage from '@/app/signin/page'
import Loading from '@/components/Loading'
import VcfUploader from '@/components/VfcUploader'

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
        <Players groupId={groupId}/>
    </div>
  )
}

export default page