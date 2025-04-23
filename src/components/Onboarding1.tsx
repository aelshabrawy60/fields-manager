import React from 'react'
import OnboardingSteps from './OnboardingSteps'
import { FaCheckCircle } from 'react-icons/fa';


function Onboarding1() {
  return (
    <div className='px-2 flex justify-center items-center'>
        <div className="max-w-3xl p-8 px-6 rounded-xl shadow-lg text-right rtl">
        <div className="flex items-center justify-center gap-4 mb-6 p-5 bg-green-50 rounded-lg">
            <FaCheckCircle className="text-green-500 text-3xl" />
            <h1 className="text-xl font-bold text-gray-800 m-0">
            لقد قمت بانشاء ملعبك الاول
            </h1>
        </div>
        
        <div className="mb-8 text-lg text-center text-gray-600 font-medium">
        الان قم بمشاركة الجدول لكي يستطيع اللاعبين حجز الملعب
        </div>
        
        <div className="mt-10">
            <OnboardingSteps currentStep={1} />
        </div>
        </div>
    </div>
  )
}

export default Onboarding1