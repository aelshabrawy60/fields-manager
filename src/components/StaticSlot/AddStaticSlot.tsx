"use client";
import React, { useState, useEffect } from 'react';

interface AddStaticSlotProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormData {
  name: string;
  phone: string;
  day: number;
  from: string;
  to: string;
  currentDate: string;
  tableId: number;
  groupId: number;
  occurrenceOffset: number;  // Added this field for the API
}

const AddStaticSlot: React.FC<AddStaticSlotProps> = ({ isOpen, onClose, onSuccess }) => {
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [selectedDay, setSelectedDay] = useState<number>(1); // Default to Monday
    const [weekOption, setWeekOption] = useState<'next' | 'afterNext' | 'thirdNext'>('next');
    const [fromTime, setFromTime] = useState('18:00'); // Default 6:00 PM
    const [toTime, setToTime] = useState('19:00');     // Default 7:00 PM

    const getCurrentDateTime = () => {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    };

    // Convert week option to occurrence offset
    const getOccurrenceOffset = (option: 'next' | 'afterNext' | 'thirdNext'): number => {
      switch (option) {
        case 'next': return 0;
        case 'afterNext': return 1;
        case 'thirdNext': return 2;
        default: return 0;
      }
    };

    // Format time for display (24h to 12h)
    const formatTimeFor12h = (time24h: string): string => {
      const [hours, minutes] = time24h.split(':');
      const hoursNum = parseInt(hours);
      let period = 'صباحاً';
      let hours12 = hoursNum;
      
      if (hoursNum >= 12) {
        period = 'مساءً';
        hours12 = hoursNum === 12 ? 12 : hoursNum - 12;
      }
      if (hours12 === 0) hours12 = 12;
      
      return `${hours12}:${minutes} ${period}`;
    };

    const [formData, setFormData] = useState<FormData>({
      name: '',
      phone: '',
      day: selectedDay,
      from: fromTime,
      to: toTime,
      currentDate: getCurrentDateTime(),
      tableId: 1,
      groupId: 1,
      occurrenceOffset: getOccurrenceOffset(weekOption)
    });
    
    // Update the form data whenever selectedDay or weekOption changes
    useEffect(() => {
      setFormData(prev => ({
        ...prev,
        day: selectedDay,
        occurrenceOffset: getOccurrenceOffset(weekOption)
      }));
    }, [selectedDay, weekOption]);

    // Update form data when time changes
    useEffect(() => {
      setFormData(prev => ({
        ...prev,
        from: fromTime,
        to: toTime,
      }));
    }, [fromTime, toTime]);
    
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError(null);

      try {
        console.log("Submitting data:", formData);
        const response = await fetch('/api/add_static_slot', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          throw new Error(errorData?.message || 'Failed to add static slot');
        }

        onSuccess();
        onClose();
      } catch (err) {
        console.error('Error adding static slot:', err);
        setError(err instanceof Error ? err.message : 'Failed to add static slot. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (!isOpen) return null;
    
    // Arabic day names for display
    const arabicDays = [
      'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
    ];

    // Week options in Arabic
    const weekOptionLabels = {
      next: 'القادم',
      afterNext: 'بعد القادم',
      thirdNext: 'بعد بعد القادم'
    };

    // Common time slots for quick selection
    const commonTimeSlots = [
      { from: '16:00', to: '17:00', label: '4 - 5 م' },
      { from: '17:00', to: '18:00', label: '5 - 6 م' },
      { from: '18:00', to: '19:00', label: '6 - 7 م' },
      { from: '19:00', to: '20:00', label: '7 - 8 م' },
      { from: '20:00', to: '21:00', label: '8 - 9 م' },
      { from: '21:00', to: '22:00', label: '9 - 10 م' },
    ];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-auto">
        <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-xl" dir="rtl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-indigo-700">إضافة حجز مثبت</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Customer Information */}
            <div className="p-4 bg-indigo-50 rounded-md">
              <h3 className="text-lg font-medium text-indigo-700 mb-3">معلومات العميل</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                  <input
                    type="text"
                    required
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                  <input
                    type="tel"
                    required
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Slot Information */}
            <div className="p-4 bg-indigo-50 rounded-md">
              <h3 className="text-lg font-medium text-indigo-700 mb-3">تفاصيل الحجز</h3>
              
              {/* Day Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">اليوم</label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                    <div 
                      key={day}
                      className={`p-2 rounded-md cursor-pointer transition text-center ${
                        selectedDay === day 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-white text-gray-700 hover:bg-indigo-100'
                      }`}
                      onClick={() => setSelectedDay(day)}
                    >
                      {arabicDays[day]}
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Week Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ البدء</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.entries(weekOptionLabels) as [keyof typeof weekOptionLabels, string][]).map(([key, label]) => (
                    <div 
                      key={key}
                      className={`p-2 rounded-md cursor-pointer transition text-center flex-1 ${
                        weekOption === key 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-white text-gray-700 hover:bg-indigo-100'
                      }`}
                      onClick={() => setWeekOption(key)}
                    >
                      {arabicDays[selectedDay]} {label}
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-sm text-indigo-700 bg-indigo-100 p-2 rounded-md text-center">
                  سيتم الحجز في {arabicDays[selectedDay]} {weekOptionLabels[weekOption]}
                </div>
              </div>

              {/* Time Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">وقت الحجز</label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {commonTimeSlots.map((slot, index) => (
                    <div 
                      key={index}
                      className={`p-2 text-center rounded-md cursor-pointer transition ${
                        fromTime === slot.from && toTime === slot.to
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-white text-gray-700 hover:bg-indigo-100 border border-gray-200'
                      }`}
                      onClick={() => {
                        setFromTime(slot.from);
                        setToTime(slot.to);
                      }}
                    >
                      {slot.label}
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center bg-indigo-100 p-2 rounded-md mb-3">
                  <span className="text-indigo-700 font-medium ml-2">الوقت المحدد:</span>
                  <span className="text-indigo-900">{formatTimeFor12h(fromTime)} - {formatTimeFor12h(toTime)}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">من</label>
                    <input
                      type="time"
                      value={fromTime}
                      onChange={(e) => setFromTime(e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">إلى</label>
                    <input
                      type="time"
                      value={toTime}
                      onChange={(e) => setToTime(e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Table Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الملعب</label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((table) => (
                    <div 
                      key={table}
                      className={`p-2 rounded-md cursor-pointer transition text-center ${
                        formData.tableId === table 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-white text-gray-700 hover:bg-indigo-100 border border-gray-200'
                      }`}
                      onClick={() => setFormData({ ...formData, tableId: table })}
                    >
                      ملعب {table}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md">{error}</div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition"
                disabled={loading}
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition disabled:opacity-50 disabled:hover:bg-indigo-600"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin ml-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    جاري الإضافة...
                  </span>
                ) : 'إضافة الحجز'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
};

export default AddStaticSlot;