import React from 'react';

interface PlayerProps {
  name: string;
  phone: string;
  avatar?: string;
}

const Player: React.FC<PlayerProps> = ({ name, phone, avatar }) => {
  return (
    <div className="flex items-center p-4 rounded-lg shadow-md bg-white border border-gray-200 hover:shadow-lg transition-shadow duration-300">
      <div className="flex-shrink-0 mr-4">
        {avatar ? (
          <img 
            src={avatar} 
            alt={`${name}'s avatar`} 
            className="w-12 h-12 rounded-full object-cover border-2 border-blue-500"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 font-bold text-xl border-2 border-blue-500">
            {name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800">{name}</h3>
        <p className="text-sm text-gray-600 flex items-center">
          <svg className="w-4 h-4 mr-1 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          {phone}
        </p>
      </div>
    </div>
  );
};

export default Player;