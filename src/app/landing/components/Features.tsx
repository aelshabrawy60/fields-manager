import React from 'react'

function Features() {
  return (
    <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
            <div className="absolute left-0 top-0 h-64 w-64 rounded-full bg-syncGreen-600 filter blur-3xl opacity-20"></div>
            <div className="absolute right-0 bottom-0 h-64 w-64 rounded-full bg-syncGreen-600 filter blur-3xl opacity-20"></div>
        </div>
        
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-l from-syncGreen-400 to-syncGreen-600 inline-block text-transparent bg-clip-text">مميزات نظام Sync</h2>
                <p className="text-xl text-gray-300 max-w-3xl mx-auto">استمتع بمجموعة من المميزات المتقدمة لإدارة الحجوزات بكفاءة عالية</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-syncGreen-500 transition-all duration-300 hover:shadow-xl hover:shadow-syncGreen-500/20 feature-card">
                    <div className="feature-icon bg-syncGreen-600/10 text-syncGreen-400 p-4 rounded-xl inline-block mb-4">
                        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M3 12H4M12 3V4M20 12H21M12 20V21M18.36 5.64L17.66 6.34M5.64 5.64L6.34 6.34M6.34 17.66L5.64 18.36M17.66 17.66L18.36 18.36" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-syncGreen-400">الحجز الذكي بالذكاء الاصطناعي</h3>
                    <p className="text-gray-300 mb-4">استخدم روبوت الذكاء الاصطناعي لتسهيل عملية الحجز وتوفير الوقت والجهد، حيث يمكنه التعامل مع طلبات الحجز واقتراح الأوقات المناسبة بشكل تلقائي.</p>
                    <div className="bg-gray-700 rounded-lg p-3 mt-4">
                        <div className="flex items-center mb-2">
                            <div className="bg-syncGreen-600 rounded-full w-4 h-4 ml-2"></div>
                            <p className="font-bold">معدل استجابة أعلى بنسبة 85%</p>
                        </div>
                        <p className="text-sm text-gray-400">يستجيب الذكاء الاصطناعي على مدار الساعة لضمان عدم فقدان أي عميل محتمل</p>
                    </div>
                </div>

                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-syncGreen-500 transition-all duration-300 hover:shadow-xl hover:shadow-syncGreen-500/20 feature-card">
                    <div className="feature-icon bg-syncGreen-600/10 text-syncGreen-400 p-4 rounded-xl inline-block mb-4">
                        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16 2H8C6.89543 2 6 2.89543 6 4V20C6 21.1046 6.89543 22 8 22H16C17.1046 22 18 21.1046 18 20V4C18 2.89543 17.1046 2 16 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M12 18H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-syncGreen-400">ربط متعدد المنصات</h3>
                    <p className="text-gray-300 mb-4">اربط نظام الحجز مع تطبيقات التواصل الاجتماعي والمراسلة مثل الواتساب والتليجرام لتصل إلى عملائك بسهولة.</p>
                    <div className="flex items-center mt-4 gap-4 flex-row-reverse">
                        <div className="bg-gray-700 rounded-full p-2">
                            <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M21.05 2.05a10.94 10.94 0 0 0-15.454 0A10.94 10.94 0 0 0 2.05 21.05L0 24l2.95-.774A10.94 10.94 0 0 0 21.05 2.05z"/>
                            </svg>
                        </div>
                        <div className="bg-gray-700 rounded-full p-2">
                            <svg className="w-6 h-6 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 4.56l-10 17.42L0 9.44l24-4.88z"/>
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-syncGreen-500 transition-all duration-300 hover:shadow-xl hover:shadow-syncGreen-500/20 feature-card">
                    <div className="feature-icon bg-syncGreen-600/10 text-syncGreen-400 p-4 rounded-xl inline-block mb-4">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1121 12.07M11 3v9h9"/>
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-syncGreen-400">تحليلات وتقارير فورية</h3>
                    <p className="text-gray-300 mb-4">احصل على تقارير مفصلة حول الأداء، عدد الحجوزات، الأوقات المزدحمة، وأكثر من خلال لوحة تحكم سهلة الاستخدام.</p>
                    <div className="bg-gray-700 rounded-lg p-3 mt-4">
                        <div className="flex items-center mb-2">
                            <div className="bg-syncGreen-600 rounded-full w-4 h-4 ml-2"></div>
                            <p className="font-bold">رؤية واضحة لأداء عملك</p>
                        </div>
                        <p className="text-sm text-gray-400">ساعد في اتخاذ قرارات استراتيجية مبنية على بيانات دقيقة</p>
                    </div>
                </div>
            </div>
        </div>
    </section>
  )
}

export default Features