import React, { useState, useEffect, useCallback } from 'react';
import { Clock, Plus, Trash2 } from 'lucide-react';

type PriceRange = {
  from: number;
  to: number;
  price: number;
};

interface HourlyPricingProps {
  value?: PriceRange[];
  onChange?: (ranges: PriceRange[]) => void;
}

const HourlyPricingComponent: React.FC<HourlyPricingProps> = ({ value, onChange }) => {
  const [priceRanges, setPriceRanges] = useState<PriceRange[]>(value ||[
    { from: 6, to: 18, price: 200 },
    { from: 18, to: 1, price: 250 },
  ]);

  useEffect(() => {
    if (value && Array.isArray(value) && value.length > 0) {
      setPriceRanges(value);
    }
  }, [value]);

  // Use useCallback to memoize the onChange call
  const handlePriceRangesChange = useCallback((newRanges: PriceRange[]) => {
    if (onChange) {
      onChange(newRanges);
    }
  }, [value]);

  // Call onChange when priceRanges change, but only if it's different from the current value
  useEffect(() => {
    // Only call onChange if the ranges are different from the incoming value
    if (JSON.stringify(priceRanges) !== JSON.stringify(value)) {
      handlePriceRangesChange(priceRanges);
    }
  }, [priceRanges, value, handlePriceRangesChange]);

  const addNewRange = () => {
    setPriceRanges([...priceRanges, { from: 0, to: 1, price: 0 }]);
  };

  const updateRange = (index: number, field: keyof PriceRange, val: string) => {
    const updated = priceRanges.map((range, i) =>
      i === index ? { ...range, [field]: parseInt(val) || 0 } : range
    );
    setPriceRanges(updated);
  };

  const removeRange = (index: number) => {
    setPriceRanges(priceRanges.filter((_, i) => i !== index));
  };

  const formatTime = (hour: number) => {
    const period = hour >= 12 ? 'م' : 'ص';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
  };

  return (
    <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-200 max-w-full">
      {/* Header */}
      <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center flex-shrink-0">
          <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-xs sm:text-sm font-bold text-gray-800 truncate">تسعير الساعات</h3>
          <p className="text-xs text-gray-600 hidden sm:block">إدارة الأسعار حسب الفترات الزمنية</p>
        </div>
        <button
          onClick={addNewRange}
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-1.5 sm:p-2 rounded-lg transition-colors flex-shrink-0"
        >
          <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>
      </div>

      {/* Price Ranges */}
      <div className="space-y-3">
        {priceRanges.map((range, index) => (
          <div
            key={index}
            className="bg-white rounded-lg p-3 border border-gray-200"
          >
            {/* Mobile Layout */}
            <div className="block sm:hidden space-y-3">
              {/* Time Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    من الساعة
                  </label>
                  <select
                    value={range.from}
                    onChange={(e) => updateRange(index, 'from', e.target.value)}
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i}>
                        {formatTime(i)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    إلى الساعة
                  </label>
                  <select
                    value={range.to}
                    onChange={(e) => updateRange(index, 'to', e.target.value)}
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i}>
                        {formatTime(i)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price and Delete Row */}
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    السعر (ج.م)
                  </label>
                  <input
                    type="number"
                    value={range.price}
                    onChange={(e) => updateRange(index, 'price', e.target.value)}
                    placeholder="0"
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <button
                  onClick={() => removeRange(index)}
                  disabled={priceRanges.length === 1}
                  className="p-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded transition-colors flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden sm:grid grid-cols-12 gap-2 items-center">
              {/* From Time */}
              <div className="col-span-4">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  من الساعة
                </label>
                <select
                  value={range.from}
                  onChange={(e) => updateRange(index, 'from', e.target.value)}
                  className="w-full p-1.5 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i} value={i}>
                      {formatTime(i)}
                    </option>
                  ))}
                </select>
              </div>

              {/* To Time */}
              <div className="col-span-4">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  إلى الساعة
                </label>
                <select
                  value={range.to}
                  onChange={(e) => updateRange(index, 'to', e.target.value)}
                  className="w-full p-1.5 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i} value={i}>
                      {formatTime(i)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div className="col-span-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  السعر (ج.م)
                </label>
                <input
                  type="number"
                  value={range.price}
                  onChange={(e) => updateRange(index, 'price', e.target.value)}
                  placeholder="0"
                  className="w-full p-1.5 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Delete Button */}
              <div className="col-span-1">
                <button
                  onClick={() => removeRange(index)}
                  disabled={priceRanges.length === 1}
                  className="w-full p-1.5 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="mt-3 p-2 bg-indigo-50 rounded text-xs sm:text-sm text-indigo-800">
              من {formatTime(range.from)} إلى {formatTime(range.to)} - 
              <span className="font-bold"> {range.price} ج.م</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HourlyPricingComponent;