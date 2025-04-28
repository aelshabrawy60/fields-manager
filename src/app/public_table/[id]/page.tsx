"use client"
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

import AppointmentModal from '@/components/add_slot/AddSlot';
import ClosedSlotsTable from '@/components/Tabel/Table';
import DuoClosedSlotsTable from '@/components/Tabel/DuoClosedSlotsTable';
import { createClient } from '@/utils/supabase/client';
import SignInPage from '@/app/signin/page';
import { useAuth } from '@/context/AuthContext';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';
import Link from 'next/link';
import DateRangeDropdown from '@/components/DaysList';
import GroupCard from '@/components/Tabel/GroupCard';
import {AlertCircle } from 'lucide-react';
import FieldSelector from '@/components/FieldSelector';
import FullDayTable from '@/components/Tabel/FullDayTable';

interface fieldsData{
  id: string,
  name: string,
  workingFrom: string,
  workingTo: string
  min_unit: number
  need_deposit: boolean
  hour_deposit_amount: number
  depoist_wait_duration: number
  deposit_rule: string
  deposit_start_count: number
  manual_deposit: boolean,
  manual_deposit_message: string
  book_type: string
}
interface sharedTableData{
    id: number, 
    from: string,
    to: string,
    hashed_id: string,
    fields: number[],
    private: boolean,
    group_id: number,
    duo?: boolean
}

interface GroupData{
  primary_color: string,
  secondary_color: string,
  address: string,
  phone: string,
  logo: string
}

interface FullPageLoadingProps{
  p:string | null
}

const FullPageLoading:React.FC<FullPageLoadingProps> = ({p}) => (
  <div className="flex flex-col items-center justify-center h-screen w-full">
    <div className={`animate-spin rounded-full h-12 w-12 border-t-2 border-b-2`} style={{borderColor: `#${p}`}}></div>
    <div className='h-[120px] w-12'></div>
  </div>
);

const FieldSchedule = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [fieldId, setFieldId] = useState<string>("");
  const [fieldMinUnit, setFieldMinUit] = useState<number>()
  const [fieldWorkingHours, setFieldWorkingHours] = useState<number[]>([0,0])
  const [fieldsData, setFieldsData] = useState<fieldsData[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingSharedTable, setIsLoadingSharedTable] = useState<boolean>(true)
  const [sharedTableDate, setSharedTabelDate] = useState<sharedTableData>()
  const [groupData, setGroupData] = useState<GroupData>()
  const [isDatesVaid, setIsDatesValid] = useState<boolean>(false)
  const [isDatesValidating, setIsDatesValidating] = useState(true);

  const searchparams = useSearchParams()
  const params = useParams();
  const id = params.id as string;

  const p = searchparams.get('p')
  

  async function fetchSharedTableData() {
    console.log("p", p)
    try {
      setIsLoadingSharedTable(true);
      const response = await fetch(`/api/shared_tables?table_id=${id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch shared table data');
      }
      
      const data = await response.json();
      setSharedTabelDate(data.tables);
      setGroupData(data.group)
      setFieldsData(data.fields)
      if (data.fields.length > 0 && !fieldId) {
        setFieldId(data.fields[0].id);
      }
      setIsLoadingSharedTable(false);
    } catch (err) {
      console.error('Error fetching shared table data:', err);
      setIsLoadingSharedTable(false);
    }
  }


  // Fetch shared table data on component mount
  useEffect(() => {
    fetchSharedTableData();
  }, [id]);
  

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

  const handleDateChange = (date: string) => {
    setSelectedDate(new Date(date));
  };

  const handleFieldChange = (id:string) => {
    setFieldId(id);
  };
  
  function onCalcDays(status: boolean){
    setIsDatesValid(status)
    setIsDatesValidating(false);
  }
  // Show loading state while shared table data is being fetched
  if (isLoadingSharedTable) {
    return <FullPageLoading p={p}/>;
  }
  
  // Show error message if shared table data couldn't be loaded
  if (!sharedTableDate) {
    return (
      <div className="container mx-auto p-4 font-arabic" dir="rtl">
        <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 mb-6 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">عذرا هذا الرابط غير صالح</h2>
        </div>
      </div>
    );
  }

  // Check if fields exist after loading is complete
  if (!isLoadingSharedTable && fieldsData.length === 0) {
    return (
      <div className="container mx-auto p-4 font-arabic" dir="rtl">
        <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 mb-6 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">لا توجد ملاعب متاحة</h2>
        </div>
      </div>
    );
  }

  return (
    <div className={`container mx-auto p-4 font-arabic`}  dir="rtl">
      {/* Filters Section */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-6 transition-all hover:shadow-lg">
        <div className={`grid grid-cols-1 md:grid-cols-3 items-center ${!sharedTableDate.duo && !(fieldsData.length == 1) ? 'gap-6': ''} `} >
          <div className="space-y-2">
            <DateRangeDropdown onCalcDays={onCalcDays} from={sharedTableDate.from || ''} to={sharedTableDate.to || ''} onDateSelect={handleDateChange} color={groupData?.primary_color}/>
          </div>
          
          {!sharedTableDate.duo && !(fieldsData.length == 1) && (
            <div className="space-y-2">
              <div className="relative">
                <div className="relative">
                  <FieldSelector fields={fieldsData} selectedFieldId={fieldId} onChange={handleFieldChange} color={groupData?.primary_color}/>
                </div>
              </div>
            </div>
          )}
          
          {sharedTableDate.duo ? (
            <div className="space-y-2">
              <div className="flex flex-col gap-2">
                {fieldsData[0]?.need_deposit && fieldsData[0].deposit_rule == "all" && (
                  <div className="text-sm text-gray-600 mt-3">
                    <span className="font-bold">{fieldsData[0].name} - يتطلب دفع عربون :</span> {fieldsData[0].hour_deposit_amount} جنية
                  </div>
                )}
                {fieldsData[1]?.need_deposit && fieldsData[1].deposit_rule == "all" && (
                  <div className="text-sm text-gray-600">
                    <span className="font-bold">{fieldsData[1].name} - يتطلب دفع عربون :</span> {fieldsData[1].hour_deposit_amount} جنية
                  </div>
                )}
              </div>
              </div>
            ) : (
              <>
                {fieldsData.find(field=> field.id == fieldId)?.need_deposit && fieldsData.find(field=> field.id == fieldId)?.deposit_rule == "all" && (
                  <div className="text-sm text-gray-600 mt-3">
                    <span className="font-bold">يتطلب دفع عربون :</span> {fieldsData.find(field=> field.id == fieldId)?.hour_deposit_amount} جنية
                  </div>
                )}
              </>
            )}
        </div>
      </div>

      {/* Table Section */}
      {isLoading || isLoadingSharedTable || isDatesValidating ? (
        <FullPageLoading p={p}/>
      ) : (
        <>
          {isDatesVaid ? (
            <div className="transition-opacity duration-300 opacity-100">
              {isDatesVaid ? (
                <div className="transition-opacity duration-300 opacity-100">
                  {fieldsData[0].book_type == "day" ? 
                    <FullDayTable 
                      groupId={sharedTableDate.group_id || 0} 
                      fieldId={fieldId} 
                      selectedDate={selectedDate} 
                      minUnit={fieldMinUnit} 
                      workingFrom={fieldWorkingHours[0]} 
                      workingTo={fieldWorkingHours[1]} 
                      client={true}
                      needDeposit={fieldsData.find(field => field.id == fieldId)?.need_deposit}
                      depositAmount={fieldsData.find(field => field.id == fieldId)?.hour_deposit_amount}
                      depositType={fieldsData.find(field => field.id == fieldId)?.deposit_rule}
                      depositStartCount={fieldsData.find(field => field.id == fieldId)?.deposit_start_count}
                      isManualDeposit={fieldsData.find(field => field.id == fieldId)?.manual_deposit}
                      manual_deposit_message={fieldsData.find(field => field.id == fieldId)?.manual_deposit_message}
                      isPrivate={sharedTableDate.private}
                      primary_color={groupData?.primary_color}
                      secondary_color={groupData?.secondary_color}
                    />
                    :
                    sharedTableDate.duo ? (
                      <DuoClosedSlotsTable
                        groupId={sharedTableDate.group_id || 0}
                        field1Id={fieldsData[0].id}
                        field2Id={fieldsData[1].id}
                        field1Name={fieldsData[0].name}
                        field2Name={fieldsData[1].name}
                        selectedDate={selectedDate}
                        minUnit={fieldsData[0].min_unit}
                        workingFrom={extractHour(fieldsData[0].workingFrom)}
                        workingTo={extractHour(fieldsData[0].workingTo)}
                        client={true}
                        needDeposit1={fieldsData[0].need_deposit}
                        needDeposit2={fieldsData[1].need_deposit}
                        depositAmount={fieldsData[0].hour_deposit_amount}
                        depositType={fieldsData[0].deposit_rule}
                        depositStartCount={fieldsData[0].deposit_start_count}
                        isManualDeposit={fieldsData[0].manual_deposit}
                        manual_deposit_message={fieldsData[0].manual_deposit_message}
                        isPrivate={sharedTableDate.private}
                        primary_color={groupData?.primary_color}
                        secondary_color={groupData?.secondary_color}
                      />
                    ) : (
                      <ClosedSlotsTable 
                        groupId={sharedTableDate.group_id || 0} 
                        fieldId={fieldId} 
                        selectedDate={selectedDate} 
                        minUnit={fieldMinUnit} 
                        workingFrom={fieldWorkingHours[0]} 
                        workingTo={fieldWorkingHours[1]} 
                        client={true}
                        needDeposit={fieldsData.find(field => field.id == fieldId)?.need_deposit}
                        depositAmount={fieldsData.find(field => field.id == fieldId)?.hour_deposit_amount}
                        depositType={fieldsData.find(field => field.id == fieldId)?.deposit_rule}
                        depositStartCount={fieldsData.find(field => field.id == fieldId)?.deposit_start_count}
                        isManualDeposit={fieldsData.find(field => field.id == fieldId)?.manual_deposit}
                        manual_deposit_message={fieldsData.find(field => field.id == fieldId)?.manual_deposit_message}
                        isPrivate={sharedTableDate.private}
                        primary_color={groupData?.primary_color}
                        secondary_color={groupData?.secondary_color}
                      />
                    )
                  }
                </div>
              ) : null}
            </div>
          ): 
            <div className="flex flex-col items-center justify-center py-20 px-4 bg-gray-50 rounded-lg shadow-sm">
              <div className="bg-orange-100 rounded-full p-4 mb-4">
                <AlertCircle className="text-orange-500 w-10 h-10" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">هذا الرابط لا يحتوي علي أيام</h3>
              <p className="text-gray-600 mb-6 text-center max-w-md">لم يتم العثور على أي أيام مرتبطة بهذا الرابط. يرجى التحقق من احدث رابط.</p>
            </div>
          }
          
        </>
      )}
      <div className='mt-3'>
        <GroupCard address={groupData?.address || ''} phone={groupData?.phone || ''} logo={groupData?.logo || ''} primary_color={groupData?.primary_color || ''} secondary_color={groupData?.secondary_color || ''}/>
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
