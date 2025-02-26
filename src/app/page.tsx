"use client"
import AppointmentModal from '@/components/add_slot/AddSlot';
import ClosedSlotsTable from '@/components/Tabel/Table';
import React, { useState } from 'react';

const FieldSchedule: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [fieldId, setFieldId] = useState<string>("1");


  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(new Date(e.target.value));
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFieldId(e.target.value);
  };

  return (
    <div className="container mx-auto p-4 font-arabic" dir="rtl">
      <AppointmentModal minUnit={30}/>
      <div className="mb-6 bg-white p-6 rounded-xl shadow-lg border border-gray-100">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">جدول حجز الملعب</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="date-picker" className="block text-sm font-semibold text-gray-700">
              اختر التاريخ
            </label>
            <div className="relative">
              <input
                id="date-picker"
                type="date"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                value={selectedDate.toISOString().split('T')[0]}
                onChange={handleDateChange}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="field-selector" className="block text-sm font-semibold text-gray-700">
              اختر الملعب
            </label>
            <div className="relative">
              <select
                id="field-selector"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all appearance-none bg-white"
                value={fieldId}
                onChange={handleFieldChange}
              >
                <option value="1">الملعب الأول</option>
                <option value="2">الملعب الثاني</option>
                <option value="3">الملعب الثالث</option>
              </select>
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white p-md-6 rounded-xl shadow-lg border border-gray-100">
        <ClosedSlotsTable fieldId={fieldId} selectedDate={selectedDate} />
      </div>
    </div>
  );
};

export default FieldSchedule;
