// src/components/NameInputForm.tsx
import React from 'react';

interface NameInputFormProps {
  name: string;
  onNameChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  primary_color?: string | null;
}

const NameInputForm: React.FC<NameInputFormProps> = ({
  name,
  onNameChange,
  onSubmit,
  isLoading,
  primary_color
}) => {
  return (
    <form onSubmit={onSubmit}>
      <div className="mb-4">
        <label htmlFor="name" className="block text-sm font-medium mb-2">
          الاسم
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="أدخل اسمك"
          className="w-full p-3 py-2 border rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
          disabled={isLoading}
        />
      </div>
      <button
        type="submit"
        style={{backgroundColor: primary_color ? primary_color : '#1db954'}}
        className={`w-full text-white py-2 px-4 rounded-md font-medium text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
        disabled={isLoading}
      >
        {isLoading ? 'جاري التسجيل...' : 'تسجيل'}
      </button>
    </form>
  );
};

export default NameInputForm;