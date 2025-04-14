"use client"
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface Withdrawal {
  id: number;
  amount: number;
  created_at: string;
  status: string;
  methode: string;
  methode_id: string;
}

interface WithdrawsListProps {
  groupId: number;
}

const WithdrawsList: React.FC<WithdrawsListProps> = ({ groupId }) => {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchWithdrawals = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/withdraws?groupId=${groupId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setWithdrawals(
        (data.withdrawals || []).sort(
          (a: Withdrawal, b: Withdrawal) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      );
      
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, [groupId]);

  // Format date to Arabic format
  const formatDateToArabic = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'yyyy/MM/dd hh:mm a', { locale: ar });
    } catch (error) {
      return dateString;
    }
  };

  // Filter withdrawals based on search term
  const filteredWithdrawals = withdrawals

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">السحوبات</h1>
        
        {/* Skeleton for search bar */}
        <div className="mb-6 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="h-5 w-5 bg-gray-300 rounded"></div>
          </div>
          <div className="w-full h-12 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>
        
        {/* Skeleton for withdrawal cards */}
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-4 animate-pulse">
              <div className="flex justify-between items-center mb-4">
                <div className="flex-1 space-y-2">
                  <div className="h-5 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
                <div className="h-8 w-24 bg-gray-300 rounded-full"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-300 rounded w-full"></div>
                <div className="h-4 bg-gray-300 rounded w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-auto max-w-2xl mt-8 rounded-md shadow-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">خطأ في تحميل السحوبات</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button 
              className="mt-3 bg-red-100 hover:bg-red-200 text-red-800 font-semibold py-1 px-3 rounded-md text-sm transition-colors duration-300"
              onClick={() => window.location.reload()}
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-gray-50 min-h-screen">
            
      {/* Withdrawals list */}
      {filteredWithdrawals.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-2 text-lg font-medium text-gray-900">لم يتم العثور على سحوبات</h3>
          <p className="mt-1 text-gray-500">لا توجد سحوبات متاحة حالياً</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredWithdrawals.map((withdrawal) => (
            <div key={withdrawal.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{withdrawal.methode}</h3>
                    <p className="text-gray-600 text-sm">{withdrawal.methode_id}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(withdrawal.status)}`}>
                    {withdrawal.status == 'pending'? 'قيد المراجعة': 'مؤكدة'}
                  </div>
                </div>
                
                <div className="flex justify-between items-center mb-3">
                  <div className="text-gray-700">
                    <span className="font-semibold">المبلغ:</span> {withdrawal.amount} جنية
                  </div>
                  <div className="text-gray-500 text-sm">
                    {formatDateToArabic(withdrawal.created_at)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 text-center text-sm text-gray-500">
        عرض {filteredWithdrawals.length} من {withdrawals.length} سحوبات
      </div>
    </div>
  );
};

export default WithdrawsList;