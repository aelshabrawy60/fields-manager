'use client';

import React, { useState, useEffect } from 'react';
import Record from './Record';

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

const Records: React.FC<RecordsProps> = ({ groupId }) => {
  const [records, setRecords] = useState<RecordData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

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
        setRecords(data.records || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ غير معروف');
        console.error('Error fetching records:', err);
      } finally {
        setLoading(false);
      }
    };

    if (groupId) {
      fetchRecords();
    }
  }, [groupId]);

  if (loading) {
    return (
      <div className="p-4 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" role="status">
          <span className="sr-only">جاري التحميل...</span>
        </div>
        <p className="mt-2 text-gray-600">جاري تحميل السجلات...</p>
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
        />
      ))}
    </div>
  );
};

export default Records;