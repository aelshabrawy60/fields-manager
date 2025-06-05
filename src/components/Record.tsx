import React, { useState } from 'react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import axios from 'axios';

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
  status: string;
  onSuccess?: () => void;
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
  status: initialStatus,
  slot_id,
  onSuccess,
}) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [status, setStatus] = useState(initialStatus);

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

  // Get status styling
  const getStatusStyle = () => {
    if (status === "pending") {
      return {
        color: 'bg-yellow-50 border-yellow-300',
        textColor: 'text-yellow-700',
        borderColor: 'border-yellow-300'
      };
    }
    return {
      color: '',
      textColor: '',
      borderColor: ''
    };
  };

  const { emoji, color, textColor, actionText } = getActionDetails();
  const statusStyle = getStatusStyle();

  // Override color if status is pending
  const cardColor = status === "pending" ? statusStyle.color : color;
  
  const handleConfirmPayment = async () => {
    if (!slot_id) return;
    
    setIsConfirming(true);
    try {
      await axios.post('/api/confirm_slot', { id: slot_id });
      // Update local status to remove pending state
      setStatus('confirmed');
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error confirming payment:', error);
      alert('فشل تأكيد الدفع. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div className={`mb-3 rounded-lg border shadow-sm ${cardColor}`}>
      <div className="p-3">
        {/* Header with action type and time */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-1">
            <span>{emoji}</span>
            <span className={`text-sm font-bold ${textColor}`}>{actionText}</span>
          </div>
          <span className="text-xs text-gray-500">{fieldName}</span>
        </div>
        
        {/* Status indicator for pending */}
        {status === "pending" && (
          <div className={`mb-2 py-1 px-2 rounded-md inline-block ${statusStyle.textColor} ${statusStyle.color} border ${statusStyle.borderColor}`}>
            <span className="text-sm font-medium">في انتظار تأكيد الدفع</span>
          </div>
        )}
        
        {/* Success message after confirmation */}
        {status === "confirmed" && initialStatus === "pending" && (
          <div className="mb-2 py-1 px-2 rounded-md inline-block text-green-700 bg-green-50 border border-green-300">
            <span className="text-sm font-medium">تم تأكيد الدفع</span>
          </div>
        )}
        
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
        
        {/* Confirmation button for pending status
        
        {status === "pending" && (
          <div className="mt-3">
            <button
              onClick={handleConfirmPayment}
              disabled={isConfirming}
              className="w-full py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md transition-colors"
            >
              {isConfirming ? 'جاري التأكيد...' : 'تأكيد الدفع'}
            </button>
          </div>
        )}
        */}
        
      </div>
    </div>
  );
};

export default Record;