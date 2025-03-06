// app/fields/[id]/page.tsx - Client Component
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Field from '@/components/Field';
import FieldSettings from '@/components/FieldSettings';

interface FieldData {
  id: string | number;
  name: string;
  type: string;
  description: string;
  group_id: string | number;
}

export default function FieldDetailPage() {
  // Get params using the useParams hook
  const params = useParams();
  const id = params.id as string;
  
  const router = useRouter();
  const [field, setField] = useState<FieldData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchFieldData();
    }
  }, [id]);

  const fetchFieldData = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('Fields')
        .select('id, name, type, description, group_id')
        .eq('id', id)
        .single();

      if (error) throw error;
      setField(data);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء تحميل بيانات الحقل');
    } finally {
      setLoading(false);
    }
  };

  const handleBackClick = () => {
    router.push('/fields');
  };

  if (loading) return <div className="flex justify-center items-center h-screen text-xl" dir="rtl">جاري التحميل...</div>;
  if (error) return <div className="flex justify-center items-center h-screen text-xl text-red-600" dir="rtl">خطأ: {error}</div>;
  if (!field) return <div className="flex justify-center items-center h-screen text-xl" dir="rtl">لم يتم العثور على الحقل</div>;

  return (
    <div className="container mx-auto px-4 py-8" dir="rtl">
      <button 
        className="mb-6 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-md transition-colors flex items-center"
        onClick={handleBackClick}
      >
        <span className="mr-2">←</span>
        العودة إلى قائمة الملاعب
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold mb-6">تفاصيل الملعب</h1>
          <Field 
            id={field.id}
            name={field.name}
            type={field.type}
            description={field.description}
            group_id={field.group_id}
          />
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <FieldSettings fieldId={field.id} />
        </div>
      </div>
    </div>
  );
}