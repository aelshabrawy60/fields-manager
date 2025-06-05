"use client"
import AddPaymentGate from '@/components/Payments/AddPaymentGate'
import PaymentGates from '@/components/Payments/PaymentGates'
import React, { useEffect } from 'react'
import { useAuth } from '@/context/AuthContext';
import Loading from '@/components/Loading';
import SignInPage from '@/app/signin/page';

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
        <PaymentGates groupId={groupId}/>
    </div>
  )
}

export default page