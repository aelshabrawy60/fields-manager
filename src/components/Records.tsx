'use client';

import React, { useState, useEffect } from 'react';
import Record from './Record';
import { supabase } from '@/lib/supabase';

// ... (Keep Interface definitions: RecordsProps, RecordData, FieldName) ...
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
  slot_status: string;
}

interface FieldName {
  id: number;
  name: string;
}

// ... (Keep SkeletonRecord component) ...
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
  const [fieldsNames, setFieldsNames] = useState<FieldName[]>();
  const [filter, setFilter] = useState<'24h' | '1w' | '1m'>('24h');

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        // Reset state before fetching
        setLoading(true);
        setError(null);
        // setRecords([]); // Optional: Clear previous records immediately

        const response = await fetch('/api/records', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ groupId, filter }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'فشل في جلب السجلات');
        }

        const data = await response.json();
        const sortedRecords = [...(data.records || [])].sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setRecords(sortedRecords);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ غير معروف');
        console.error('Error fetching records:', err);
        setRecords([]); // Clear records on error
      } finally {
        setLoading(false);
      }
    };

    const fetchFieldsNames = async () => {
       // Fetch fields only once or when groupId changes, not on filter change
       if (!groupId) return;
       try {
         const { data, error } = await supabase
           .from("Fields")
           .select("id, name")
           .eq("group_id", groupId);

         if (error) {
           throw error;
         }
         setFieldsNames(data || []);
       } catch (err) {
         console.error('Error fetching field names:', err);
         // Optionally set an error state specific to fields
       }
     };


    if (groupId) {
      fetchRecords();
      // Fetch fields only if they haven't been fetched yet or groupId changed
      // This prevents re-fetching fields every time the filter changes
      if (!fieldsNames) {
         fetchFieldsNames();
      }
    } else {
        // Handle case where groupId is not provided initially
        setLoading(false);
        setRecords([]);
        setFieldsNames([]);
    }
  }, [groupId, filter, fieldsNames]); // Added fieldsNames to dependencies for the check


  const handleFilterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter(event.target.value as '24h' | '1w' | '1m');
  };

  // --- Loading State ---
  if (loading) {
    return (
      <div className="space-y-4 p-4">
        <h2 className="text-xl font-bold text-right mb-4">سجل النشاطات</h2>
        {/* You could optionally show a skeleton for the filter here too */}
        <div className="mb-4 h-10 w-32 bg-gray-200 rounded animate-pulse"></div>
        {[1, 2, 3].map((item) => (
          <SkeletonRecord key={item} />
        ))}
      </div>
    );
  }

  // --- Error State ---
  if (error) {
    return (
      <div className="space-y-4 p-4">
         <h2 className="text-xl font-bold text-right mb-4">سجل النشاطات</h2>
         {/* Show filter even in error state? Maybe - depends on desired UX */}
         {/* <div className="mb-4"> ... filter select ... </div> */}
         <div className="p-4 bg-red-100 text-red-800 rounded-lg text-right">
            <p className="font-bold">حدث خطأ</p>
            <p>{error}</p>
        </div>
      </div>
    );
  }

  // --- Normal Render (Handles both cases: records exist or no records) ---
  return (
    <div className="space-y-4 p-4">
      <h2 className="text-xl font-bold text-right mb-4">سجل النشاطات</h2>

      {/* Filter Selection - Always show if not loading/error */}
      <div className="mb-4 flex"> {/* Align filter to the right */}
        <label htmlFor="record-filter" className="sr-only">تصفية السجلات</label> {/* Accessibility */}
        <select
          id="record-filter"
          value={filter}
          onChange={handleFilterChange}
          className="p-2 border rounded shadow-sm"
        >
          <option value="24h">آخر 24 ساعة</option>
          <option value="1w">آخر أسبوع</option>
          <option value="1m">آخر شهر</option>
        </select>
      </div>

      {/* Conditional Rendering: Records List OR "No Records" message */}
      {records.length === 0 ? (
        <div className="p-4 bg-gray-100 rounded-lg text-center">
          <p className="text-gray-600">لا توجد سجلات للعرض لهذه الفترة.</p>
        </div>
      ) : (
        // Map records only if records array is not empty
        records.map((record) => (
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
            fieldsNames={fieldsNames} // Pass fieldsNames down
            status={record.slot_status}
          />
        ))
      )}
    </div>
  );
};

export default Records;