import React from 'react';
import Link from 'next/link';

function Page() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden">
        <div className="bg-green-600 p-6">
          <h2 className="text-white text-2xl font-bold text-right">لقد انتهت الفترة التجريبية الخاصة بك</h2>
        </div>
        
        <div className="p-6">
          <div className="mb-8 text-right">
            <p className="text-gray-700 text-lg mb-6">قم بالاشتراك الان واحصل علي خصم 10% علي الباقات الشهرية والسنوية</p>
            
            <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">خصم 10%</span>
                <h3 className="font-bold text-green-800">الباقات الشهرية</h3>
              </div>
              <div className="text-green-700 text-right mb-2">كل المميزات المتاحة</div>
              <div className="text-green-700 text-right">دعم فني على مدار الساعة</div>
            </div>
            
            <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">خصم 10%</span>
                <h3 className="font-bold text-green-800">الباقات السنوية</h3>
              </div>
              <div className="text-green-700 text-right mb-2">توفير إضافي مقارنة بالاشتراك الشهري</div>
              <div className="text-green-700 text-right">كل المميزات المتاحة</div>
            </div>
          </div>
          
          <Link href={"https://wa.me/201061410951"} className="block w-full bg-green-600 hover:bg-green-700 text-center text-white font-bold py-3 px-4 rounded-md transition duration-300 text-lg">
            اشترك الان
          </Link>
        </div>
        
        <div className="bg-gray-50 p-4 text-center">
          <p className="text-gray-500 text-sm">هل لديك استفسار؟ <a href="#" className="text-green-600 hover:underline">تواصل معنا</a></p>
        </div>
      </div>
    </div>
  );
}

export default Page;