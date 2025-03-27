import React, { useState } from 'react';

interface PlayerProps {
  id: number;
  name: string;
  phone: string;
  startDate: string;
  groupId: number;
  fieldId: number;
  fieldName: string | undefined;
  from: string;
  to: string;
  day: number;
  onDelete: (id: number) => void;
}

const StaticSlot: React.FC<PlayerProps> = ({ id, name, phone, startDate, groupId, fieldId, fieldName, from, to, day, onDelete }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getDayName = (day: number) => {
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    return days[day];
  };

  const formatTimeTo12Hour = (time: string) => {
    // Assuming time is in format "HH:MM" (24-hour)
    const [hourStr, minutes] = time.split(':');
    const hour = parseInt(hourStr, 10);
    
    if (hour < 12) {
      // Morning (AM)
      return `${hour === 0 ? 12 : hour}:${minutes} ص`;
    } else {
      // Evening (PM)
      return `${hour === 12 ? 12 : hour - 12}:${minutes} م`;
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/delete_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: id }),
      });

      if (response.ok) {
        onDelete(id);
        setIsModalOpen(false);
      } else {
        throw new Error('Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete slot. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
        {/* Green accent line */}
        <div className="h-1.5 bg-[#1db954]"></div>
        
        <div className="p-5">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
            <div className="text-right">
              <p className="text-xs font-medium text-gray-500 mb-1">الاسم</p>
              <p className="font-medium text-gray-900">{name}</p>
            </div>
            
            <div className="text-right">
              <p className="text-xs font-medium text-gray-500 mb-1">رقم الهاتف</p>
              <p className="font-medium text-gray-900 ">{phone}</p>
            </div>
            
            <div className="text-right">
              <p className="text-xs font-medium text-gray-500 mb-1">اليوم</p>
              <p className="font-medium text-gray-900">{getDayName(day)}</p>
            </div>
            
            <div className="text-right">
              <p className="text-xs font-medium text-gray-500 mb-1">الوقت</p>
              <p className="font-medium text-gray-900">
                <span className="text-[#1db954] font-semibold">{formatTimeTo12Hour(from)}</span>
                <span className="mx-1">-</span>
                <span>{formatTimeTo12Hour(to)}</span>
              </p>
            </div>
            
            <div className="text-right">
              <p className="text-xs font-medium text-gray-500 mb-1">الملعب</p>
              <p className="font-medium text-gray-900">{fieldName || "غير محدد"}</p>
            </div>
            
            <div className="flex items-end justify-end">
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 rounded-md text-white bg-gray-600 hover:bg-red-500 font-medium text-sm transition-all duration-200 flex items-center shadow-sm hover:shadow-md"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white ml-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    جاري المعالجة
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    حذف
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
          onClick={() => !isLoading && setIsModalOpen(false)}
        >
          <div 
            className="bg-white rounded-lg overflow-hidden max-w-md w-full mx-auto shadow-xl transform transition-all" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header with accent color */}
            <div className="bg-red-500 py-3 px-5">
              <h3 className="text-lg font-bold text-white">تأكيد الحذف</h3>
            </div>
            
            <div className="p-5">
              <div className="flex items-start mb-4">
                <div className="flex-shrink-0 ml-3">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-red-100 text-red-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-gray-700">
                    هل أنت متأكد أنك تريد حذف هذا الحجز لـ <span className="font-semibold text-gray-900">{name}</span>؟
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    لا يمكن التراجع عن هذا الإجراء.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-60 transition-colors flex items-center justify-center"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white ml-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      جاري الحذف
                    </>
                  ) : (
                    'تأكيد الحذف'
                  )}
                </button>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                  disabled={isLoading}
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add custom styles for RTL support */}
      <style jsx>{`
        .dir-ltr {
          direction: ltr;
          text-align: left;
        }
      `}</style>
    </>
  );
};

export default StaticSlot;