import React, { useState, useEffect, useRef } from 'react';

interface DateRangeProps {
  from: string; // Format: "YYYY-MM-DD"
  to: string;   // Format: "YYYY-MM-DD"
  onDateSelect?: (date: string) => void;
  initialSelectedDate?: string; // Optional initial selected date
  placeholder?: string;
}

const DateRangeDropdown: React.FC<DateRangeProps> = ({ 
  from, 
  to, 
  onDateSelect,
  initialSelectedDate = null,
  placeholder = "اختر التاريخ" 
}) => {
  const [dates, setDates] = useState<Array<{ date: string, dayName: string }>>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(from);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Arabic day names
  const arabicDayNames = [
    'الأحد',    // Sunday
    'الاثنين',  // Monday
    'الثلاثاء', // Tuesday
    'الأربعاء', // Wednesday
    'الخميس',   // Thursday
    'الجمعة',   // Friday
    'السبت'     // Saturday
  ];

  // Function to get all dates between from and to (excluding past dates)
  useEffect(() => {
    const getDatesInRange = (startDate: string, endDate: string) => {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setDate(end.getDate() );
      
      // Get today's date at the beginning of the day (midnight)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // Validate dates
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        console.error('Invalid date format. Please use YYYY-MM-DD format.');
        return [];
      }
      
      const dateArray = [];
      let currentDate = new Date(start);
      
      // Loop until reaching end date
      while (currentDate <= end) {
        // Only include dates that are today or in the future
        if (currentDate >= today) {
          const dateString = currentDate.toISOString().split('T')[0];
          const dayIndex = currentDate.getDay();
          
          dateArray.push({
            date: dateString,
            dayName: arabicDayNames[dayIndex]
          });
        }
        
        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      return dateArray;
    };

    const filteredDates = getDatesInRange(from, to);
    setDates(filteredDates);
    
    // If the initially selected date is in the past, select the first available date instead
    if (selectedDate) {
      const selectedDateObj = new Date(selectedDate);
      selectedDateObj.setHours(0, 0, 0, 0);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDateObj < today && filteredDates.length > 0) {
        setSelectedDate(filteredDates[0].date);
        if (onDateSelect) {
          onDateSelect(filteredDates[0].date);
        }
      }
    }
  }, [from, to, selectedDate, onDateSelect]);

  // Handle date selection
  const handleDateSelect = (date: string, dayName: string) => {
    setSelectedDate(date);
    setIsOpen(false);
    if (onDateSelect) {
      onDateSelect(date);
    }
  };

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Find the selected date's day name
  const getSelectedDayName = () => {
    if (!selectedDate) return '';
    const selectedItem = dates.find(item => item.date === selectedDate);
    return selectedItem ? selectedItem.dayName : '';
  };

  return (
    <div className="relative w-full max-w-md" ref={dropdownRef} dir="rtl">
      {/* Dropdown button */}
      <button
        className="w-full p-3 bg-white border border-gray-300 rounded-lg flex items-center justify-between text-right shadow-sm hover:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
        onClick={() => setIsOpen(!isOpen)}
        type="button"
      >
        <div>
          {selectedDate && getSelectedDayName() ? (
            <span>
              <span className="font-bold">{getSelectedDayName()}</span>
              <span className="mx-2">-</span>
              <span>{selectedDate}</span>
            </span>
          ) : (
            <span className="text-gray-500">{placeholder}</span>
          )}
        </div>
        <svg 
          className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {dates.length === 0 ? (
            <p className="p-3 text-center text-red-500">لا توجد تواريخ مستقبلية متاحة</p>
          ) : (
            <ul className="py-1">
              {dates.map((item) => (
                <li key={item.date}>
                  <button
                    type="button"
                    className={`w-full text-right px-4 py-3 hover:bg-green-50 focus:outline-none ${
                      selectedDate === item.date ? 'bg-green-100 text-green-800 font-medium' : ''
                    }`}
                    onClick={() => handleDateSelect(item.date, item.dayName)}
                  >
                    <span className="font-bold">{item.dayName}</span>
                    <span className="mx-2">-</span>
                    <span>{item.date}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default DateRangeDropdown;