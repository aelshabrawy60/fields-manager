"use client"
import PaymentsList from '@/components/Payments/PaymentsList'
import React, { useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import SignInPage from '@/app/signin/page'
import Loading from '@/components/Loading'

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
        <PaymentsList groupId={groupId}/>
    </div>
  )
}

export default page