import React, { useState, useEffect } from 'react';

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
  isPrivate?: boolean; // Added new prop for private/public status
  activeFields?: FieldType[]; // Make it optional
  onDetailsClick?: () => void;
  onStatusChange?: (newStatus: boolean) => void;
  onPrivateChange?: (newPrivateStatus: boolean) => void; // Added callback for private status change
}

interface FieldName {
  id: number;
  name: string;
}

// Platform logo components
const TelegramLogo = () => (
  <img src='/cdnlogo.com_telegram.svg' width={40}></img>
);

const WhatsAppLogo = () => (
  <img src='/cdnlogo.com_whatsapp-icon.svg' width={40}></img>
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
  isPrivate = false, // Default to public if not provided 
  onDetailsClick,
  onStatusChange,
  onPrivateChange
}) => {
  const [isActive, setIsActive] = useState(active);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showFieldsSelector, setShowFieldsSelector] = useState(false);
  
  // New state for private/public status
  const [isBotPrivate, setIsBotPrivate] = useState(isPrivate);
  const [privateLoading, setPrivateLoading] = useState(false);
  
  // States for welcome message
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [welcomeMessageLoading, setWelcomeMessageLoading] = useState(false);
  const [isEditingWelcome, setIsEditingWelcome] = useState(false);
  const [welcomeMessageInput, setWelcomeMessageInput] = useState('');
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(false);
  
  // Safely extract field IDs with proper error handling
  const getInitialSelectedFields = () => {
    if (!activeFields || !Array.isArray(activeFields)) {
      return [];
    }
    return activeFields
      .filter(field => field && field !== undefined)
      .map(field => {
        if (typeof field === 'number') {
          return field;
        }
        if (typeof field === 'string') {
          const parsed = parseInt(field);
          return isNaN(parsed) ? -1 : parsed; // Use -1 as fallback or some other logic
        }
        return -1; // Default fallback
      })
      .filter(id => id !== -1); // Remove any invalid IDs
  };
  
  const [selectedFields, setSelectedFields] = useState<number[]>(getInitialSelectedFields());
  const [fieldUpdateLoading, setFieldUpdateLoading] = useState(false);

 
  // Fetch welcome message when component mounts or when id changes
  useEffect(() => {
    if (id) {
      fetchWelcomeMessage();
    }
    
  }, [id]);



  // Function to fetch welcome message
  const fetchWelcomeMessage = async () => {
    setWelcomeMessageLoading(true);
    try {
      const response = await fetch('/api/welcome_message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          botId: id
        }),
      });
      const data = await response.json();
      
      if (response.ok) {
        setWelcomeMessage(data.message || '');
        setWelcomeMessageInput(data.message || '');
      } else {
        setMessage(data.message || 'حدث خطأ أثناء جلب رسالة الترحيب');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error fetching welcome message:', error);
      setMessage('حدث خطأ في الاتصال');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setWelcomeMessageLoading(false);
    }
  };

  // Function to update welcome message
  const updateWelcomeMessage = async () => {
    setWelcomeMessageLoading(true);
    try {
      const response = await fetch('/api/edit_welcome_message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          botId: id,
          message: welcomeMessageInput,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setWelcomeMessage(welcomeMessageInput);
        setIsEditingWelcome(false);
        setMessage(data.message || 'تم تحديث رسالة الترحيب بنجاح');
      } else {
        setMessage(data.message || 'حدث خطأ أثناء تحديث رسالة الترحيب');
      }
    } catch (error) {
      console.error('Error updating welcome message:', error);
      setMessage('حدث خطأ في الاتصال');
    } finally {
      setWelcomeMessageLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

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

  // Function to toggle private status
  const togglePrivateStatus = async () => {
    setPrivateLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/bot_private', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          isPrivate: !isBotPrivate,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setIsBotPrivate(!isBotPrivate);
        if (onPrivateChange) onPrivateChange(!isBotPrivate);
        setMessage(data.message || 'تم تحديث إعدادات الخصوصية بنجاح');
      } else {
        setMessage(data.message || 'حدث خطأ أثناء تحديث إعدادات الخصوصية');
      }
    } catch (error) {
      setMessage('حدث خطأ في الاتصال');
      console.error('Error toggling private status:', error);
    } finally {
      setPrivateLoading(false);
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

  // Function to display welcome message with line breaks preserved
  const renderWelcomeMessage = () => {
    if (!welcomeMessage) {
      return <span className="text-gray-400">لا توجد رسالة ترحيب محددة</span>;
    }
    
    // Split the message by newlines and render each line with a <br> tag
    return welcomeMessage.split('\n').map((line, index) => (
      <React.Fragment key={index}>
        {line}
        {index < welcomeMessage.split('\n').length - 1 && <br />}
      </React.Fragment>
    ));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-all duration-300 border border-gray-100" dir="rtl">
      {/* Status Badges and ID */}
      <div className="flex justify-between items-center mb-5">
        <div className="flex space-x-2 gap-2">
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
          
          {/* New button for private/public toggle */}
          <button 
            onClick={togglePrivateStatus}
            disabled={privateLoading}
            className={`mr-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium cursor-pointer transition-colors ${
              isBotPrivate ? 'bg-purple-100 text-purple-800 hover:bg-purple-200' : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
            }`}
          >
            {privateLoading ? (
              <span className="ml-2">جاري التحديث...</span>
            ) : (
              <>
                <span className={`w-2 h-2 rounded-full ml-2 ${isBotPrivate ? 'bg-purple-600' : 'bg-blue-600'}`}></span>
                {isBotPrivate ? "خاص" : "عام"}
              </>
            )}
          </button>
        </div>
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
        
        {/* Display the private mode description */}
        {isBotPrivate && (
          <span className="text-xs text-purple-600 mt-1 block">
            خاص يرد فقط علي الاعبين المسجلين
          </span>
        )}
      </div>
      
      {/* Welcome Message Section */}
      <div className="mt-4 border-b border-gray-200 pb-4 mb-4">
        <div className="flex justify-between items-center">
          <button 
            onClick={() => setShowWelcomeMessage(!showWelcomeMessage)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            {showWelcomeMessage ? 'إغلاق رسالة الترحيب' : 'إدارة رسالة الترحيب'}
          </button>
        </div>
        
        {showWelcomeMessage && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md">
            {welcomeMessageLoading ? (
              <div className="text-center py-2">
                <span className="text-sm text-gray-600">جاري التحميل...</span>
              </div>
            ) : isEditingWelcome ? (
              <div>
                <h4 className="text-sm font-semibold mb-2">تعديل رسالة الترحيب:</h4>
                <textarea
                  value={welcomeMessageInput}
                  onChange={(e) => setWelcomeMessageInput(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md text-sm"
                  rows={4}
                  placeholder="أدخل رسالة الترحيب..."
                  style={{ whiteSpace: "pre-wrap" }}
                />
                <div className="mt-3 flex justify-end space-x-2">
                  <button
                    onClick={() => setIsEditingWelcome(false)}
                    className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400 ml-2"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={updateWelcomeMessage}
                    disabled={welcomeMessageLoading}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                  >
                    {welcomeMessageLoading ? 'جاري الحفظ...' : 'حفظ'}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-sm font-semibold">رسالة الترحيب:</h4>
                  <button
                    onClick={() => setIsEditingWelcome(true)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    تعديل
                  </button>
                </div>
                <div className="p-2 bg-white border border-gray-200 rounded-md text-sm">
                  {renderWelcomeMessage()}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Fields Selection Section */}
      <div className="mt-4">
        <div className="flex justify-between items-center">
          <button 
            onClick={() => setShowFieldsSelector(!showFieldsSelector)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            {showFieldsSelector ? 'إغلاق إدارة الحقول' : 'إدارة الحقول'}
          </button>
          <button
            onClick={onDetailsClick}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
          >
            <span>التفاصيل</span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 mr-1">
              <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
        
        {showFieldsSelector && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md">
            <h4 className="text-sm font-semibold mb-2">اختر الحقول المطلوبة:</h4>
            <div className="grid grid-cols-2 gap-2">
              {allFieldsNames.map(field => (
                <div key={field.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`field-${field.id}`}
                    checked={selectedFields.includes(field.id)}
                    onChange={() => toggleField(field.id)}
                    className="text-blue-600 focus:ring-blue-500 h-4 w-4 ml-2"
                  />
                  <label htmlFor={`field-${field.id}`} className="text-sm text-gray-700">
                    {field.name}
                  </label>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-end">
              <button
                onClick={updateFields}
                disabled={fieldUpdateLoading}
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
              >
                {fieldUpdateLoading ? 'جاري التحديث...' : 'تحديث الحقول'}
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Status Message */}
      {message && (
        <div className="mt-4 p-2 bg-blue-50 text-blue-700 rounded-md text-sm text-center">
          {message}
        </div>
      )}
    </div>
  );
};

export default BotCard;