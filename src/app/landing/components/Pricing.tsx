import React from 'react'
import Link from 'next/link'


const pricingPlans =[
        {
            "id": "advanced",
            "name": "الباقة المتقدمة",
            "price": 430,
            "period": "شهرياً",
            "features": [
                "نظام ادارة الحجوزات",
                "حجز الي بالذكاء الاصطناعي",
                "بوت تليجرام",
                "1 ملعب",
                "دعم فني",
            ],
            "buttonText": "جرب مجانا",
            "popular": false,
            "highlightButton": false,
            "hasAI": true
        },
        {
            "id": "pro",
            "name": "الباقة الاحترافية",
            "price": 570,
            "period": "شهرياً",
            "features": [
                "نظام ادارة الحجوزات",
                "حجز الي بالذكاء الاصطناعي",
                "بوت تليجرام",
                "2 ملاعب",
                "اشعارات فورية",
                "دعم فني",
            ],
            "buttonText": "جرب مجانا",
            "popular": true,
            "highlightButton": true,
            "hasAI": true
        },
        {
            "id": "enterprise",
            "name": "باقة المؤسسات",
            "price": 870,
            "period": "شهرياً",
            "features": [
                "نظام ادارة الحجوزات",
                "حجز الي بالذكاء الاصطناعي",
                "بوت تليجرام",
                "4 ملاعب",
                "اشعارات فورية",
                "دعم فني",
            ],
            "buttonText": "جرب مجانا",
            "popular": false,
            "highlightButton": false,
            "hasAI": true
        }
]


function Pricing() {
  return (
    <section className="py-20 px-4 max-w-7xl mx-auto" id='pricing'>
        <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-l from-syncGreen-400 to-syncGreen-600 inline-block text-transparent bg-clip-text">باقات أسعار Sync</h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">اختر الباقة المناسبة لاحتياجاتك واستمتع بأفضل خدمات الحجز بالذكاء الاصطناعي</p>
        </div>

        <div id="pricing-cards" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => <div key={index} className='bg-gray-800 flex flex-col justify-between rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-syncGreen-500/20 hover:-translate-y-2 border border-gray-700 hover:border-syncGreen-500 group relative'>
                {plan.popular == true ? 
                    <div className="absolute top-0 left-0 right-0 bg-syncGreen-600 text-center py-1.5 text-sm font-bold">
                                الأكثر شعبية
                    </div> 
                : 
                    null
                }

                    <div className={`p-8 ${plan.popular ? 'pt-14' : ''}`}>
                        
                        <h3 className="text-2xl font-bold mb-4 text-syncGreen-400">{plan.name}</h3>
                        <div className="flex items-baseline mb-6">
                            <span className="text-4xl font-bold">{plan.price}</span>
                            <span className="mr-1 text-xl font-medium text-gray-300">جنيه مصري</span>
                            <span className="mr-2 text-gray-400 text-sm">/{plan.period}</span>
                        </div>
                        <ul className="space-y-4 mb-8">
                            {plan.features.map(feature => <li key={feature} className="flex items-center">
                                <svg className="h-5 w-5 text-syncGreen-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                <span className={feature.includes("الذكاء الاصطناعي") ? 'font-bold text-syncGreen-400' : ''}>{feature}</span>
                            </li>)}
                        </ul>
                    </div>
                    <div className="p-8 bg-gray-700/30">
                        <Link href={'/'} className={`w-full block text-center py-3 px-6 ${plan.highlightButton ? 'bg-syncGreen-600 hover:bg-syncGreen-700' : 'bg-gray-700 hover:bg-syncGreen-600'} text-white rounded-lg transition-colors duration-300 font-bold`}>
                            {plan.buttonText}
                        </Link>
                    </div>
            </div>)}
        </div>

        <div className="mt-16 text-center">
            <p className="text-gray-400 mb-4">هل تحتاج إلى المزيد من المعلومات؟</p>
            <a href="https://wa.me/201061410951" className="inline-flex items-center text-syncGreen-400 hover:text-syncGreen-300 font-medium">
                <span>تواصل مع فريق المبيعات</span>
                <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                </svg>
            </a>
        </div>
    </section>
  )
}

export default Pricing