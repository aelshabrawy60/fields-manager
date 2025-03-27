"use client";
import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Plus, AlertCircle, RefreshCw, ChevronDown } from 'lucide-react';
import StaticSlot from './StaticSlot/StaticSlot';
import AddStaticSlot from './StaticSlot/AddStaticSlot';
import { supabase } from '@/lib/supabase';
import { Toaster, toast } from 'react-hot-toast';
import AddNewStaticSlot from './StaticSlot/AddNewStaticSlot';

interface StaticSlotData {
  id: number;
  name: string;
  phone: string;
  start_date: string;
  group_id: number;
  field_id: number;
  from: string;
  to: string;
  day: number;
}

interface FieldData {
  id: number;
  name: string;
  workingFrom: string;
  workingTo: string;
  min_unit: number;
}

interface StaticSlotsProps{
  groupId: number
}

const StaticSlots: React.FC<StaticSlotsProps> = ({groupId}) => {
  const [slots, setSlots] = useState<StaticSlotData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isFieldDropdownOpen, setIsFieldDropdownOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  
  // States for field filtering
  const [fieldsData, setFieldsData] = useState<FieldData[]>([]);
  const [fieldId, setFieldId] = useState<number | null>(null);
  const [isLoadingFields, setIsLoadingFields] = useState(true);
  
  const fetchFieldsData = useCallback(async (groupId: number) => {
    try {
      setIsLoadingFields(true);
      const { data, error } = await supabase
        .from("Fields")
        .select("id, name, working_from, working_to, min_unit")
        .eq("group_id", groupId)
        .order('id', { ascending: true }); // Added sorting by id
      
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

      setFieldsData(mappedData);
      
      // Set the initial fieldId to the first field's id if available
      if (mappedData.length > 0 && !fieldId) {
        setFieldId(mappedData[0].id);
      }
    } catch (err) {
      console.error('Error fetching fields data:', err);
      setFieldsData([]);
      toast.error('فشل في تحميل الملاعب. الرجاء المحاولة مرة أخرى.');
    } finally {
      setIsLoadingFields(false);
    }
  }, [fieldId]);

  const fetchStaticSlots = useCallback(async () => {
    if (!fieldId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/static_slots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          groupId: groupId,
          fieldId: fieldId
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch static slots');
      }
      
      const data = await response.json();
      setSlots(data.message || []);
    } catch (err) {
      setError('فشل في تحميل الحجوزات المثبتة');
      console.error('Error fetching static slots:', err);
    } finally {
      setLoading(false);
    }
  }, [fieldId]);

  useEffect(() => {
    fetchFieldsData(groupId);
  }, [fetchFieldsData]);
  
  useEffect(() => {
    if (fieldId) {
      fetchStaticSlots();
    }
  }, [fieldId, fetchStaticSlots]);

  const handleDelete = async (id: number) => {
    try {
      setIsDeleting(id);
      
      const response = await fetch('/api/remove_static_slot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: id }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete static slot');
      }

      setSlots(slots.filter(slot => slot.id !== id));
      toast.success('تم حذف الحجز بنجاح');
    } catch (err) {
      console.error('Error deleting static slot:', err);
      toast.error('فشل في حذف الحجز. الرجاء المحاولة مرة أخرى.');
    } finally {
      setIsDeleting(null);
    }
  };

  // Field selector component
  const FieldSelector = () => (
    <div className="relative">
      <button
        onClick={() => setIsFieldDropdownOpen(!isFieldDropdownOpen)}
        disabled={isLoadingFields}
        className="flex items-center justify-between min-w-[200px] px-3 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent rtl:flex-row-reverse"
      >
        <span className="font-medium">
          {isLoadingFields 
            ? 'جاري التحميل...' 
            : fieldId 
              ? fieldsData.find(f => f.id === fieldId)?.name 
              : 'اختر الملعب'}
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isFieldDropdownOpen ? 'transform rotate-180' : ''}`} />
      </button>
      
      <AnimatePresence>
        {isFieldDropdownOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md py-1 border border-gray-200"
          >
            {fieldsData.map((field) => (
              <button
                key={field.id}
                onClick={() => {
                  setFieldId(field.id);
                  setIsFieldDropdownOpen(false);
                }}
                className={`w-full text-right px-3 py-2 hover:bg-blue-50 transition-colors ${
                  fieldId === field.id ? 'bg-blue-50 text-blue-600 font-medium' : ''
                }`}
              >
                {field.name}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // Empty state component
  const EmptyState = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300"
    >
      <div className="bg-gray-200 rounded-full p-4 mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">لا توجد حجوزات مثبتة</h3>
      <p className="text-gray-500 mb-4 text-center max-w-md">لم يتم العثور على أي حجوزات مثبتة لهذا الملعب. يمكنك إضافة حجز جديد باستخدام الزر أدناه.</p>
      <button
        onClick={() => setIsAddModalOpen(true)}
        className="flex items-center gap-3 bg-[#1db954] text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
      >
        <Plus className="h-4 w-4 mr-2" />
        إضافة حجز جديد
      </button>
    </motion.div>
  );
  
  // Skeleton loader for slots
  const SlotsSkeleton = () => (
    <div className="space-y-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="animate-pulse flex justify-between">
            <div className="space-y-3 flex-1">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
            <div className="w-24 h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      ))}
    </div>
  );

  // Error state with retry button
  const ErrorState = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-8 bg-red-50 rounded-lg border border-red-100"
    >
      <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
      <h3 className="text-lg font-medium text-red-800 mb-2">{error}</h3>
      <button
        onClick={() => fetchStaticSlots()}
        className="flex items-center mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
      >
        <RefreshCw className="h-4 w-4 mr-2" />
        محاولة مرة أخرى
      </button>
    </motion.div>
  );

  return (
    <div className="container mx-auto p-4 rtl">
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: { direction: 'rtl' }
        }}
      />
      
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">الحجوزات المثبتة</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <FieldSelector />
          
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-3 bg-[#1db954] text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            إضافة حجز جديد
          </motion.button>
        </div>
      </div>
      
      {isLoadingFields ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
          <span className="mr-3 text-lg text-gray-600">جاري تحميل الملاعب...</span>
        </div>
      ) : fieldsData.length === 0 ? (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="mr-3">
              <p className="text-sm text-yellow-700">
                لم يتم العثور على ملاعب. الرجاء إضافة ملعب أولاً.
              </p>
            </div>
          </div>
        </div>
      ) : loading ? (
        <SlotsSkeleton />
      ) : error ? (
        <ErrorState />
      ) : (
        <AnimatePresence mode="wait">
          <motion.div 
            key="slots-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {slots.length === 0 ? (
              <EmptyState />
            ) : (
              <AnimatePresence>
                {slots.map((slot) => (
                  <motion.div
                    key={slot.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <StaticSlot
                      id={slot.id}
                      name={slot.name}
                      phone={slot.phone}
                      startDate={slot.start_date}
                      groupId={slot.group_id}
                      fieldId={slot.field_id}
                      fieldName={fieldsData.find(f => f.id == fieldId)?.name}
                      from={slot.from}
                      to={slot.to}
                      day={slot.day}
                      onDelete={handleDelete}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {fieldId ?
        <AddNewStaticSlot
          groupId={groupId}
          minUnit={fieldsData.find( field => field.id == fieldId)?.min_unit}
          fieldId={fieldId || -1}
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => {
            fetchStaticSlots();
            setIsAddModalOpen(false);
            toast.success('تم إضافة الحجز بنجاح');
          }}
        />
      :
        <></>
      }
      
    </div>
  );
};

export default StaticSlots;