"use client";
import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

// Define types
interface Field {
  id: string;
  name: string;
  workingFrom: string;
  workingTo: string;
  min_unit: number;
}

interface FormData {
  fieldsIds: string[];
  from: string;
  to: string;
  group_id: number | null;
  isprivate: boolean;
}

interface ApiResponse {
  message: string;
  table_id: string;
  primary_color: string;
  error?: string;
}

interface createSharedTableProps{
  onAdd?: (link: string) => void,
  onBoard?: boolean,
}

const CreateSharedTabel: React.FC<createSharedTableProps> = ({onAdd, onBoard = false}) => {
  // State for modal visibility
  const [isModalOpen, setIsModalOpen] = useState<boolean>(onBoard);
  
  // State for form fields
  const [formData, setFormData] = useState<FormData>({
    fieldsIds: [],
    group_id: null,
    from: new Date().toLocaleDateString('en-CA'),
    to: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    isprivate: false,
  });
  
  const [fieldsData, setFieldsData] = useState<Field[]>([]);
  const [isLoadingFields, setIsLoadingFields] = useState<boolean>(false);
  const [loading_, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [createdTableId, setCreatedTableId] = useState<string>('');
  const [fieldId, setFieldId] = useState<string>('');
  const {user, groupId, loading} = useAuth();
  const router = useRouter();
  const supabase = createClient();

  // Effect to fetch fields when group_id changes
  useEffect(() => {
    if(!user || loading){
      return;
    }
    
    fetchFieldsData(groupId);
  }, [groupId]);

  // Function to fetch fields data
  const fetchFieldsData = async (groupId: number) => {
    try {
      setIsLoadingFields(true);
      const { data, error } = await supabase
        .from("Fields")
        .select("id, name, working_from, working_to, min_unit")
        .eq("group_id", groupId)
        .eq("type", "separate")
        .order('id', { ascending: true });
      
      if (error) {
        throw error;
      }
  
      const mappedData = (data || []).map(field => ({
        id: field.id,
        name: field.name,
        workingFrom: field.working_from,
        workingTo: field.working_to,
        min_unit: field.min_unit
      }));
  
      console.log("mapped data", mappedData);
      setFieldsData(mappedData);
      
      // Set the initial fieldId to the first field's id if available
      if (mappedData.length > 0 && !fieldId) {
        setFieldId(mappedData[0].id);
      }
      
      // Set all fields as selected by default
      setFormData(prev => ({
        ...prev,
        fieldsIds: mappedData.map(field => field.id)
      }));
      
      setIsLoadingFields(false);
    } catch (err) {
      console.log(err);
      console.error('Error fetching fields data:', err);
      setFieldsData([]);
      setIsLoadingFields(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle checkbox changes
  const handleCheckboxChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  // Handle field selection
  const handleFieldToggle = (fieldId: string): void => {
    setFormData((prev) => {
      const fieldsIds = [...prev.fieldsIds];
      if (fieldsIds.includes(fieldId)) {
        return {
          ...prev,
          fieldsIds: fieldsIds.filter((id) => id !== fieldId),
        };
      } else {
        return {
          ...prev,
          fieldsIds: [...fieldsIds, fieldId],
        };
      }
    });
  };

  // Get the current domain
  const getCurrentDomain = (): string => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return '';
  };

  // Handle form submission
  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setCreatedTableId('');

    try {
      // Validate form data
      if (formData.fieldsIds.length === 0 || !formData.from || !formData.to) {
        throw new Error("يرجى ملء جميع الحقول المطلوبة");
      }

      formData.group_id = groupId;
      // API call to create shared table
      const response = await fetch('/api/shared_tables', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'فشل في إنشاء جدول مشترك');
      }

      // Success - store the table ID and close create form modal
      setCreatedTableId(data.table_id + `?p=${data.primary_color?.slice(1)}`);
      onAdd? onAdd(`${getCurrentDomain()}/public_table/` +data.table_id + `?p=${data.primary_color?.slice(1)}`) : null;
      setIsModalOpen(false);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('حدث خطأ غير معروف');
      }
    } finally {
      setLoading(false);
    }
  };

  if(user == null && !loading){
    router.push('/signin');
  }

  return (
    <>
      {/* Button to open modal */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 shadow-sm hover:shadow flex items-center space-x-2"
      >
        مشاركة جدول
      </button>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-gray-200">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">إنشاء جدول مشترك</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">{error}</div>}
              
              <form onSubmit={handleSubmit}>
                {/* From Date */}
                <div className="mb-4">
                  <label className="block text-gray-700 font-medium mb-2" htmlFor="from">
                    من تاريخ *
                  </label>
                  <input
                    type="date"
                    id="from"
                    name="from"
                    value={formData.from}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 hover:border-green-300 transition-colors duration-200"
                    required
                  />
                </div>
                
                {/* To Date */}
                <div className="mb-4">
                  <label className="block text-gray-700 font-medium mb-2" htmlFor="to">
                    إلى تاريخ *
                  </label>
                  <input
                    type="date"
                    id="to"
                    name="to"
                    value={formData.to}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 hover:border-green-300 transition-colors duration-200"
                    required
                  />
                </div>
                
                {/* Privacy Option */}
                <div className="mb-4">
                  <label className="flex items-center text-gray-700 font-medium">
                    <input
                      type="checkbox"
                      id="isprivate"
                      name="isprivate"
                      checked={formData.isprivate}
                      onChange={handleCheckboxChange}
                      className="ml-2 h-4 w-4 text-green-600 focus:ring-green-500 rounded"
                    />
                    جعل الجدول خاص
                  </label>
                </div>
                
                {/* Fields Selection */}
                <div className="mb-6">
                  <label className="block text-gray-700 font-medium mb-2">
                    اختر الملاعب *
                  </label>
                  
                  {isLoadingFields ? (
                    <div className="py-4 text-center text-gray-500">جاري تحميل الحقول...</div>
                  ) : fieldsData.length === 0 ? (
                    <div className="py-4 text-center text-gray-500">
                      {groupId ? "لم يتم العثور على حقول لهذه المجموعة" : "أدخل معرف المجموعة لتحميل الحقول"}
                    </div>
                  ) : (
                    <div className="border border-gray-300 rounded-md p-3 max-h-48 overflow-y-auto hover:border-green-300 transition-colors duration-200">
                      {fieldsData.map((field) => (
                        <div key={field.id} className="mb-2 last:mb-0">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={formData.fieldsIds.includes(field.id)}
                              onChange={() => handleFieldToggle(field.id)}
                              className="ml-2 h-4 w-4 text-green-600 focus:ring-green-500 rounded"
                            />
                            <span className="flex-1">{field.name}</span>
                            <span className="text-xs text-gray-500 mr-2">
                              {field.workingFrom.substring(0, 10)} - {field.workingTo.substring(0, 10)}
                            </span>
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {!isLoadingFields && fieldsData.length > 0 && formData.fieldsIds.length === 0 && (
                    <p className="text-sm text-red-500 mt-1">الرجاء اختيار حقل واحد على الأقل</p>
                  )}
                </div>
                
                {/* Submit and Cancel Buttons */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors duration-200"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-green-300 mr-3 transition-all duration-200 shadow-sm hover:shadow"
                    disabled={loading_ || isLoadingFields || fieldsData.length === 0}
                  >
                    {loading_ ? 'جاري الإنشاء...' : 'إنشاء جدول مشترك'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* Link Modal */}
      {createdTableId && !onBoard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full border border-gray-200">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">رابط الجدول المشترك</h2>
                <button 
                  onClick={() => setCreatedTableId('')}
                  className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-4 bg-green-50 text-green-700 rounded-md border border-green-200">
                <div className="flex gap-4 flex-col">
                  <a 
                    href={`${getCurrentDomain()}/public_table/${createdTableId}`}
                    className="text-green-600 hover:text-green-700 hover:underline break-all transition-colors duration-200 flex-1"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {`${getCurrentDomain()}/public_table/${createdTableId}`}
                  </a>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${getCurrentDomain()}/public_table/${createdTableId}`);
                      // Show temporary feedback if needed
                      const button = document.activeElement as HTMLButtonElement;
                      const originalText = button.innerText;
                      button.innerText = 'تم النسخ!';
                      setTimeout(() => {
                        button.innerText = originalText;
                      }, 2000);
                    }}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors duration-200"
                  >
                    نسخ الرابط
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CreateSharedTabel;
