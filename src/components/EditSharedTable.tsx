"use client";
import React, { useState, useEffect, FormEvent } from 'react';
import { createClient } from '@/utils/supabase/client';

interface Field {
  id: string;
  name: string;
  workingFrom: string;
  workingTo: string;
  min_unit: number;
}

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

interface EditSharedTableProps {
  table: SharedTable;
  onClose: () => void;
  onUpdate: () => void;
  groupId: number;
}

const EditSharedTable: React.FC<EditSharedTableProps> = ({
  table,
  onClose,
  onUpdate,
  groupId,
}) => {
  const [formData, setFormData] = useState({
    fieldsIds: table.fields,
    from: table.from,
    to: table.to,
    isprivate: table.private,
  });

  const [fieldsData, setFieldsData] = useState<Field[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const supabase = createClient();

  useEffect(() => {
    fetchFieldsData();
  }, []);

  const fetchFieldsData = async () => {
    try {
      const { data, error } = await supabase
        .from("Fields")
        .select("id, name, working_from, working_to, min_unit")
        .eq("group_id", groupId)
        .eq("type", "separate")
        .order('id', { ascending: true });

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
    } catch (err) {
      console.error('Error fetching fields:', err);
      setFieldsData([]);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFieldToggle = (fieldId: string) => {
    setFormData(prev => {
      const fieldsIds = [...prev.fieldsIds];
      if (fieldsIds.includes(fieldId)) {
        return {
          ...prev,
          fieldsIds: fieldsIds.filter(id => id !== fieldId),
        };
      } else {
        return {
          ...prev,
          fieldsIds: [...fieldsIds, fieldId],
        };
      }
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/shared_tables', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          table_id: table.hashed_id,
          group_id: groupId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update table');
      }

      onUpdate();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">تعديل الجدول المشترك</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2">
              من تاريخ *
            </label>
            <input
              type="date"
              name="from"
              value={formData.from}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500 hover:border-green-300 transition-colors duration-200"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2">
              إلى تاريخ *
            </label>
            <input
              type="date"
              name="to"
              value={formData.to}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-4">
            <label className="flex items-center text-gray-700 font-medium">
              <input
                type="checkbox"
                name="isprivate"
                checked={formData.isprivate}
                onChange={handleInputChange}
              className="ml-2 h-4 w-4 text-green-600 focus:ring-green-500"
              />
              جعل الجدول خاص
            </label>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              الحقول *
            </label>
            <div className="border border-gray-300 rounded p-3 max-h-48 overflow-y-auto hover:border-green-300 transition-colors duration-200">
              {fieldsData.map((field) => (
                <div key={field.id} className="mb-2 last:mb-0">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.fieldsIds.includes(field.id)}
                      onChange={() => handleFieldToggle(field.id)}
                      className="ml-2"
                    />
                    <span className="flex-1">{field.name}</span>
                    <span className="text-xs text-gray-500 mr-2">
                      {field.workingFrom.substring(0, 10)} - {field.workingTo.substring(0, 10)}
                    </span>
                  </label>
                </div>
              ))}
            </div>
            {formData.fieldsIds.length === 0 && (
              <p className="text-sm text-red-500 mt-1">
                الرجاء اختيار حقل واحد على الأقل
              </p>
            )}
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded hover:bg-gray-50 transition-colors duration-200"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading || formData.fieldsIds.length === 0}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-green-300 mr-3 transition-colors duration-200 shadow-sm hover:shadow"
            >
              {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSharedTable;
