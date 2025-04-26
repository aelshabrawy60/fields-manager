"use client";
import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Plus, AlertCircle, RefreshCw, ChevronDown } from 'lucide-react';
import StaticSlot from './StaticSlot/StaticSlot';
import AddStaticSlot from './StaticSlot/AddStaticSlot';
import { supabase } from '@/lib/supabase';
import { Toaster, toast } from 'react-hot-toast';
import AddNewStaticSlot from './StaticSlot/AddNewStaticSlot';
import FieldSelector from './FieldSelector';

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

interface FieldsData {
  id: string
  name: string
  workingFrom: string
  workingTo: string
  min_unit: number
  deposit_rule: string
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
  const [fieldsData, setFieldsData] = useState<FieldsData[]>([]);
  const [fieldId, setFieldId] = useState<number | null>(null);
  const [isLoadingFields, setIsLoadingFields] = useState(true);
  
  const fetchFieldsData = useCallback(async (groupId: number) => {
    try {
      setIsLoadingFields(true);
      const { data, error } = await supabase
        .from("Fields")
        .select("id, name, working_from, working_to, min_unit, deposit_rule")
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
        min_unit: field.min_unit,
        deposit_rule: field.deposit_rule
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
      console.log("fieldId", fieldId)
    }
  }, [fieldId, fetchStaticSlots]);

  function handleFieldChange(id: string){
    setFieldId(parseInt(id))
  }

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
        تثبيت حجز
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
      
      <div className="flex flex-col md:flex-row md:justify-between md:items-centers gap-4">
        <div className="bg-white p-6 flex flex-col gap-6 rounded-xl shadow-md border border-gray-100 mb-6 transition-all hover:shadow-lg">

          <div className="space-y-2">
            <div className="relative">
              <FieldSelector fields={fieldsData} selectedFieldId={fieldId?.toString() || ''} onChange={handleFieldChange}/>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="relative">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setIsAddModalOpen(true)}
                className="flex w-full justify-center text-center items-center gap-3 bg-[#1db954] text-white py-2 px-4 rounded-md font-medium transition-all duration-300 hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                <Plus className="h-4 w-4 mr-2" />
                تثبيت حجز
              </motion.button>
            </div>
          </div>
        </div>
      </div>
      
      {isLoadingFields ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 text-green-500 animate-spin" />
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
                      fieldName={fieldsData.find(f => parseInt(f.id) == fieldId)?.name}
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
          minUnit={fieldsData.find( field => parseInt(field.id) == fieldId)?.min_unit}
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