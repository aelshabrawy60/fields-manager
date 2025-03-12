"use client"
import BotsViewer from '@/components/BotsViewer'
import { useAuth } from '@/context/AuthContext'
import React, { useEffect } from 'react'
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
    <div className='p-6'>
        <BotsViewer groupId={groupId}/>
        <div className="flex mt-10 flex-col md:flex-row items-center justify-center md:justify-end gap-3 bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 rtl">
            <span className="text-base md:text-lg font-medium text-center md:text-right mb-3 md:mb-0 order-first md:order-last">للأضافة او تعديل بوت حجز آلي يرجي التواصل معنا عبر واتساب</span>
            <a href="https://wa.me/201061410951" className="w-full md:w-auto flex items-center justify-center gap-2 bg-white text-green-600 px-4 py-3 md:py-2 rounded-md font-bold hover:bg-green-50 active:bg-green-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 md:h-5 md:w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                </svg>
                <span dir="ltr" className="text-base md:text-sm font-bold">+20 10 61410951</span>
            </a>
        </div>
    </div>
  )
}

export default page