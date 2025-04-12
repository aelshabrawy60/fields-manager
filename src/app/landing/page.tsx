// pages/index.tsx
import React from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Pricing from './components/Pricing';
import Features from './components/Features';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-white font-[Tajawal]">
      <Navbar/>
      <Head>
        <title>Sync - إدارة حجوزات الملاعب</title>
        <meta name="description" content="نظام إدارة حجوزات الملاعب باستخدام الذكاء الاصطناعي" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Hero Section */}
      <Hero/>

      {/* Features Section */}
      <section id='features' className="py-20 px-4 md:px-8 relative">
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

      <Pricing/>

      {/* CTA Section */}
      <section className="py-20 px-4 md:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r blur-3xl rounded-full opacity-30"></div>
        <div className="max-w-4xl mx-auto relative z-10 bg-gradient-to-r from-gray-800/60 to-gray-900/60 backdrop-blur-lg rounded-3xl p-10 md:p-16 border border-gray-700/50">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-500">
              ابدأ الآن في إدارة ملعبك بكفاءة
            </h2>
            <p className="text-xl mb-10 text-gray-300 max-w-2xl mx-auto">
              سجل الان واحصل علي 14 يوم مجانا
            </p>
            <Link href={'/'} className="bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-4 px-10 rounded-full hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 transform hover:-translate-y-1 text-lg">
              سجل الان
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 md:px-8 bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-center items-center">
            <div className="mb-6 md:mb-0 flex flex-col items-center">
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