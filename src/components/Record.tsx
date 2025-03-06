import React from 'react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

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
}

const Record: React.FC<RecordProps> = ({
  action,
  name,
  from,
  to,
  phone,
  created_at,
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

  const fromFormatted = formatDateToArabic(from);
  const dayInArabic = getDayInArabic(from);

  // Get icon and color based on action
  const getActionDetails = () => {
    switch (action) {
      case 'add':
        return {
          icon: '✅',
          color: 'bg-green-100 text-green-800',
          text: `تم إضافة حجز باسم ${name} يوم ${dayInArabic} ${fromFormatted}`
        };
      case 'edit':
        return {
          icon: '✏️',
          color: 'bg-blue-100 text-blue-800',
          text: `تم تعديل حجز باسم ${name} يوم ${dayInArabic} ${fromFormatted}`
        };
      case 'cancel':
        return {
          icon: '❌',
          color: 'bg-red-100 text-red-800',
          text: `تم إلغاء حجز باسم ${name} يوم ${dayInArabic} ${fromFormatted}`
        };
      default:
        return {
          icon: 'ℹ️',
          color: 'bg-gray-100 text-gray-800',
          text: `حجز باسم ${name}`
        };
    }
  };

  const { icon, color, text } = getActionDetails();

  return (
    <div className={`rounded-lg p-4 shadow-sm mb-3 rtl ${color}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 space-x-reverse">
          <span className="text-xl">{icon}</span>
          <div>
            <p className="font-bold text-right">{text}</p>
            <p className="text-sm opacity-75 text-right">هاتف: {phone}</p>
            <p className="text-sm opacity-75 text-right">
              من {formatDateToArabic(from)} إلى {formatDateToArabic(to)}
            </p>
          </div>
        </div>
        <div className="text-xs opacity-50 text-right">
          {formatDateToArabic(created_at)}
        </div>
      </div>
    </div>
  );
};

export default Record;