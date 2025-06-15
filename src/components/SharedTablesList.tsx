"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/utils/supabase/client';
import EditSharedTable from './EditSharedTable';
import QRCodeGenerator from './QrCodeGenerator';

interface SharedTable {
  id: number;
  hashed_id: string;
  group_id: number;
  fields: string[];
  from: string;
  to: string;
  private: boolean;
  created_at: string;
}
interface GroupData{
  primary_color: string
}

const SharedTablesList = () => {
  const [tables, setTables] = useState<SharedTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<SharedTable | null>(null);
  const [groupData, setGroupData] = useState<GroupData>()
  const { groupId } = useAuth();

  // Fetch tables when component mounts
  useEffect(() => {
    if (groupId) {
      fetchTables();
    }
  }, [groupId]);

  const fetchTables = async () => {
    if (!groupId) {
      setError('No group ID available');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/shared_tables?group_id=${groupId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch tables');
      }

      let tablesData: SharedTable[] = Array.isArray(data.tables) ? data.tables : [];

      // Sort: tables with `from` or `to` as null come first
      tablesData.sort((a, b) => {
        const aIsIncomplete = !a.from || !a.to;
        const bIsIncomplete = !b.from || !b.to;
        return Number(bIsIncomplete) - Number(aIsIncomplete);
      });

      setTables(tablesData);
      setGroupData(data.group);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setTables([]);
    } finally {
      setLoading(false);
    }
  };



  const handleEdit = (table: SharedTable) => {
    setSelectedTable(table);
    setIsEditModalOpen(true);
  };

  const handleDelete = (table: SharedTable) => {
    setSelectedTable(table);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedTable) return;

    try {
      const response = await fetch(
        `/api/shared_tables?table_id=${selectedTable.hashed_id}&group_id=${groupId}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete table');
      }

      // Refresh the tables list
      await fetchTables();
      setIsDeleteModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  // Format date to local string
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-500 bg-red-50 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="mt-6">
      
      {tables.length === 0 ? (
        <p className="text-gray-500 text-center p-4">لا توجد جداول مشتركة</p>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => (
            <div
              key={table.hashed_id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6 border border-gray-200 hover:border-green-200"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="text-sm text-gray-500">
                  {formatDate(table.created_at)}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(table)}
                    className="text-green-600 hover:text-green-700 transition-colors duration-200 px-3 py-1 rounded-md hover:bg-green-50"
                  >
                    تعديل
                  </button>
                  <button
                    onClick={() => handleDelete(table)}
                    className="text-red-600 hover:text-red-800 mr-2"
                  >
                    حذف
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">التاريخ:</span>
                  <span className="text-sm">
                    
                    {table.from == null || table.to == null
                      ? "غير محدود"
                      : `${formatDate(table.from)} - ${formatDate(table.to)}`}
                  </span>

                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">عدد الملاعب:</span>
                  <span className="text-sm">{table.fields.length}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">الخصوصية:</span>
                  <span className="text-sm">
                    {table.private ? 'خاص' : 'عام'}
                  </span>
                </div>
                
                <button
                  onClick={(e) => {
                    const link = `${window.location.origin}/public_table/${table.hashed_id  + `?p=${groupData?.primary_color?.slice(1)}`}`;
                    navigator.clipboard.writeText(link);
                    const button = e.currentTarget;
                    const originalText = button.innerText;
                    button.innerText = 'تم نسخ الرابط!';
                    setTimeout(() => {
                      button.innerText = originalText;
                    }, 2000);
                  }}
                  className="mt-3 w-full text-center bg-green-50 text-green-600 py-2 rounded hover:bg-green-100 transition-all duration-200 hover:shadow-sm"
                >
                  نسخ رابط الجدول
                </button>

                <QRCodeGenerator
                  link={`${window.location.origin}/public_table/${table.hashed_id}?p=${groupData?.primary_color?.slice(1)}`}
                  filename={`qr_${table.hashed_id}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && selectedTable && (
        <EditSharedTable
          table={selectedTable}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={fetchTables}
          groupId={groupId}
        />
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && selectedTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">تأكيد الحذف</h3>
            <p className="mb-6">هل أنت متأكد من حذف هذا الجدول المشترك؟</p>
            <div className="flex gap-2">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                إلغاء
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 mr-3 transition-colors duration-200"
              >
                حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SharedTablesList;
