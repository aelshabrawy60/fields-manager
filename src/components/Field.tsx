// components/Field.tsx - Field component
import React from 'react';

interface FieldProps {
  id: string | number;
  group_id: string | number;
  type: string;
  description: string;
  name: string;
}

const Field: React.FC<FieldProps> = ({ id, group_id, type, description, name }) => {
  return (
    <div className="bg-white rounded-md" dir="rtl">
      <div className="border-b pb-4 mb-4">
        <h3 className="text-xl font-semibold mb-1">{name}</h3>
        <span className="text-sm text-gray-600">رقم التعريف: {id}</span>
      </div>
      
      <div>
        <p className="text-gray-700 mb-4">{description}</p>
        <div className="flex flex-col space-y-2">
          <span className="text-sm text-gray-600">النوع: {type}</span>
        </div>
      </div>
    </div>
  );
};

export default Field;