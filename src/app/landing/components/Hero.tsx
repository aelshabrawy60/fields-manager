import React from 'react'
import Link from 'next/link'
function Hero() {
  return (
    <section className="hero-gradient py-24 lg:py-32 px-4 overflow-hidden relative">
        <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div className="text-center lg:text-right">
                    <div className="ai-badge inline-flex mb-4">
                        <svg className="w-4 h-4 ml-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        الذكاء الاصطناعي
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                        <span className="block mb-2">أول نظام</span>
                        <span className="bg-gradient-to-l from-syncGreen-400 to-syncGreen-600 inline-block text-transparent bg-clip-text">إدارة حجوزات</span>
                        <span className="block mt-2">بالذكاء الاصطناعي</span>
                    </h1>
                    <p className="text-xl text-gray-300 mb-8 max-w-xl mx-auto lg:mr-0">
                        استمتع بإدارة حجوزاتك بشكل ذكي وفعّال مع نظام Sync الذي يعتمد على أحدث تقنيات الذكاء الاصطناعي لتحسين كفاءة عملك
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-4 sm:space-x-reverse">
                        <Link href={'/'} className="py-3 px-8 bg-syncGreen-600 hover:bg-syncGreen-700 text-white rounded-lg transition-colors duration-300 font-bold text-lg">
                            ابدأ الآن مجانًا
                        </Link>
                        <Link target='_blank' href={'https://wa.me/201061410951'} className="py-3 px-8 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors duration-300 font-bold text-lg flex gap-3 items-center justify-center">
                            <span>تواصل معنا</span>
                            <svg fill="#ffffff" height="20px" width="20px" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" viewBox="0 0 308 308" xmlSpace="preserve"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="XMLID_468_"> <path id="XMLID_469_" d="M227.904,176.981c-0.6-0.288-23.054-11.345-27.044-12.781c-1.629-0.585-3.374-1.156-5.23-1.156 c-3.032,0-5.579,1.511-7.563,4.479c-2.243,3.334-9.033,11.271-11.131,13.642c-0.274,0.313-0.648,0.687-0.872,0.687 c-0.201,0-3.676-1.431-4.728-1.888c-24.087-10.463-42.37-35.624-44.877-39.867c-0.358-0.61-0.373-0.887-0.376-0.887 c0.088-0.323,0.898-1.135,1.316-1.554c1.223-1.21,2.548-2.805,3.83-4.348c0.607-0.731,1.215-1.463,1.812-2.153 c1.86-2.164,2.688-3.844,3.648-5.79l0.503-1.011c2.344-4.657,0.342-8.587-0.305-9.856c-0.531-1.062-10.012-23.944-11.02-26.348 c-2.424-5.801-5.627-8.502-10.078-8.502c-0.413,0,0,0-1.732,0.073c-2.109,0.089-13.594,1.601-18.672,4.802 c-5.385,3.395-14.495,14.217-14.495,33.249c0,17.129,10.87,33.302,15.537,39.453c0.116,0.155,0.329,0.47,0.638,0.922 c17.873,26.102,40.154,45.446,62.741,54.469c21.745,8.686,32.042,9.69,37.896,9.69c0.001,0,0.001,0,0.001,0 c2.46,0,4.429-0.193,6.166-0.364l1.102-0.105c7.512-0.666,24.02-9.22,27.775-19.655c2.958-8.219,3.738-17.199,1.77-20.458 C233.168,179.508,230.845,178.393,227.904,176.981z"></path> <path id="XMLID_470_" d="M156.734,0C73.318,0,5.454,67.354,5.454,150.143c0,26.777,7.166,52.988,20.741,75.928L0.212,302.716 c-0.484,1.429-0.124,3.009,0.933,4.085C1.908,307.58,2.943,308,4,308c0.405,0,0.813-0.061,1.211-0.188l79.92-25.396 c21.87,11.685,46.588,17.853,71.604,17.853C240.143,300.27,308,232.923,308,150.143C308,67.354,240.143,0,156.734,0z M156.734,268.994c-23.539,0-46.338-6.797-65.936-19.657c-0.659-0.433-1.424-0.655-2.194-0.655c-0.407,0-0.815,0.062-1.212,0.188 l-40.035,12.726l12.924-38.129c0.418-1.234,0.209-2.595-0.561-3.647c-14.924-20.392-22.813-44.485-22.813-69.677 c0-65.543,53.754-118.867,119.826-118.867c66.064,0,119.812,53.324,119.812,118.867 C276.546,215.678,222.799,268.994,156.734,268.994z"></path> </g> </g></svg>
                        </Link>
                    </div>
                </div>
                
                <div className="relative">
                    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-xl relative z-10 transform transition-all duration-300 hover:-translate-y-2 hover:shadow-syncGreen-500/20">
                        <div className="absolute -top-3 -left-3 bg-syncGreen-600 rounded-lg py-1 px-3 text-sm font-bold text-white">
                            مدعوم بالذكاء الاصطناعي
                        </div>
                        
                        <div className="border-b border-gray-700 pb-4 mb-4">
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h3 className="font-bold text-xl">حجز ملعب #1</h3>
                                    <p className="text-gray-400">اليوم، 8:00 مساءً - 9:00 مساءً</p>
                                </div>
                                <div className="bg-syncGreen-600/20 text-syncGreen-400 rounded-full py-1 px-3 text-sm font-bold">
                                    تم التأكيد
                                </div>
                            </div>
                            
                            <div className="flex space-x-3 space-x-reverse">
                                <div className="bg-gray-700 rounded-full w-8 h-8 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-syncGreen-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                                <div className="bg-gray-700 rounded-full w-8 h-8 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-syncGreen-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                                <div className="bg-syncGreen-600 rounded-full w-8 h-8 flex items-center justify-center relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-syncGreen-400 opacity-20"></span>
                                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                            </div>
                        </div>
                        
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between">
                                <span className="text-gray-400">السعر</span>
                                <span className="font-bold">150 جنيه</span>
                            </div>
                        </div>
                        
                        <div className="flex justify-between">
                            <button className="py-2 px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors duration-300">
                                إلغاء
                            </button>
                            <button className="py-2 px-4 bg-syncGreen-600 hover:bg-syncGreen-700 text-white rounded-lg transition-colors duration-300">
                                تعديل الحجز
                            </button>
                        </div>
                    </div>
                    
                    <div className="absolute top-10 -right-8 transform -rotate-12 bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-xl w-64 hidden lg:block">
                        <div className="ai-badge mb-2">روبوت الذكاء الاصطناعي</div>
                        <div className="space-y-2 mb-3">
                            <div className="bg-gray-700 rounded-lg p-2 text-sm">
                                هل تريد حجز ملعب لكرة القدم؟
                            </div>
                            <div className="bg-syncGreen-600/20 text-syncGreen-400 rounded-lg p-2 text-sm">
                                نعم، أريد حجز ملعب الخميس القادم
                            </div>
                            <div className="bg-gray-700 rounded-lg p-2 text-sm">
                                رائع! سأحجز لك ملعب #2 يوم الخميس الساعة 7 مساءً، هل يناسبك ذلك؟
                            </div>
                        </div>
                    </div>
                    
                    <div className="absolute -bottom-12 -left-12 transform rotate-6 bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-xl hidden lg:block">
                        <div className="flex items-center space-x-3 space-x-reverse">
                            <div className="bg-syncGreen-600/20 rounded-full p-2">
                                <svg className="w-6 h-6 text-syncGreen-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M8 14C8 14 9.5 16 12 16C14.5 16 16 14 16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M9 9H9.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M15 9H15.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                            <div>
                                <p className="font-bold">تقييم تجربتك</p>
                                <div className="flex">
                                    <svg className="w-4 h-4 text-syncGreen-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                                    </svg>
                                    <svg className="w-4 h-4 text-syncGreen-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                                    </svg>
                                    <svg className="w-4 h-4 text-syncGreen-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                                    </svg>
                                    <svg className="w-4 h-4 text-syncGreen-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                                    </svg>
                                    <svg className="w-4 h-4 text-syncGreen-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
  )
}

export default Hero