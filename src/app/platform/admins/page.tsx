"use client"

import AddAdminModal from '@/components/AddAdminModal'
import AdminList from '@/components/AdminList'
import { useAuth } from '@/context/AuthContext'
import React, { useEffect } from 'react'
import SignInPage from '@/app/signin/page'
import Loading from '@/components/Loading'

function page() {
    const {user, groupId, role, loading} = useAuth()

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
    <div className='p-5'>
        <AddAdminModal groupId={groupId}/>
        <AdminList groupId={groupId}/>
    </div>
  )
}

export default page