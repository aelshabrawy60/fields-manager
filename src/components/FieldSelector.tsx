import React from 'react'

interface FieldsData {
  id: string
  name: string
  workingFrom: string
  workingTo: string
  min_unit: number
  deposit_rule: string
}

interface FieldSelectorProps {
  fields: FieldsData[]
  selectedFieldId: string
  color?: string;
  onChange: (id: string) => void
}

const FieldSelector: React.FC<FieldSelectorProps> = ({ fields, selectedFieldId, onChange, color = "#43A047" }) => {

  // Convert hex to RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 16, g: 185, b: 129 }; // Default to green RGB if conversion fails
  };
  
  const rgb = hexToRgb(color);

  const selectedBg = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const lightBg = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`;
  const borderColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.5)`;
  const textColor = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  if (fields.length > 6) {
    return (
      <div className="relative">
        <select
          value={selectedFieldId}
          onChange={(e) => onChange(e.target.value)}
          style={{
            backgroundColor: lightBg,
            color: textColor,
            borderColor: borderColor
          }}
          className="px-3 py-2.5 appearance-none outline-none w-full border rounded-md"
        >
          {fields.map((field) => (
            <option key={field.id} value={field.id}>
              {field.name}
            </option>
          ))}
        </select>

        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pr-3">
          {/* Custom arrow icon */}
          <svg
            className="w-4 h-4 ml-2"
            style={{ color: textColor }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-4">
      {fields.map((field) => (
        <div
          key={field.id}
          onClick={() => onChange(field.id)}
          style={{
            backgroundColor: selectedFieldId == field.id ? selectedBg : lightBg,
            color: selectedFieldId == field.id ? '#ffffff' : textColor,
          }}
          className="px-3 rounded-md py-2 flex-1 text-center cursor-pointer min-w-fit"
        >
          {field.name}
        </div>
      ))}
    </div>
  )
}

export default FieldSelector
