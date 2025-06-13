"use client";

import React, { useState, useEffect, useRef } from 'react';

interface DateRangeProps {
  from: string | null;
  to: string | null;
  onDateSelect?: (date: string) => void;
  onCalcDays: (status: boolean) => void;
  initialSelectedDate?: string;
  placeholder?: string;
  color?: string;
}

const DateRangeDropdown: React.FC<DateRangeProps> = ({
  from,
  to,
  onDateSelect,
  onCalcDays,
  initialSelectedDate = null,
  placeholder = "اختر التاريخ",
  color = "#10B981",
}) => {
  const [dates, setDates] = useState<Array<{ date: string; dayName: string }>>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(initialSelectedDate || from || null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const initialRenderRef = useRef<boolean>(true);

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 16, g: 185, b: 129 };
  };

  const getRgbColor = () => {
    const rgb = hexToRgb(color);
    return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
  };

  const rgbColor = getRgbColor();

  useEffect(() => {
    if (!from || !to){
      onCalcDays(true)
      return
    } ;

    const getDatesInRange = (startDate: string, endDate: string) => {
      const arabicDayNames = [
        "الأحد",
        "الاثنين",
        "الثلاثاء",
        "الأربعاء",
        "الخميس",
        "الجمعة",
        "السبت",
      ];

      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        console.error("Invalid date format. Please use YYYY-MM-DD format.");
        return [];
      }

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const dateArray = [];
      const currentDate = new Date(start);
      const endDateAdjusted = new Date(end);
      endDateAdjusted.setHours(23, 59, 59, 999);

      while (currentDate <= endDateAdjusted) {
        if (currentDate >= today) {
          const year = currentDate.getFullYear();
          const month = String(currentDate.getMonth() + 1).padStart(2, "0");
          const day = String(currentDate.getDate()).padStart(2, "0");
          const dateString = `${year}-${month}-${day}`;
          const dayIndex = currentDate.getDay();

          dateArray.push({
            date: dateString,
            dayName: arabicDayNames[dayIndex],
          });
        }

        currentDate.setDate(currentDate.getDate() + 1);
      }

      return dateArray;
    };

    const filteredDates = getDatesInRange(from, to);
    onCalcDays(filteredDates.length > 0);
    setDates(filteredDates);
  }, [from, to]);

  useEffect(() => {
    if (initialRenderRef.current && dates.length > 0) {
      initialRenderRef.current = false;

      if (selectedDate) {
        const selectedDateObj = new Date(selectedDate);
        selectedDateObj.setHours(0, 0, 0, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDateObj < today) {
          setSelectedDate(dates[0].date);
          if (onDateSelect) {
            onDateSelect(dates[0].date);
          }
        }
      }
    }
  }, [dates, onDateSelect]);

  const handleDateSelect = (date: string, dayName?: string) => {
    setSelectedDate(date);
    setIsOpen(false);
    if (onDateSelect) {
      onDateSelect(date);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getSelectedDayName = () => {
    if (!selectedDate) return "";
    const selectedItem = dates.find((item) => item.date === selectedDate);
    return selectedItem ? selectedItem.dayName : "";
  };

  const generateButtonClasses = () => {
    return `w-full p-3 bg-white border border-gray-300 rounded-lg flex items-center justify-between text-right shadow-sm hover:border-opacity-100 focus:outline-none focus:ring-2 focus:ring-opacity-30 focus:border-opacity-100 transition-colors duration-200`;
  };

  const generateItemClasses = (isSelected: boolean) => {
    return `w-full text-right px-4 py-3 focus:outline-none transition-colors duration-200 ${
      isSelected ? "font-medium" : ""
    }`;
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="relative w-full max-w-md" ref={dropdownRef} dir="rtl">
      {(!from || !to) ? (
        <input
          type="date"
          min={today}
          value={selectedDate || today}
          onChange={(e) => handleDateSelect(e.target.value)}
          className="w-full p-3 bg-white border border-gray-300 rounded-lg text-right shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      ) : (
        <>
          <style jsx>{`
            .dropdown-toggle:hover {
              border-color: ${color};
            }
            .dropdown-toggle:focus {
              border-color: ${color};
              box-shadow: 0 0 0 2px rgba(${rgbColor}, 0.3);
            }
            .dropdown-item:hover {
              background-color: rgba(${rgbColor}, 0.1);
            }
            .dropdown-item-selected {
              background-color: rgba(${rgbColor}, 0.1);
              color: rgba(${rgbColor}, 1);
            }
          `}</style>

          <button
            className={`dropdown-toggle ${generateButtonClasses()}`}
            onClick={() => setIsOpen(!isOpen)}
            type="button"
            style={{ borderColor: isOpen ? color : undefined }}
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
              className={`w-5 h-5 transition-transform duration-200 ${
                isOpen ? "transform rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>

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
                        className={`dropdown-item ${generateItemClasses(selectedDate === item.date)} ${
                          selectedDate === item.date ? "dropdown-item-selected" : ""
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
        </>
      )}
    </div>
  );
};

export default DateRangeDropdown;
