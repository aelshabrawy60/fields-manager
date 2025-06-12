import React, { useState, useEffect } from 'react';
import PaymentCard from './PaymentCard';
import { Search, RefreshCw, FileText, AlertCircle, Loader, Calendar, DollarSign, TrendingUp, Filter } from 'lucide-react';

function PaymentsList({ groupId }) {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Filter states
  const [selectedFilter, setSelectedFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showCustomDateRange, setShowCustomDateRange] = useState(false);

  // Predefined filter options
  const filterOptions = [
    { value: '', label: 'جميع الفترات' },
    { value: 'today', label: 'اليوم' },
    { value: 'yesterday', label: 'أمس' },
    { value: 'last24hours', label: 'آخر 24 ساعة' },
    { value: 'thisweek', label: 'هذا الأسبوع' },
    { value: 'lastweek', label: 'الأسبوع الماضي' },
    { value: 'thismonth', label: 'هذا الشهر' },
    { value: 'lastmonth', label: 'الشهر الماضي' },
    { value: 'last90days', label: 'آخر 90 يوم' },
    { value: 'last6months', label: 'آخر 6 أشهر' },
    { value: 'thisyear', label: 'هذا العام' },
    { value: 'lastyear', label: 'العام الماضي' },
    { value: 'custom', label: 'فترة مخصصة' }
  ];

  // Fetch payments on component mount and when filters change
  useEffect(() => {
    fetchPayments();
  }, [groupId, selectedFilter, fromDate, toDate]);

  async function fetchPayments() {
    setIsLoading(true);
    setError(null);

    try {
      const url = new URL('/api/payments', window.location.origin);
      if (groupId) {
        url.searchParams.append('groupId', groupId);
      }
      
      // Add filter parameters
      if (selectedFilter && selectedFilter !== 'custom') {
        url.searchParams.append('filter', selectedFilter);
      }
      
      if (selectedFilter === 'custom' || (fromDate && toDate)) {
        if (fromDate) url.searchParams.append('fromDate', fromDate);
        if (toDate) url.searchParams.append('toDate', toDate);
      }

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`فشل في جلب المدفوعات: ${response.status}`);
      }

      const data = await response.json();
      setPayments(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchPayments();
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e) => {
    const value = e.target.value;
    setSelectedFilter(value);
    setShowCustomDateRange(value === 'custom');
    
    // Clear custom dates when switching to predefined filters
    if (value !== 'custom') {
      setFromDate('');
      setToDate('');
    }
  };

  const handleCustomDateSubmit = () => {
    if (fromDate || toDate) {
      fetchPayments();
    }
  };

  const clearFilters = () => {
    setSelectedFilter('');
    setFromDate('');
    setToDate('');
    setShowCustomDateRange(false);
    setSearchTerm('');
  };

  // Filter payments based on search term
  const filteredPayments = payments.filter(payment => 
    String(payment.amount).includes(searchTerm) ||
    (payment.Fields?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (payment.Slots?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (payment.Slots?.phone || '').includes(searchTerm)
  );

  // Calculate total amount
  const totalAmount = filteredPayments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  
  // Get current filter label
  const getCurrentFilterLabel = () => {
    if (selectedFilter === 'custom' && (fromDate || toDate)) {
      if (fromDate && toDate) {
        return `من ${fromDate} إلى ${toDate}`;
      } else if (fromDate) {
        return `من ${fromDate}`;
      } else if (toDate) {
        return `حتى ${toDate}`;
      }
    }
    const filter = filterOptions.find(f => f.value === selectedFilter);
    return filter ? filter.label : 'جميع الفترات';
  };

  // Handler for when a payment is confirmed
  const onPaymentConfirmed = () => {
    fetchPayments();
  };

  return (
    <div className="p-3 sm:p-4 rounded-lg">
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">سجل المدفوعات</h2>
        
        {/* Filters Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4 mb-4">
          <div className="space-y-3 sm:space-y-4">
            {/* First Row: Filter Dropdown and Action Buttons */}
            <div className="flex flex-row gap-1 sm:gap-4 sm:items-center sm:justify-between">
              {/* Filter Dropdown */}
              <div className="flex w-full items-center space-x-2 rtl:space-x-reverse">
                <Filter size={18} className="text-gray-500 flex-shrink-0 me-2" />
                <select
                  value={selectedFilter}
                  onChange={handleFilterChange}
                  className="flex-1 sm:flex-none px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                >
                  {filterOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2 rtl:space-x-reverse">
                <button
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="p-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 flex-shrink-0"
                  aria-label="تحديث"
                >
                  <RefreshCw size={18} className={`text-gray-600 ${isRefreshing ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Custom Date Range */}
            {showCustomDateRange && (
              <div className="space-y-3 sm:space-y-0 sm:flex sm:items-center sm:space-x-2 rtl:sm:space-x-reverse">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="من تاريخ"
                />
                <span className="hidden sm:block text-gray-500 text-sm">إلى</span>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="إلى تاريخ"
                />
                <button
                  onClick={handleCustomDateSubmit}
                  className="w-full sm:w-auto px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  تطبيق
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        {!isLoading && !error && payments.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {/* Total Amount Card */}
            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-green-100 text-sm font-medium">إجمالي المدفوعات</p>
                  <p className="text-2xl font-bold truncate">{totalAmount.toLocaleString('en-EG')} جنيه</p>
                  <p className="text-green-100 text-xs mt-1 truncate">{getCurrentFilterLabel()}</p>
                </div>
                <DollarSign size={24} className="text-green-200 w-8 h-8 flex-shrink-0" />
              </div>
            </div>

            {/* Count Card */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-blue-100 text-sm font-medium">عدد المعاملات</p>
                  <p className="text-2xl font-bold">{filteredPayments.length}</p>
                  <p className="text-blue-100 text-xs mt-1">معاملة مؤكدة</p>
                </div>
                <TrendingUp size={24} className="text-blue-200 w-8 h-8 flex-shrink-0" />
              </div>
            </div>            
          </div>
        )}
      </div>

      {/* Loading state */}
      {isLoading && !isRefreshing && (
        <div className="flex justify-center items-center p-12">
          <Loader className="w-8 h-8 text-green-500 animate-spin" />
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3 sm:p-4 my-4">
          <div className="flex">
            <AlertCircle size={20} className="text-red-500 ml-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h3 className="text-red-800 font-medium text-sm sm:text-base">حدث خطأ</h3>
              <p className="text-red-700 text-xs sm:text-sm break-words">{error}</p>
              <button 
                onClick={fetchPayments}
                className="mt-2 text-xs sm:text-sm font-medium text-red-600 hover:text-red-800"
              >
                حاول مرة أخرى
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && payments.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center px-4">
          <FileText size={40} className="text-gray-400 mb-4 sm:w-12 sm:h-12" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900">لا توجد مدفوعات</h3>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">لم يتم العثور على أي سجلات للمدفوعات في الفترة المحددة</p>
          {(selectedFilter || fromDate || toDate) && (
            <button 
              onClick={clearFilters}
              className="mt-3 text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              مسح الفلاتر وعرض جميع المدفوعات
            </button>
          )}
        </div>
      )}

      {/* Empty search results */}
      {!isLoading && !error && payments.length > 0 && filteredPayments.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center px-4">
          <Search size={40} className="text-gray-400 mb-4 sm:w-12 sm:h-12" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900">لا توجد نتائج للبحث</h3>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">جرب استخدام كلمات بحث مختلفة</p>
          <button 
            onClick={() => setSearchTerm('')}
            className="mt-3 text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            مسح البحث
          </button>
        </div>
      )}

      {/* Payments list */}
      {!isLoading && !error && filteredPayments.length > 0 && (
        <div className="space-y-3 sm:space-y-4">
          {/* Results header */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 text-xs sm:text-sm text-gray-600 bg-gray-50 px-3 sm:px-4 py-2 rounded-md">
            <span>عرض {filteredPayments.length} من أصل {payments.length} معاملة</span>
            <span className="font-medium">الفترة: {getCurrentFilterLabel()}</span>
          </div>
          
          {/* Cards grid */}
          <div className="grid grid-cols-1 gap-3 sm:gap-4">
            {filteredPayments.map((payment) => (
              <PaymentCard 
                key={payment.slot_id} 
                paymentData={payment} 
                onConfirmed={onPaymentConfirmed}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default PaymentsList;