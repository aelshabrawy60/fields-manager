// app/fields/page.tsx - Main Fields listing page
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AddField from '@/components/AddField';

interface Field {
  id: string | number;
  name: string;
  type: string;
  description: string;
  group_id: string | number;
}

export default function FieldsPage() {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchFields();
  }, []);

  const fetchFields = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('Fields')
        .select('id, name, type, description, group_id');

      if (error) throw error;
      setFields(data || []);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء تحميل الملاعب');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldClick = (fieldId: string | number) => {
    router.push(`/fields/${fieldId}`);
  };

  if (loading) return <div className="flex justify-center items-center h-screen text-xl" dir="rtl">جاري تحميل الحقول...</div>;
  if (error) return <div className="flex justify-center items-center h-screen text-xl text-red-600" dir="rtl">خطأ: {error}</div>;
  if (fields.length === 0) return <div className="flex justify-center items-center h-screen text-xl" dir="rtl">لا توجد ملاعب متاحة</div>;

  return (
    <div className="container mx-auto px-4 py-8" dir="rtl">
      <h1 className="text-3xl font-bold mb-8 text-center">الملاعب</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fields.map((field) => (
          <div 
            key={field.id} 
            className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer"
            onClick={() => handleFieldClick(field.id)}
          >
            <h3 className="text-xl font-semibold mb-2">{field.name}</h3>
            <div className="text-sm text-gray-600 mb-2">النوع: {field.type}</div>
            <p className="text-gray-700 mb-4 line-clamp-3">
              {field.description}
            </p>
            <div className="text-sm text-gray-600 mb-4">رقم المجموعة: {field.group_id}</div>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md transition-colors">
              عرض التفاصيل
            </button>
          </div>
        ))}
      </div>
      <AddField/>
    </div>
  );
}