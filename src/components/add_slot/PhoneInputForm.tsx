// src/components/PhoneInputForm.tsx
import React, { useState } from 'react';

// Assuming CountryCode is exported from your AddSlotClient or a types file
// If it's in AddSlotClient.tsx, you might do:
// import { CountryCode } from './AddSlotClient'; 
// Or define it here if it's more specific to this form
export interface CountryCode { // Or import from a shared types file
  code: string;
  flag: string;
  name: string;
}

interface PhoneInputFormProps {
  phone: string;
  onPhoneChange: (value: string) => void;
  selectedCountryCode: CountryCode;
  onCountryCodeChange: (country: CountryCode) => void;
  countryCodes: CountryCode[];
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  primary_color?: string | null;
}

const PhoneInputForm: React.FC<PhoneInputFormProps> = ({
  phone,
  onPhoneChange,
  selectedCountryCode,
  onCountryCodeChange,
  countryCodes,
  onSubmit,
  isLoading,
  primary_color
}) => {
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  return (
    <form onSubmit={onSubmit}>
      <div className="mb-4">
        <label htmlFor="phone" className="block text-sm font-medium mb-2">
          رقم الهاتف
        </label>
        <div className="relative flex">
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value)}
            placeholder="(بالانجيليزية) أدخل رقم الهاتف"
            className="flex-grow p-3 py-2 border rounded-r-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-left placeholder:text-right border-l-0"
            disabled={isLoading}
          />
          <div className="relative">
            <button
              type="button"
              className="flex items-center justify-center h-full px-3 border bg-white border-gray-300 rounded-l-lg"
              onClick={() => setShowCountryDropdown(!showCountryDropdown)}
              disabled={isLoading}
            >
              <span>{selectedCountryCode.code}</span>
            </button>
            
            {showCountryDropdown && (
              <div className="absolute z-50 left-0 w-[250px] mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                {countryCodes.map(country => (
                  <div 
                    key={country.code}
                    className="p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 flex items-center transition-colors duration-150"
                    onClick={() => {
                      onCountryCodeChange(country);
                      setShowCountryDropdown(false);
                    }}
                  >
                    <span className="mr-2">{country.flag}</span>
                    <span className="mr-2">{country.code}</span>
                    <span className="text-gray-600">{country.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <button
        type="submit"
        style={{backgroundColor: primary_color ? primary_color : '#1db954'}}
        className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
        disabled={isLoading}
      >
        {isLoading ? 'جاري التحقق...' : 'متابعة'}
      </button>
    </form>
  );
};

export default PhoneInputForm;