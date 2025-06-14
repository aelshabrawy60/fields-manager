"use client"
import { useState, useEffect } from 'react';
import AppointmentModal from '@/components/add_slot/AddSlot';
import ClosedSlotsTable from '@/components/Tabel/Table';
import { createClient } from '@/utils/supabase/client';
import SignInPage from '@/app/signin/page';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Onboarding0 from '@/components/Onboarding0';
import Onboarding1 from '@/components/Onboarding1';
import Onboarding2 from '@/components/Onboarding2';
import FieldSelector from '@/components/FieldSelector';
import FullDayTable from '@/components/Tabel/FullDayTable';

interface fieldsData{
  id: string,
  name: string,
  workingFrom: string,
  workingTo: string
  min_unit: number
  deposit_rule: string
  book_type: string,
  is_parent?: boolean
}

// Skeleton components
const SkeletonFilters = () => (
  <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-6 transition-all">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-10 bg-gray-200 rounded-lg animate-pulse"></div>
      <div className="h-10 bg-gray-200 rounded-lg animate-pulse"></div>
      <div className="h-10 bg-gray-200 rounded-lg animate-pulse"></div>
    </div>
  </div>
);

const SkeletonTable = () => (
  <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
    <div className="mb-4 h-8 bg-gray-200 w-1/4 rounded animate-pulse"></div>
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-8 bg-gray-200 rounded animate-pulse"></div>
        ))}
      </div>
      {[...Array(8)].map((_, i) => (
        <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
      ))}
    </div>
  </div>
);

const FieldSchedule = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [fieldId, setFieldId] = useState<string>("");
  const [fieldMinUnit, setFieldMinUit] = useState<number>()
  const [fieldWorkingHours, setFieldWorkingHours] = useState<number[]>([0,0])
  const [fieldsData, setFieldsData] = useState<fieldsData[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingFields, setIsLoadingFields] = useState<boolean>(true)
  const [currentOnBoardSteps, setCurrentOnBoardSteps] = useState<number>()
  const router = useRouter();
  const {user, groupId, role ,loading, onboardStep, onboardTableLink, isSubscriptionValid, isFreeTrail, warning} = useAuth()
  const supabase = createClient();

  
  async function fetchFieldsData(groupId: number) {
    try {
      setIsLoadingFields(true)
      const {data, error} = await supabase
        .from("Fields")
        .select("*")
        .eq("group_id", groupId)
        .eq("type", "separate")
        .order('id', { ascending: true }) // Sort by id in ascending order
      
      if (error) {
        throw error;
      }
  
      const mappedData = (data || []).map(field => ({
        id: field.id,
        name: field.name,
        workingFrom: field.working_from,
        workingTo: field.working_to,
        min_unit: field.min_unit,
        deposit_rule: field.deposit_rule,
        book_type: field.book_type,
        is_parent: field.is_parent
      }))
  
      console.log("mapped data", mappedData)
      setFieldsData(mappedData)
      
      // Set the initial fieldId to the first field's id if available
      if (mappedData.length > 0 && !fieldId) {
        setFieldId(mappedData[0].id);
      }
      setIsLoadingFields(false)
    } catch (err) {
      console.log(err)
      console.error('Error fetching fields data:', err)
      setFieldsData([])
      setIsLoadingFields(false)
    }
  }

 
  // Fetch fields data on component mount
  useEffect(() => {
    if(!user || loading){
      return
    }
    fetchFieldsData(groupId)
  }, [groupId])

  useEffect(() => {
    const selectedField = fieldsData.find(field => field.id == fieldId);

    if (selectedField) {
      setFieldMinUit(selectedField.min_unit);
      setFieldWorkingHours([
        extractHour(selectedField.workingFrom),
        extractHour(selectedField.workingTo)
      ]);
    }
  }, [fieldsData, fieldId])
  
  // Loading simulation when changing filters
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 50);
    return () => clearTimeout(timer);
  }, [fieldId, selectedDate]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(new Date(e.target.value));
  };

  const handleFieldChange = (id:string) => {
    setFieldId(id);
  };


  if(user == null && !loading){
    router.push('/signin')
  }

  if(user && !isSubscriptionValid && !loading && !isFreeTrail){
    router.push('/platform/subscription')
  }

  if(user && !isSubscriptionValid && !loading && isFreeTrail){
    router.push('/platform/subscription')
  }

  if(onboardStep == 0){
    return <Onboarding0/>
  }

  if(onboardStep == 1){
    return <Onboarding1/>
  }

  if(onboardStep == 2){
    return <Onboarding2 groupId={groupId} link={onboardTableLink}/>
  }

  if (loading) {
    return (
      <div className="container mx-auto p-4 font-arabic" dir="rtl">
        <SkeletonFilters />
        <SkeletonTable />
      </div>
    );
  }
  
  

  // Check if fields exist after loading is complete
  if (!isLoadingFields && fieldsData.length === 0) {
    return (
      <div className="container mx-auto p-4 font-arabic" dir="rtl">
        <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 mb-6 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">لا توجد ملاعب متاحة</h2>
          <p className="text-gray-600 mb-6">لم يتم العثور على أي ملاعب. يرجى إنشاء ملعب جديد للبدء.</p>
          <Link 
            prefetch
            className="px-6 py-2 w-full bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-opacity-50"
            href='/platform/fields'
          >
            إنشاء ملعب جديد
          </Link>
        </div>
      </div>
    );
  }

  return (
    
    <div className="container mx-auto p-4 font-arabic" dir="rtl">
      {/* Filters Section */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-6 transition-all hover:shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="space-y-2">
            <div className="relative group">
              <input
                id="date-picker"
                type="date"
                className="w-full p-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                value={selectedDate.toLocaleDateString('en-CA')}
                onChange={handleDateChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <FieldSelector fields={fieldsData} selectedFieldId={fieldId} onChange={handleFieldChange}/>
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      {isLoading || isLoadingFields ? (
        <SkeletonTable />
      ) : (
        <div className="transition-opacity duration-300 opacity-100">
          {fieldsData.find(field=> field.id == fieldId)?.book_type == "day" ? 

            <FullDayTable 
            groupId={groupId} 
            fieldId={fieldId} 
            selectedDate={selectedDate} 
            minUnit={fieldMinUnit} 
            workingFrom={fieldWorkingHours[0]} 
            workingTo={fieldWorkingHours[1]} 
            depositType={fieldsData.find(field=> field.id == fieldId)?.deposit_rule}

            />
          :
            <ClosedSlotsTable 
              groupId={groupId} 
              fieldId={fieldId} 
              selectedDate={selectedDate} 
              minUnit={fieldMinUnit} 
              workingFrom={fieldWorkingHours[0]} 
              workingTo={fieldWorkingHours[1]} 
              depositType={fieldsData.find(field=> field.id == fieldId)?.deposit_rule}
              isParent={fieldsData.find(field=> field.id == fieldId)?.is_parent || false}
              
            />
          }
          
        </div>
      )}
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