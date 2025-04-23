import React from 'react'
import { motion } from 'framer-motion'
import { Check, ChevronRight } from 'lucide-react'
import Link from 'next/link'

interface OnboardingStepsProps {
  currentStep: number
}

const steps = [
  { id: 0, name: "قم بانشاء ملعبك", link: "/platform/onboard_field", buttonName: "انشاء" },
  { id: 1, name: "قم بمشاركة الجدول", link: "/platform/onboard_share", buttonName: "مشاركة" }
]

const OnboardingSteps: React.FC<OnboardingStepsProps> = ({ currentStep }) => {
  return (
    <div className="py-6 px-4 max-w-3xl mx-auto">
      <div className="flex flex-col gap-8">
        {steps.map((step, index) => {
          const isActive = currentStep >= step.id;
          const isComplete = currentStep > step.id;
          const isCurrentStep = currentStep === step.id;

          return (
            <div key={index} className="flex-1">
              <div className="flex items-center">
                {/* Step indicator */}
                <div className="relative">
                  <div
                    className={`flex items-center justify-center w-12 h-12 rounded-full border-2 ${
                      isActive 
                        ? 'bg-green-500 border-green-600 text-white' 
                        : 'border-gray-300 text-gray-500'
                    }`}
                  >
                    {isComplete ? (
                      <Check size={18} />
                    ) : (
                      <span className="text-md font-medium">{step.id + 1}</span>
                    )}
                  </div>
                </div>

                {/* Step name */}
                <div className="mr-4 flex-1">
                  <span className={`text-md font-medium ${
                    isActive ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {step.name}
                  </span>
                  
                  {/* Button for current step */}
                  {isCurrentStep && (
                    <Link href={step.link}
                      className="mt-2 w-fit flex items-center text-md font-medium text-white bg-green-500 hover:bg-green-600 px-4 py-2 rounded-md transition-colors duration-200"
                    >
                      {step.buttonName}
                      <ChevronRight size={16} className="mr-1" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden sm:block w-full flex-1 mt-2">
                  <div className={`h-1 ${
                    currentStep > step.id ? 'bg-green-500' : 'bg-gray-200'
                  } transition-all duration-300`}></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OnboardingSteps