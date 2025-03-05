// pages/index.tsx
import React from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Navbar from './components/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white font-[Tajawal]">
      <Navbar/>
      <Head>
        <title>Sync - إدارة حجوزات الملاعب</title>
        <meta name="description" content="نظام إدارة حجوزات الملاعب باستخدام الذكاء الاصطناعي" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Hero Section */}
      <section className="relative py-20 px-4 md:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-green-800/30 to-green-700/20 blur-3xl rounded-full transform -translate-y-1/2 opacity-20"></div>
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mt-[85px]">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-green-400 leading-tight">
              ادارة حجوزات الملاعب باسهل طريقة
            </h1>
            <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto text-gray-400">
              اجعل نظام sync يقوم بادارة الحجوزات مكانك عن طريق الواتس او التليجرام باستخدام الذكاء الاصطناعي
            </p>
            <button className="bg-gradient-to-r from-green-700 to-green-400 text-white font-bold py-3 px-8 rounded-full hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 transform hover:-translate-y-1">
              سجل الان
            </button>
          </div>
          <div className="mt-12 relative">
            <div className="absolute inset-0 bg-green-500/10 blur-2xl rounded-full"></div>
            <div className="relative bg-gray-800/60 p-2 rounded-2xl backdrop-blur-sm border border-gray-700/50 shadow-2xl">
              <div className="h-[300px] md:h-[500px] w-full bg-gray-700/30 rounded-xl flex items-center justify-center">
                <div className="text-gray-400 font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  فيديو توضيحي
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 md:px-8 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-green-900/10 to-green-900/10 blur-3xl rounded-full transform translate-y-1/3 opacity-30"></div>
        <div className="max-w-6xl mx-auto relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-16 text-center bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-500">
            المميزات
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "تسجيل المواعيد", desc: "تسجيل وتعديل وإلغاء المواعيد بسهولة", icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
              { title: "تسجيل اللاعبين", desc: "إدارة قاعدة بيانات اللاعبين بكفاءة", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" },
              { title: "تثبيت الحجوزات", desc: "جدولة أوقات ثابتة اسبوعيا", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
              { title: "الربط مع وسائل التواصل", desc: "اتصال سلس مع منصات التواصل الاجتماعي", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
              { title: "تخصيص كامل", desc: "خيارات تخصيص متقدمة للقواعد التي تناسب ملعبك", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" },
              { title: "توفير الوقت والجهد", desc: "يعمل 24 ساعة بشكل الي تماما", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
            ].map((feature, index) => (
              <div key={index} className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-700/50 hover:border-green-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/10 group">
                <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-full h-14 w-14 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={feature.icon} />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3 text-white group-hover:text-green-400 transition-colors duration-300">{feature.title}</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 md:px-8 relative ">
        <div className="absolute inset-0 bg-gradient-to-tl from-green-900/20 to-green-900/20 blur-3xl rounded-full transform -translate-y-1/2 opacity-30"></div>
        <div className="max-w-6xl mx-auto relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-16 text-center bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-500">
            كيف يعمل النظام
          </h2>
          <div className="flex flex-col md:flex-row gap-6 gap-y-14 items-center justify-center">
            {[
              { title: "يرسل اللاعب الطلب", desc: "يتواصل اللاعب عبر واتساب أو تليجرام لحجز الملعب", icon: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" },
              { title: "المعالجة الذكية", desc: "يقوم النظام بمعالجة الطلب باستخدام الذكاء الاصطناعي", icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" },
              { title: "تأكيد الحجز", desc: "إرسال تأكيد الحجز للاعب مع التفاصيل الكاملة", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
            ].map((step, index) => (
              <div key={index} className="flex-1 text-center relative">
                <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-full h-20 w-20 flex items-center justify-center mx-auto mb-6 relative z-10">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={step.icon} />
                  </svg>
                </div>
                
                <h3 className="text-xl font-bold mb-3 text-white">{step.title}</h3>
                <p className="text-gray-400 max-w-sm mx-auto">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-20 px-4 md:px-8 relative">
        <div className="max-w-6xl mx-auto relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-16 text-center bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-500">
            وسائل التواصل المدعومة
          </h2>
          <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
            <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/10 flex flex-col gap-8 items-center max-w-md w-full">
              <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-full h-20 w-20 flex items-center justify-center">
                <img src='cdnlogo.com_whatsapp-icon.svg' className='h-10 w-10'></img>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2 text-white">واتساب</h3>
              </div>
            </div>
            
            <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/10 flex flex-col gap-8 items-center max-w-md w-full">
              <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-full h-20 w-20 flex items-center justify-center">
                <img src='cdnlogo.com_telegram.svg' className='h-20 w-20'></img>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2 text-white">تليجرام</h3>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 md:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r blur-3xl rounded-full opacity-30"></div>
        <div className="max-w-4xl mx-auto relative z-10 bg-gradient-to-r from-gray-800/60 to-gray-900/60 backdrop-blur-lg rounded-3xl p-10 md:p-16 border border-gray-700/50">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-500">
              ابدأ الآن في إدارة ملعبك بكفاءة
            </h2>
            <p className="text-xl mb-10 text-gray-300 max-w-2xl mx-auto">
              سجل الان في قائمة الانتظار لتحصل علي 14 يوم مجانا
            </p>
            <button className="bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-4 px-10 rounded-full hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 transform hover:-translate-y-1 text-lg">
              سجل الان
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 md:px-8 bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <img src='logo.svg' className='w-28 mb-6'></img>
              <p className="text-gray-400 mt-2">نظام ذكي لإدارة حجوزات الملاعب</p>
            </div>
            <div className="flex space-x-6">
              
            </div>
          </div>
          <div className="mt-10 border-t border-gray-800 pt-8">
            <p className="text-gray-500 text-center">
              © {new Date().getFullYear()} Sync. جميع الحقوق محفوظة
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}