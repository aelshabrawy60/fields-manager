import React, { useState } from 'react';

interface FieldType {
  id: string | number;
  name: string;
  value: React.ReactNode;
}

interface BotProps {
  id: string | number;
  name: string;
  allFieldsNames: FieldName[];
  type: string;
  active: boolean;
  activeFields?: FieldType[]; // Make it optional
  onDetailsClick?: () => void;
  onStatusChange?: (newStatus: boolean) => void;
}

interface FieldName {
  id: number;
  name: string;
}

// Platform logo components
const TelegramLogo = () => (
  <img src='cdnlogo.com_telegram.svg' width={40}></img>
);

const WhatsAppLogo = () => (
  <img src='cdnlogo.com_whatsapp-icon.svg' width={40}></img>
);

const DefaultBotLogo = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-gray-600">
    <path d="M12 2a8 8 0 00-8 8c0 3.04 1.69 5.71 4.19 7.08A4.51 4.51 0 0112 23a4.51 4.51 0 013.81-5.92A8.001 8.001 0 0020 10a8 8 0 00-8-8zm-5 8a5 5 0 0110 0c0 2.76-2.24 5-5 5s-5-2.24-5-5zm5 10a2.5 2.5 0 00-2.5-2.5h5a2.5 2.5 0 00-2.5 2.5z" />
  </svg>
);

const BotCard: React.FC<BotProps> = ({ 
  id, 
  activeFields = [], // Default to empty array if not provided
  allFieldsNames = [], // Default to empty array
  type, 
  name, 
  active, 
  onDetailsClick,
  onStatusChange 
}) => {
  const [isActive, setIsActive] = useState(active);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showFieldsSelector, setShowFieldsSelector] = useState(false);
  
  // Safely extract field IDs with proper error handling
  const getInitialSelectedFields = () => {
    if (!activeFields || !Array.isArray(activeFields)) {
      return [];
    }
    
    return activeFields
      .filter(field => field && field.id !== undefined)
      .map(field => {
        if (typeof field.id === 'number') {
          return field.id;
        }
        if (typeof field.id === 'string') {
          const parsed = parseInt(field.id);
          return isNaN(parsed) ? -1 : parsed; // Use -1 as fallback or some other logic
        }
        return -1; // Default fallback
      })
      .filter(id => id !== -1); // Remove any invalid IDs
  };
  
  const [selectedFields, setSelectedFields] = useState<number[]>(getInitialSelectedFields());
  const [fieldUpdateLoading, setFieldUpdateLoading] = useState(false);

  // Function to determine which logo to display
  const getPlatformLogo = () => {
    const normalizedType = type.toLowerCase();
    
    if (normalizedType.includes('telegram')) {
      return <TelegramLogo />;
    } else if (normalizedType.includes('whatsapp')) {
      return <WhatsAppLogo />;
    } else {
      return <DefaultBotLogo />;
    }
  };

  // Function to toggle bot active status
  const toggleActiveStatus = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/bot_active', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          active: !isActive,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setIsActive(!isActive);
        if (onStatusChange) onStatusChange(!isActive);
        setMessage(data.message || 'تم تحديث الحالة بنجاح');
      } else {
        setMessage(data.message || 'حدث خطأ أثناء تحديث الحالة');
      }
    } catch (error) {
      setMessage('حدث خطأ في الاتصال');
      console.error('Error toggling active status:', error);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000); // Clear message after 3 seconds
    }
  };

  // Function to toggle a field selection
  const toggleField = (fieldId: number) => {
    setSelectedFields(prev => {
      if (prev.includes(fieldId)) {
        return prev.filter(id => id !== fieldId);
      } else {
        return [...prev, fieldId];
      }
    });
  };

  // Function to update fields
  const updateFields = async () => {
    setFieldUpdateLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/bot_fields', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          fields: selectedFields,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage(data.message || 'تم تحديث الحقول بنجاح');
        setShowFieldsSelector(false);
      } else {
        setMessage(data.message || 'حدث خطأ أثناء تحديث الحقول');
      }
    } catch (error) {
      setMessage('حدث خطأ في الاتصال');
      console.error('Error updating fields:', error);
    } finally {
      setFieldUpdateLoading(false);
      setTimeout(() => setMessage(''), 3000); // Clear message after 3 seconds
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-all duration-300 border border-gray-100" dir="rtl">
      {/* Status Badge and ID */}
      <div className="flex justify-between items-center mb-5">
        <button 
          onClick={toggleActiveStatus}
          disabled={loading}
          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium cursor-pointer transition-colors ${
            isActive ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-red-100 text-red-800 hover:bg-red-200'
          }`}
        >
          {loading ? (
            <span className="ml-2">جاري التحديث...</span>
          ) : (
            <>
              <span className={`w-2 h-2 rounded-full ml-2 ${isActive ? 'bg-green-600 animate-pulse' : 'bg-red-600'}`}></span>
              {isActive ? "فعال" : "متوقف"}
            </>
          )}
        </button>
        <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">#{id}</span>
      </div>
      
      {/* Bot Name and Type with Logo */}
      <div className="border-b border-gray-200 pb-4 mb-4">
        <div className="flex items-center mb-2">
          <div className="ml-2 p-2 bg-gray-50 rounded-full">
            {getPlatformLogo()}
          </div>
          <h3 className="text-xl font-bold text-gray-800">{name}</h3>
        </div>
        <span className="text-sm text-gray-600 block">{type}</span>
      </div>
      
      {/* Field Management Section */}
      <div className="mt-4">
        <div className="flex justify-between items-center">
          <button 
            onClick={() => setShowFieldsSelector(!showFieldsSelector)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            {showFieldsSelector ? 'إغلاق' : 'إدارة الملاعب'}
          </button>
          <span className="text-xs text-gray-500">{selectedFields.length} ملعب نشط</span>
        </div>
        
        {showFieldsSelector && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md">
            <h4 className="text-sm font-semibold mb-2">تحديد الملاعب النشطة:</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {allFieldsNames.map(field => (
                <div key={field.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`field-${field.id}`}
                    checked={selectedFields.includes(field.id)}
                    onChange={() => toggleField(field.id)}
                    className="ml-2"
                  />
                  <label htmlFor={`field-${field.id}`} className="text-sm">{field.name}</label>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-end">
              <button
                onClick={updateFields}
                disabled={fieldUpdateLoading}
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
              >
                {fieldUpdateLoading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Feedback Message */}
      {message && (
        <div className={`mt-4 py-2 px-3 rounded-md text-sm ${message.includes('خطأ') ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
          {message}
        </div>
      )}
      
      {/* Detail button */}
      {onDetailsClick && (
        <div className="mt-4">
          <button
            onClick={onDetailsClick}
            className="text-gray-600 hover:text-gray-800 text-sm"
          >
            عرض التفاصيل
          </button>
        </div>
      )}
    </div>
  );
};

export default BotCard;