"use client"

// pages/registration-success.js
import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';

export default function RegistrationSuccess() {
  useEffect(() => {
    // Create confetti effect
    const colors = ['#1db954', '#134e5e', '#ff9f43', '#ffffff'];
    const celebrationEl = document.getElementById('celebration');
    
    if (celebrationEl) {
      for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.animationDuration = Math.random() * 3 + 3 + 's';
        celebrationEl.appendChild(confetti);
      }
    }
  }, []);

  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-gradient-to-br from-[#134e5e] to-[#1db954] flex justify-center items-center py-5 p-2">
      <Head>
        <title>تم التسجيل بنجاح | نظام حجز الملاعب الذكي</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="bg-white/95 rounded-3xl w-full max-w-[550px] shadow-2xl overflow-hidden text-center">
        <div className="bg-gradient-to-l from-[#1db954] to-[#134e5e] text-white p-8 relative overflow-hidden">
          <div className="relative">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-5 text-5xl text-[#1db954] shadow-lg animate-fadeInDown">
              <svg className="animate-scaleIn opacity-0 scale-0" width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 13L9 17L19 7" stroke="#1db954" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="text-3xl mb-2 animate-fadeIn">تم التسجيل بنجاح!</h1>
          </div>
        </div>
        
        <div className="p-8">
          <div className="mb-6 leading-relaxed text-[#555] text-lg animate-fadeIn">
            شكراً لتسجيلك في نظام حجز الملاعب الذكي. لقد تم إضافتك إلى قائمة الانتظار وسنقوم بالتواصل معك فور جهوزية النظام للاستخدام.
          </div>
          
          <div className="bg-[rgba(29,185,84,0.1)] rounded-2xl p-5 my-5 border-r-4 border-[#1db954] text-right animate-slideIn">
            <h3 className="text-[#1db954] mb-2 font-bold">تذكير بالفترة التجريبية المجانية</h3>
            <p className="leading-relaxed">
              ستحصل على فترة تجريبية مجانية كاملة لمدة 14 يوماً بمجرد إطلاق النظام، تستطيع خلالها استكشاف جميع مميزات النظام واختبار كفاءته في إدارة ملعبك.
            </p>
          </div>
          
          <div className="mt-5 text-[#777] text-sm animate-fadeIn">
            إذا كان لديك أي استفسار، يرجى التواصل معنا عبر الواتس اب: +20 15 56549026
          </div>
        </div>
      </div>
      
      <div id="celebration" className="absolute -top-5 left-0 w-full h-full pointer-events-none z-10"></div>
      
      <style jsx global>{`
        @keyframes scaleIn {
          from { transform: scale(0); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        
        @keyframes fadeInDown {
          from { transform: translateY(-30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideIn {
          from { transform: translateX(30px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes bounceIn {
          0% { transform: scale(0.8); opacity: 0; }
          60% { transform: scale(1.05); }
          100% { transform: scale(1); opacity: 1; }
        }
        
        .animate-scaleIn {
          animation: scaleIn 0.5s 0.5s forwards;
        }
        
        .animate-fadeInDown {
          animation: fadeInDown 1s ease-out;
        }
        
        .animate-fadeIn {
          animation: fadeIn 1s ease-out;
        }
        
        .animate-slideIn {
          animation: slideIn 1s ease-out;
        }
        
        .animate-bounceIn {
          animation: bounceIn 1.5s ease;
        }
        
        .confetti {
          position: absolute;
          width: 10px;
          height: 10px;
          opacity: 0;
          animation: confetti 5s ease-in-out forwards;
        }
        
        @keyframes confetti {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        
        * {
          font-family: 'Tajawal', sans-serif;
        }
      `}</style>
    </div>
  );
}