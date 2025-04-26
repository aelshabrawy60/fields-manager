import React from 'react';
import Link from 'next/link';

function RenewalPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden">
        <div className="bg-green-600 p-6">
          <h2 className="text-white text-2xl font-bold text-right"> انتهي الاشتراك الخاص بك</h2>
        </div>
        
        <div className="p-6">
          <div className="mb-8 text-right">
            <p className="text-gray-700 text-lg mb-6">جدد اشتراكك الآن واستمر في الاستفادة من جميع المميزات</p>
          </div>
          
          <Link href={"https://wa.me/201061410951"} className="block w-full bg-green-600 hover:bg-green-700 text-center text-white font-bold py-3 px-4 rounded-md transition duration-300 text-lg mb-4">
            جدد اشتراكك الآن
          </Link>
        </div>

      </div>
    </div>
  );
}

export default RenewalPage;