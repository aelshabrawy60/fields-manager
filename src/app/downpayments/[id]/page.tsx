"use client"
import React from 'react'
import { useParams } from 'next/navigation';

function page() {
  const params = useParams();
  const id = params.id as string;

  async function fetchPaymentData() {
    
  }
  return (
    <div>
        
    </div>
  )
}

export default page