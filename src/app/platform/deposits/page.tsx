"use client"; // Required because we are using useState and useEffect client-side

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

// Import Components
import MessagesCounter from '@/components/MessagesCounter';
import SignInPage from '@/app/signin/page'; // Assuming this is the correct path
import Loading from '@/components/Loading';
import CreateWithdraw from '@/components/CreateWithdraw';
import DepositsList from '@/components/DepositsList';
import WithdrawsList from '@/components/WithdrawsList'; // Make sure this component exists and accepts groupId

// Define possible view states
type ActiveView = 'deposits' | 'withdrawals';

function FinancialsPage() { // Renamed page to be more descriptive
  const { user, groupId, loading } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('deposits'); // Default to deposits

  // --- Loading State ---
  if (loading) {
    return <Loading />;
  }

  // --- Not Authenticated State ---
  if (!loading && !user) {
    return <SignInPage />;
  }

  // --- Authenticated View ---
  if (!groupId) {
     return (
        <div className="flex items-center justify-center h-screen">
            <p className="text-gray-600 text-lg">جاري تحميل بيانات المجموعة...</p>
        </div>
     )
  }


  // --- UPDATED BUTTON STYLES ---
  // Base button style: Added w-1/2 for half width and text-center
  const filterButtonBaseStyle = "w-1/2 py-2 px-3 sm:px-5 text-center rounded-md text-sm font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500";
  // Active button style (Green Accent)
  const filterButtonActiveStyle = "bg-green-600 text-white shadow-sm";
  // Inactive button style
  const filterButtonInactiveStyle = "bg-gray-100 text-gray-700 hover:bg-gray-200";

  return (
    <div className="container mx-auto p-4 md:p-6" dir="rtl"> {/* Add container and RTL */}
      {/* Top Section: Counters and Withdraw Button */}
      <div className='mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        {/* Check if MessagesCounter exists before rendering */}
        {typeof MessagesCounter !== 'undefined' && <MessagesCounter />}
        <div className="flex-shrink-0"> {/* Prevent button from shrinking too much */}
            <CreateWithdraw groupId={groupId} />
        </div>
      </div>

      {/* Filter/Toggle Buttons Container */}
      {/* Removed justify-center, space-x. Using flex to make children take available space */}
      {/* Added gap-x-2 or gap-x-3 for spacing between the half-width buttons */}
      <div className="mb-6 flex gap-x-3 border-b border-gray-200 pb-4 mt-10">
        {/* Button 1: Deposits */}
        <button
          onClick={() => setActiveView('deposits')}
          className={`${filterButtonBaseStyle} ${ // Apply base style
            activeView === 'deposits' ? filterButtonActiveStyle : filterButtonInactiveStyle // Apply active/inactive style
          }`}
        >
          العربونات
        </button>

        {/* Button 2: Withdrawals */}
        <button
          onClick={() => setActiveView('withdrawals')}
          className={`${filterButtonBaseStyle} ${ // Apply base style
            activeView === 'withdrawals' ? filterButtonActiveStyle : filterButtonInactiveStyle // Apply active/inactive style
          }`}
        >
          عمليات السحب
        </button>
      </div>

      {/* Conditionally Rendered Lists */}
      <div className="mt-6">
        {activeView === 'deposits' && <DepositsList groupId={groupId} />}
        {activeView === 'withdrawals' && <WithdrawsList groupId={groupId} />}
      </div>
    </div>
  );
}

export default FinancialsPage;