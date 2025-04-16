// src/app/components/VcfUploader.tsx

'use client';

import React, { useState, ChangeEvent, FormEvent } from 'react';

// --- Simplified Type Definitions ---
interface ContactInfo {
  name: string;
  phone: string;
}

interface ApiSimplifiedResponse {
  success: boolean;
  data?: ContactInfo[];
  error?: string;
}

// --- Props Type ---
interface VcfUploaderProps {
  groupId: number;
  onComplete?: (contacts?: ContactInfo[]) => void; // Callback function for parent component
}

// --- The React Component ---
export default function VcfUploader({ groupId, onComplete }: VcfUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [contactList, setContactList] = useState<ContactInfo[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setContactList(null);
    setError(null);
    setFile(event.target.files?.[0] ?? null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setError('يرجى تحديد ملف VCF (vCard) أولاً.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setContactList(null);

    const formData = new FormData();
    formData.append('vcfFile', file);
    formData.append('group_id', groupId.toString());

    try {
      const response = await fetch('/api/parse-vcf', {
        method: 'POST',
        body: formData,
      });

      const result: ApiSimplifiedResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.error || `فشل في تحليل الملف أو استجابة API غير صالحة. الحالة: ${response.status} ${response.statusText}`);
      }

      setContactList(result.data);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير معروف أثناء العملية.');
      setContactList(null);
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    // Reset state when modal is closed
    setFile(null);
    setContactList(null);
    setError(null);
  };

  const handleComplete = () => {
    // Call the parent's callback function with the contact list if available
    if (onComplete) {
      onComplete(contactList || undefined);
    }
    closeModal();
  };

  return (
    <div dir="rtl" className="font-sans">
      {/* Main Button to Open Modal */}
      <button
        onClick={openModal}
        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg shadow-md transition-all duration-300 flex items-center justify-center"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        استيراد
      </button>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          {/* Modal Content - Fixed height smaller than screen */}
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg h-auto max-h-[80vh] flex flex-col">
            {/* Modal Header - Fixed */}
            <div className="bg-green-600 text-white px-6 py-4 flex justify-between items-center rounded-t-lg">
              <h2 className="text-xl font-bold">تحميل جهات الاتصال من ملف vCard</h2>
              <button onClick={closeModal} className="text-white hover:text-green-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="p-6 overflow-y-auto flex-grow">
              <p className="mb-4 text-gray-700">قم بتحميل ملف .vcf للحصول على قائمة بالأسماء وأرقام الهواتف.</p>

              <form onSubmit={handleSubmit} className="mb-6">
                <div className="mb-4">
                  <label htmlFor="vcf-upload" className="block mb-2 font-bold text-gray-700">
                    اختر ملف VCF (vCard):
                  </label>
                  <div className="border-2 border-dashed border-green-300 rounded-lg p-4 text-center hover:bg-green-50 transition-colors">
                    <input
                      id="vcf-upload"
                      type="file"
                      accept=".vcf"
                      onChange={handleFileChange}
                      required
                      className="hidden"
                    />
                    <label htmlFor="vcf-upload" className="cursor-pointer flex flex-col items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span className="text-green-600 font-medium">انقر لاختيار ملف أو اسحب الملف هنا</span>
                      <span className="text-sm text-gray-500 mt-1">
                        {file ? file.name : 'يُقبل فقط ملفات بصيغة .vcf'}
                      </span>
                    </label>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!file || isLoading}
                  className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-all duration-300 ${
                    !file || isLoading
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 shadow-md hover:shadow-lg'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 ml-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      جاري استخراج جهات الاتصال...
                    </div>
                  ) : (
                    'استخراج جهات الاتصال'
                  )}
                </button>
              </form>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  <div className="flex">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="font-bold">خطأ</p>
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {contactList && (
                <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-green-800 border-b border-green-200 pb-2 mb-3">
                    جهات الاتصال المستخرجة ({contactList.length})
                  </h3>
                  {contactList.length > 0 ? (
                    <div className="max-h-40 overflow-y-auto">
                      <ul className="divide-y divide-green-100">
                        {contactList.map((contact, index) => (
                          <li key={index} className="py-3 flex justify-between items-center">
                            <div className="flex items-center">
                              <div className="bg-green-200 rounded-full h-8 w-8 flex items-center justify-center ml-3">
                                <span className="text-green-700 font-bold">{contact.name.charAt(0)}</span>
                              </div>
                              <div>
                                <p className="font-medium">{contact.name}</p>
                                <p className="text-sm text-gray-600 mt-1">{contact.phone}</p>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-gray-600">لم يتم استخراج أي جهات اتصال تحتوي على أسماء وأرقام هواتف من الملف.</p>
                  )}
                </div>
              )}

              {!isLoading && !contactList && !error && (
                <div className="text-center py-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-gray-500 italic">
                    قم بتحميل الملف والنقر على "استخراج جهات الاتصال" لعرض النتائج.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer - Fixed */}
            <div className="bg-gray-50 px-6 py-4 border-t rounded-b-lg">
              <button
                onClick={handleComplete}
                className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                تم
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}