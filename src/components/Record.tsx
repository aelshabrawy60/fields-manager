import React from 'react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface FieldName {
  id: number,
  name: string
}

interface RecordProps {
  action: 'add' | 'edit' | 'cancel';
  slot_id: number;
  created_at: string;
  name: string;
  phone: string;
  from: string;
  to: string;
  group_id: number;
  field_id: number;
  fieldsNames: FieldName[] | undefined
}

const Record: React.FC<RecordProps> = ({
  action,
  name,
  from,
  to,
  phone,
  created_at,
  field_id,
  fieldsNames,
}) => {
  // Format date to Arabic format with AM/PM
  const formatDateToArabic = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'yyyy/MM/dd hh:mm a', { locale: ar });
    } catch (error) {
      return dateString;
    }
  };

  // Get day name in Arabic
  const getDayInArabic = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'EEEE', { locale: ar });
    } catch (error) {
      return '';
    }
  };

  const fromDate = formatDateToArabic(from);
  const dayInArabic = getDayInArabic(from);
  const fieldName = fieldsNames?.find(field => field.id == field_id)?.name || '';

  // Get action details based on action type
  const getActionDetails = () => {
    switch (action) {
      case 'add':
        return {
          emoji: '✅',
          color: 'bg-green-50 border-green-200',
          textColor: 'text-green-700',
          actionText: 'إضافة',
        };
      case 'edit':
        return {
          emoji: '✏️',
          color: 'bg-blue-50 border-blue-200',
          textColor: 'text-blue-700',
          actionText: 'تعديل',
        };
      case 'cancel':
        return {
          emoji: '❌',
          color: 'bg-red-50 border-red-200',
          textColor: 'text-red-700',
          actionText: 'إلغاء',
        };
      default:
        return {
          emoji: 'ℹ️',
          color: 'bg-gray-50 border-gray-200',
          textColor: 'text-gray-700',
          actionText: 'حجز',
        };
    }
  };

  const { emoji, color, textColor, actionText } = getActionDetails();

  return (
    <div className={`mb-3 rounded-lg border shadow-sm ${color}`}>
      <div className="p-3">
        {/* Header with action type and time */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-1">
            <span>{emoji}</span>
            <span className={`text-sm font-bold ${textColor}`}>{actionText}</span>
          </div>
          <span className="text-xs text-gray-500">{fieldName}</span>
        </div>
        
        {/* Name and booking details */}
        <div className="mb-2">
          <div className="flex justify-between items-center">
            <h3 className="font-bold">{name}</h3>
            <span className="text-xs text-gray-500">{formatDateToArabic(created_at)}</span>
          </div>
        </div>
        
        {/* Time and date details */}
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-1">
            <span className="text-gray-600">📅</span>
            <span>{dayInArabic}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-gray-600">⏰</span>
            <span>{fromDate}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-gray-600">📱</span>
            <span dir="ltr">{phone}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Record;