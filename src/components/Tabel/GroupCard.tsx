import React from 'react'

interface GroupCardProps {
  logo: string | null,
  address: string | null,
  phone: string | null,
  primary_color: string,
  secondary_color: string
}

const GroupCard: React.FC<GroupCardProps> = ({
  logo, 
  address, 
  phone, 
  primary_color, 
  secondary_color
}) => {
  return (
    <div className="rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:shadow-xl hover:scale-105" 
         style={{backgroundColor: primary_color}}>
      {/* Card Header with Logo */}
      <div className="flex justify-center p-16">
        {logo ? (
          <img 
            src={logo} 
            alt="Organization Logo" 
            className=""
            width={120}
            height={120}
          />
        ) : (
          <div className="flex items-center justify-center w-32 h-32 text-center" style={{color: secondary_color}}>
            سنقوم بوضع الشعار الخاص بك هنا
          </div>
        )}
      </div>
      
      {/* Card Content */}
      <div className="p-5 pt-0 space-y-3" style={{color: secondary_color}}>
        {/* Address */}
        <div className="flex items-start gap-2">
          <svg className="w-5 h-5 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
          <span className="text-sm">{address || "سنقوم بوضع العنوان الخاص بك هنا"}</span>
        </div>
        
        {/* Phone */}
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
          </svg>
          <a href={phone ? `tel:${phone}` : "#"} className="text-sm hover:underline">
            {phone || "سنقوم بوضع رقم الهاتف الخاص بك هنا"}
          </a>
        </div>
      </div>
    </div>
  )
}

export default GroupCard