'use client';

import React, { useState, useEffect } from 'react';
import Record from './Record';
import { supabase } from '@/lib/supabase';

interface RecordsProps {
  groupId: number;
}

interface RecordData {
  id: number;
  action: 'add' | 'edit' | 'cancel';
  slot_id: number;
  created_at: string;
  name: string;
  phone: string;
  from: string;
  to: string;
  group_id: number;
  field_id: number;
}

interface FieldName{
  id: number,
  name: string
}

const SkeletonRecord = () => (
  <div className="p-4 border rounded-lg shadow-sm bg-white">
    <div className="flex justify-between items-start">
      <div className="h-6 w-24 bg-gray-200 rounded animate-pulse"></div>
      <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
    </div>
    <div className="mt-3 space-y-2">
      <div className="h-5 w-3/4 bg-gray-200 rounded animate-pulse"></div>
      <div className="h-5 w-1/2 bg-gray-200 rounded animate-pulse"></div>
      <div className="h-5 w-2/3 bg-gray-200 rounded animate-pulse"></div>
    </div>
  </div>
);

const Records: React.FC<RecordsProps> = ({ groupId }) => {
  const [records, setRecords] = useState<RecordData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldsNames, setFieldsNames] = useState<FieldName[]>()

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        setLoading(true);
        
        const response = await fetch('/api/records', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ groupId }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'فشل في جلب السجلات');
        }

        const data = await response.json();
        // Sort records by created_at in descending order (newest first)
        const sortedRecords = [...(data.records || [])].sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setRecords(sortedRecords);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ غير معروف');
        console.error('Error fetching records:', err);
      } finally {
        setLoading(false);
      }
    };

    if (groupId) {
      fetchRecords()
      fetchFieldsNames();
    }
  }, [groupId]);

  async function fetchFieldsNames(){
    const {data, error} = await supabase.from("Fields").select("id, name").eq("group_id", groupId)

    if(error){
      console.log(error)
      return
    }
    setFieldsNames(data) 
  }

  if (loading) {
    return (
      <div className="space-y-4 p-4">
        <h2 className="text-xl font-bold text-right mb-4">سجل النشاطات</h2>
        {[1, 2, 3, 4].map((item) => (
          <SkeletonRecord key={item} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-100 text-red-800 rounded-lg text-right">
        <p className="font-bold">حدث خطأ</p>
        <p>{error}</p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="p-4 bg-gray-100 rounded-lg text-center">
        <p className="text-gray-600">لا توجد سجلات للعرض</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      <h2 className="text-xl font-bold text-right mb-4">سجل النشاطات</h2>
      {records.map((record) => (
        <Record
          key={record.id}
          action={record.action}
          slot_id={record.slot_id}
          created_at={record.created_at}
          name={record.name}
          phone={record.phone}
          from={record.from}
          to={record.to}
          group_id={record.group_id}
          field_id={record.field_id}
          fieldsNames={fieldsNames}
        />
      ))}
    </div>
  );
};

export default Records;