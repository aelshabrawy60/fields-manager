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
      <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-gray-500">الاسم</p>
            <p className="font-medium">{name}</p>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm text-gray-500">رقم الهاتف</p>
            <p className="font-medium">{phone}</p>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm text-gray-500">اليوم</p>
            <p className="font-medium">{getDayName(day)}</p>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm text-gray-500">الوقت</p>
            <p className="font-medium">{formatTimeTo12Hour(from)} - {formatTimeTo12Hour(to)}</p>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm text-gray-500">الملعب</p>
            <p className="font-medium">{fieldName}</p>
          </div>
          
          <div className="flex items-end justify-end">
            <button
              onClick={() => setIsModalOpen(true)}
              className="text-red-600 hover:text-red-800 font-medium text-sm transition-colors duration-200"
              disabled={isLoading}
            >
              {isLoading ? 'جاري الحذف...' : 'حذف'}
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-auto">
            <h3 className="text-lg font-bold mb-4">تأكيد الحذف</h3>
            <p className="mb-6 text-gray-600">
              هل أنت متأكد أنك تريد حذف هذا الحجز لـ {name}؟
              لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                disabled={isLoading}
              >
                إلغاء
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? 'جاري الحذف...' : 'حذف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StaticSlot;