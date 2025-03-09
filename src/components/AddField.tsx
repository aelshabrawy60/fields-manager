"use client";
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';

interface Field {
  id: string | number;
  name: string;
  type: string;
  description: string;
  group_id: string | number;
}

interface Group {
  id: string | number;
  name: string;
}

interface AddFieldProps {
  fieldsData: Field[];
  groupsData?: Group[];
  onFieldAdded?: () => void;
}

const AddField: React.FC<AddFieldProps> = ({ onFieldAdded, fieldsData, groupsData = [] }) => {
  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [groupId, setGroupId] = useState<string>('1');
  const [capacity, setCapacity] = useState<number>(0);
  const [location, setLocation] = useState('');
  const [fieldType, setFieldType] = useState<'separate' | 'parent'>('separate');
  const [selectedChildFields, setSelectedChildFields] = useState<string[]>([]);
  const [workingFrom, setWorkingFrom] = useState('09:00');
  const [workingTo, setWorkingTo] = useState('21:00');
  const [image, setImage] = useState<File | null>(null);
  
  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      // Validation
      if (!name.trim()) {
        throw new Error('اسم الملعب مطلوب');
      }

      if (fieldType === 'parent' && selectedChildFields.length < 2) {
        throw new Error('يجب اختيار ملعبين على الأقل كملاعب فرعية');
      }

      // Insert into database
      const {data, error} = await supabase.from("Fields").insert([{
        group_id: groupId, 
        name: name, 
        description: description,
        type: fieldType,
        childs: fieldType === 'parent' ? selectedChildFields : null,
        working_from: workingFrom,
        working_to: workingTo,
      }]);

      if (error) {
        throw new Error(`${error}`);
      }

      setSuccessMessage('تم إضافة الملعب بنجاح!');
      
      // Reset form
      setName('');
      setDescription('');
      setFieldType('separate');
      setSelectedChildFields([]);
      setWorkingFrom('09:00');
      setWorkingTo('21:00');
      setCurrentStep(1);
      
      if (onFieldAdded) {
        onFieldAdded();
      }

      // Close modal after successful submission
      setTimeout(() => {
        setIsModalOpen(false);
      }, 2000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChildFieldToggle = (fieldId: string) => {
    setSelectedChildFields(prev => {
      if (prev.includes(fieldId)) {
        return prev.filter(id => id !== fieldId);
      } else {
        return [...prev, fieldId];
      }
    });
  };

  const markAsTouched = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, 3));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // Filter out fields that are already parent types to avoid circular references
  const availableChildFields = fieldsData.filter(field => field.type !== 'parent');

  // Close modal and reset form
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setName('');
      setDescription('');
      setFieldType('separate');
      setSelectedChildFields([]);
      setWorkingFrom('09:00');
      setWorkingTo('21:00');
      setCurrentStep(1);
      setError(null);
      setSuccessMessage(null);
      setTouched({});
    }, 300);
  };

  return (
    <>
      <motion.button
        onClick={() => setIsModalOpen(true)}
        className="w-full max-w-md mx-auto mb-6 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all duration-300 shadow-lg"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          إضافة ملعب جديد
        </div>
      </motion.button>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4" 
            dir="rtl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModal}
          >
            <motion.div 
              className="bg-white rounded-lg shadow-2xl max-w-2xl w-full p-6"
              onClick={e => e.stopPropagation()}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                  <span className="bg-blue-100 text-blue-800 text-sm font-semibold h-6 w-6 rounded-full flex items-center justify-center mr-2">
                    {currentStep}
                  </span>
                  {currentStep === 1 ? 'معلومات الملعب الأساسية' : 
                   currentStep === 2 ? 'معلومات إضافية' : 
                   'مراجعة المعلومات'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                  aria-label="إغلاق"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 h-2 rounded-full mb-6 overflow-hidden">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / 3) * 100}%` }}
                ></div>
              </div>

              {error && (
                <motion.div 
                  className="bg-red-100 border-r-4 border-red-500 text-red-700 px-4 py-3 rounded mb-4 text-right flex items-center"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span>{error}</span>
                </motion.div>
              )}

              {successMessage && (
                <motion.div 
                  className="bg-green-100 border-r-4 border-green-500 text-green-700 px-4 py-3 rounded mb-4 text-right flex items-center"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>{successMessage}</span>
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Step 1: Basic Information */}
                {currentStep === 1 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                        اسم الملعب <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onBlur={() => markAsTouched('name')}
                        className={`w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          touched.name && !name.trim() ? 'border-red-500 bg-red-50' : ''
                        }`}
                        placeholder="أدخل اسم الملعب"
                        required
                      />
                      {touched.name && !name.trim() && (
                        <p className="mt-1 text-sm text-red-600">اسم الملعب مطلوب</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                        وصف الملعب
                      </label>
                      <textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="أدخل وصف الملعب"
                        rows={3}
                      />
                    </div>

                    <div>
                      <label htmlFor="fieldType" className="block text-sm font-medium text-gray-700 mb-1">
                        نوع الملعب <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="fieldType"
                        value={fieldType}
                        onChange={(e) => setFieldType(e.target.value as 'separate' | 'parent')}
                        className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="separate">ملعب منفصل</option>
                        <option value="parent">مجموعة ملاعب</option>
                      </select>
                    </div>

                    {/* Group selection */}
                    {groupsData.length > 0 && (
                      <div>
                        <label htmlFor="groupId" className="block text-sm font-medium text-gray-700 mb-1">
                          المجموعة
                        </label>
                        <select
                          id="groupId"
                          value={groupId}
                          onChange={(e) => setGroupId(e.target.value)}
                          className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {groupsData.map(group => (
                            <option key={group.id} value={String(group.id)}>
                              {group.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Step 2: Additional Information */}
                {currentStep === 2 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {/* Child fields selection section */}
                    {fieldType === 'parent' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          الملاعب الفرعية <span className="text-red-500">*</span>
                          <span className="text-xs text-gray-500 mr-2">(اختر ملعبين على الأقل)</span>
                        </label>
                        <div className="mt-2 max-h-60 overflow-y-auto border border-gray-300 rounded-md p-2">
                          {availableChildFields.length > 0 ? (
                            availableChildFields.map((field) => (
                              <div key={field.id} className="flex items-center p-2 hover:bg-gray-100 rounded mb-1">
                                <input
                                  type="checkbox"
                                  id={`field-${field.id}`}
                                  checked={selectedChildFields.includes(String(field.id))}
                                  onChange={() => handleChildFieldToggle(String(field.id))}
                                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded ml-2"
                                />
                                <label htmlFor={`field-${field.id}`} className="block text-sm text-gray-900 cursor-pointer w-full">
                                  {field.name}
                                </label>
                              </div>
                            ))
                          ) : (
                            <p className="text-center text-gray-500 p-2">لا توجد ملاعب متاحة للاختيار</p>
                          )}
                        </div>
                        {fieldType === 'parent' && selectedChildFields.length < 2 && touched.childFields && (
                          <p className="mt-1 text-sm text-red-600">يجب اختيار ملعبين على الأقل</p>
                        )}
                        {selectedChildFields.length > 0 && (
                          <div className="mt-2 text-sm text-gray-600">
                            تم اختيار {selectedChildFields.length} ملعب
                          </div>
                        )}
                      </div>
                    )}

                    {/* Working hours */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="workingFrom" className="block text-sm font-medium text-gray-700 mb-1">
                          ساعات العمل من
                        </label>
                        <input
                          id="workingFrom"
                          type="time"
                          value={workingFrom}
                          onChange={(e) => setWorkingFrom(e.target.value)}
                          className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="workingTo" className="block text-sm font-medium text-gray-700 mb-1">
                          ساعات العمل إلى
                        </label>
                        <input
                          id="workingTo"
                          type="time"
                          value={workingTo}
                          onChange={(e) => setWorkingTo(e.target.value)}
                          className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Review Information */}
                {currentStep === 3 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h3 className="text-lg font-medium text-blue-800 mb-3">مراجعة معلومات الملعب</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-600">اسم الملعب:</p>
                          <p className="text-base text-gray-900">{name || '-'}</p>
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium text-gray-600">نوع الملعب:</p>
                          <p className="text-base text-gray-900">
                            {fieldType === 'separate' ? 'ملعب منفصل' : 'مجموعة ملاعب'}
                          </p>
                        </div>
                        
                        {description && (
                          <div className="col-span-2">
                            <p className="text-sm font-medium text-gray-600">الوصف:</p>
                            <p className="text-base text-gray-900">{description}</p>
                          </div>
                        )}
                        
                        <div className="col-span-2">
                          <p className="text-sm font-medium text-gray-600">ساعات العمل:</p>
                          <p className="text-base text-gray-900">من {workingFrom} إلى {workingTo}</p>
                        </div>
                        
                        {fieldType === 'parent' && selectedChildFields.length > 0 && (
                          <div className="col-span-2">
                            <p className="text-sm font-medium text-gray-600">الملاعب الفرعية:</p>
                            <p className="text-base text-gray-900">
                              {selectedChildFields.length} ملاعب فرعية محددة
                            </p>
                          </div>
                        )}
                        
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="flex justify-between pt-4 space-x-4 space-x-reverse">
                  {currentStep > 1 ? (
                    <button
                      type="button"
                      onClick={prevStep}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 transition-all duration-300 flex-1"
                    >
                      السابق
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 transition-all duration-300 flex-1"
                    >
                      إلغاء
                    </button>
                  )}
                  
                  {currentStep < 3 ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (currentStep === 1 && !name.trim()) {
                          markAsTouched('name');
                          return;
                        }
                        if (currentStep === 2 && fieldType === 'parent' && selectedChildFields.length < 2) {
                          markAsTouched('childFields');
                          return;
                        }
                        nextStep();
                      }}
                      className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all duration-300 flex-1"
                    >
                      التالي
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className={`px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 transition-all duration-300 flex-1 ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          جاري الإضافة...
                        </span>
                      ) : (
                        'إضافة الملعب'
                      )}
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AddField;