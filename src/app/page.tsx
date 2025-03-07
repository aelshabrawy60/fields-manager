"use client"
import { useState, useEffect } from 'react';
import AppointmentModal from '@/components/add_slot/AddSlot';
import ClosedSlotsTable from '@/components/Tabel/Table';
import { supabase } from '@/lib/supabase';
import { error } from 'console';

interface fieldsData{
  id: string,
  name: string,
  workingFrom: string,
  workingTo: string
  min_unit: number
}

const FieldSchedule = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [fieldId, setFieldId] = useState<string>("1");
  const [fieldMinUnit, setFieldMinUit] = useState<number>()
  const [fieldWorkingHours, setFieldWorkingHours] = useState<number[]>()
  const [fieldsData, setFieldsData] = useState<fieldsData[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  async function fetchFieldsData(groupId: number = 1){
    try {
      const {data, error} = await supabase.from("Fields").select("id, name, working_from, working_to, min_unit").eq("group_id" , groupId)
      
      if (error) {
        throw error;
      }

      const mappedData = (data || []).map(field => ({
        id: field.id,
        name: field.name,
        workingFrom: field.working_from,
        workingTo: field.working_to,
        min_unit: field.min_unit
      }))

      console.log(mappedData)
      setFieldsData(mappedData)
    } catch (err) {
      console.error('Error fetching fields data:', err)
      setFieldsData([])
    }
  }

  // Fetch fields data on component mount
  useEffect(() => {
    fetchFieldsData()
  }, [])

  useEffect(() => {
    console.log("hi")
    console.log("fieldsData", fieldsData)
  }, [fieldsData])
  // Loading simulation when changing filters
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, [fieldId, selectedDate]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(new Date(e.target.value));
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFieldId(e.target.value);
  };

  return (
    <div className="container mx-auto p-4 font-arabic" dir="rtl">
      {/* Filters Section */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-6 transition-all hover:shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="relative group">
              <input
                id="date-picker"
                type="date"
                className="w-full p-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                value={selectedDate.toISOString().split('T')[0]}
                onChange={handleDateChange}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="relative">
              <select
                id="field-selector"
                className="w-full p-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all appearance-none bg-white"
                value={fieldId}
                onChange={handleFieldChange}
              >
                {fieldsData.map(field => (
                  <option key={field.id} value={field.id}>{field.name}</option>
                ))}
              </select>
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          <div className='w-full'>
            <AppointmentModal minUnit={fieldsData.find(field => field.id == fieldId)?.min_unit}/>
          </div>
        </div>
      </div>

      {/* Table Section */}
       
        
      <div className={`transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        <ClosedSlotsTable fieldId={fieldId} selectedDate={selectedDate} minUnit={fieldsData.find(field => field.id == fieldId)?.min_unit} workingFrom={extractHour(fieldsData.find(field => field.id == fieldId)?.workingFrom)} workingTo={extractHour(fieldsData.find(field => field.id == fieldId)?.workingTo)} />
      </div>
    </div>
  );
};

export default FieldSchedule;


function extractHour(timeString: string | undefined) {
  // Split the time string at the colon and take the first part
  const hourString = timeString?.split(':')[0];
  
  // Convert the hour string to a number
  return parseInt(hourString || "0", 10);
}