
"use client"
import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation';

// Define a type for the payment data
interface PaymentData {
  transaction_id: string;
  client_phone: string;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
  valid_duration?: number; // Duration in minutes
  recipient?: string;
  description?: string;
  vf_cash_transaction_id: string | null;
  // Add other fields as needed
}

function Page() {
  const params = useParams();
  const id = params.id as string;
  
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [walletNumber, setWalletNumber] = useState<string>('');
  const [paymentLoading, setPaymentLoading] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean>(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [confirmationLoading, setConfirmationLoading] = useState<boolean>(false);
  const [confirmationSuccess, setConfirmationSuccess] = useState<boolean>(false);
  const [confirmationFailed, setConfirmationFailed] = useState<boolean>(false);
  const [isLinkExpired, setIsLinkExpired] = useState<boolean>(false);

  // Function to format date
  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Function to check if the payment link is expired
  const checkLinkExpiration = (data: PaymentData): boolean => {
    if (!data.valid_duration) return false;
    
    const createdDate = new Date(data.created_at).getTime();
    // Convert minutes to milliseconds (1 minute = 60,000 milliseconds)
    const expirationDate = createdDate + (data.valid_duration * 60 * 1000);
    const currentDate = new Date().getTime();
    
    return currentDate > expirationDate;
  };

  async function fetchPaymentData() {
    try {
      setLoading(true);
      // Call the API with the transaction ID from the URL params
      const response = await fetch('/api/getPaymentData', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transactionId: id }),
      });

      if (!response.ok) {
        throw new Error(`Error fetching payment data: ${response.status}`);
      }

      const data = await response.json();
      setPaymentData(data.paymentInfo);
      
      // Check if the link is expired
      if (data.paymentInfo) {
        const expired = checkLinkExpiration(data.paymentInfo);
        setIsLinkExpired(expired);
      }
      
      setError(null);
    } catch (err) {
      console.error('Failed to fetch payment data:', err);
      setError('Failed to load payment data. Please try again later.');
      setPaymentData(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleVFCashPayment() {
    if (!walletNumber || !paymentData) return;
    
    try {
      setPaymentLoading(true);
      setPaymentError(null);
      
      const response = await fetch('/api/create_vfcash_payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          number: walletNumber,
          amount: paymentData.amount,
          client: paymentData.transaction_id
        }),
      });

      if (!response.ok) {
        throw new Error(`Payment request failed: ${response.status}`);
      }

      const data = await response.json();
      setPaymentSuccess(true);
      // Refresh payment data after successful payment
      fetchPaymentData();
    } catch (err) {
      console.error('Failed to process VFCash payment:', err);
      setPaymentError('Failed to process payment. Please try again later.');
      setPaymentSuccess(false);
    } finally {
      setPaymentLoading(false);
    }
  }

  async function handleConfirmPayment() {
    if (!paymentData?.vf_cash_transaction_id) return;
    
    try {
      setConfirmationLoading(true);
      setConfirmationFailed(false);
      
      const response = await fetch('/api/confirm_vfcash_payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ref_code: paymentData.vf_cash_transaction_id
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.status === true) {
        // Confirmation successful
        setConfirmationSuccess(true);
        
        // Refresh payment data to update status
        fetchPaymentData();
      } else {
        // Confirmation failed
        setConfirmationFailed(true);
        throw new Error(`Confirmation failed: ${response.status}`);
      }
    } catch (err) {
      console.error('Failed to confirm payment:', err);
      setConfirmationFailed(true);
    } finally {
      setConfirmationLoading(false);
    }
  }

  useEffect(() => {
    if (id) {
      fetchPaymentData();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md w-full mx-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">جاري تحميل بيانات الدفع</h2>
          <p className="text-gray-600">يرجى الانتظار بينما نقوم بتحميل تفاصيل معاملتك...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden max-w-md w-full">
          <div className="bg-red-50 p-6 border-b border-red-100">
            <div className="flex items-center justify-center">
              <div className="bg-red-100 rounded-full p-3">
                <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <h2 className="mt-4 text-xl font-bold text-red-800 text-center">خطأ في تحميل البيانات</h2>
          </div>
          <div className="p-6">
            <p className="text-gray-600 text-center mb-6">{error}</p>
            <button 
              onClick={fetchPaymentData} 
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!paymentData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold">لم يتم العثور على بيانات الدفع</h2>
          <p className="mt-2">رقم المعاملة: {id}</p>
        </div>
      </div>
    );
  }
  
  // Show expired page if the link has expired
  if (isLinkExpired) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-6 max-w-md">
          <h2 className="text-xl font-semibold text-yellow-700 mb-2">رابط الدفع منتهي الصلاحية</h2>
          <p className="text-yellow-600">رابط الدفع هذا منتهي الصلاحية. يرجى طلب رابط دفع جديد.</p>
          <div className="mt-4 text-sm text-gray-500">
            <p>رقم المعاملة: {paymentData.transaction_id}</p>
            <p>تم الإنشاء في: {formatDate(paymentData.created_at)}</p>
          </div>
        </div>
      </div>
    );
  }

  // Show success page if payment status is confirmed
  if (paymentData.status === 'confirmed') {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-green-50 border border-green-200 rounded-lg overflow-hidden p-8 text-center">
          <div className="flex justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-green-800 mb-4">تم الدفع بنجاح!</h1>
          <p className="text-lg mb-6 text-green-700">تم تأكيد دفعتك بقيمة {new Intl.NumberFormat('ar-EG', {
            style: 'currency',
            currency: 'EGP'
          }).format(paymentData.amount)}.</p>
          
          <div className="bg-white p-6 rounded-lg shadow-sm mb-6 max-w-md mx-auto">
            <div className="grid grid-cols-1 gap-4 text-right">
              <div>
                <h3 className="text-sm font-medium text-gray-500">رقم المعاملة</h3>
                <p className="font-semibold">{paymentData.transaction_id}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">رقم الهاتف</h3>
                <p className="font-semibold">{paymentData.client_phone}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">التاريخ</h3>
                <p className="font-semibold">{formatDate(paymentData.created_at)}</p>
              </div>
              {paymentData.description && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500">الوصف</h3>
                  <p className="font-semibold">{paymentData.description}</p>
                </div>
              )}
            </div>
          </div>
          
          <p className="text-gray-600">شكراً لك على الدفع.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white shadow-lg rounded-xl overflow-hidden mb-8">
        <div className="bg-gradient-to-r from-green-600 to-green-800 text-white p-6">
          <h1 className="text-2xl font-bold mb-2">تفاصيل الدفع</h1>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-500 mb-1">المبلغ المطلوب</h3>
              <p className="text-2xl font-bold text-green-800">
                {new Intl.NumberFormat('ar-EG', {
                  style: 'currency',
                  currency: 'EGP'
                }).format(paymentData.amount)}
              </p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-500 mb-1">رقم الهاتف</h3>
              <p className="text-lg font-semibold text-gray-800">{paymentData.client_phone}</p>
            </div>

            
            {paymentData.recipient && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 mb-1">المستلم</h3>
                <p className="text-lg font-semibold text-gray-800">{paymentData.recipient}</p>
              </div>
            )}
          </div>
          
          {paymentData.description && (
            <div className="bg-gray-50 p-4 rounded-lg mb-8">
              <h3 className="text-sm font-medium text-gray-500 mb-1">الوصف</h3>
              <p className="text-gray-800">{paymentData.description}</p>
            </div>
          )}
          
          <div className="border-t pt-8">
            {paymentData.vf_cash_transaction_id ? (
              <div className="space-y-6">
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-lg">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg className="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-yellow-800 mb-2">في انتظار تأكيد الدفع</h3>
                      <p className="text-yellow-700 mb-2 font-bold text-lg">يرجى الاتصال بـ <span className="text-black bg-yellow-200 px-2 py-1 rounded">*9*1#</span> على هاتفك لتأكيد الدفع.</p>
                      <p className="text-yellow-700">بعد تأكيد الدفع عبر هاتفك، انقر على الزر أدناه:</p>
                    </div>
                  </div>
                </div>
                
                {confirmationSuccess && (
                  <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-green-700 font-semibold">تم تأكيد الدفع بنجاح!</p>
                        <p className="text-green-600">تم معالجة دفعتك وتأكيدها.</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {confirmationFailed && (
                  <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-red-700 font-semibold">فشل تأكيد الدفع</p>
                        <p className="text-red-600">يرجى التأكد من تأكيد الدفع على هاتفك والمحاولة مرة أخرى.</p>
                      </div>
                    </div>
                  </div>
                )}
                
                <button
                  onClick={handleConfirmPayment}
                  disabled={confirmationLoading}
                  className={`w-full flex items-center justify-center px-6 py-3 rounded-lg text-lg font-medium transition-all duration-200 ${confirmationLoading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl'}`}
                >
                  {confirmationLoading ? (
                    <span className="flex items-center">
                      <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-3"></span>
                      جاري المعالجة...
                    </span>
                  ) : (
                    confirmationSuccess ? 'تأكيد مرة أخرى' : 'تأكيد الدفع'
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
                  <h3 className="text-lg font-semibold text-green-800 mb-2">الدفع عبر فودافون كاش</h3>
                  <p className="text-green-600">قم بإدخال رقم المحفظة الخاص بك لإتمام عملية الدفع</p>
                </div>
                
                {paymentSuccess && (
                  <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-green-700">تم إرسال طلب الدفع بنجاح!</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {paymentError && (
                  <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-red-700">{paymentError}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="space-y-2">
                  <label htmlFor="walletNumber" className="block text-sm font-medium text-gray-700">
                    أدخل رقم المحفظة
                  </label>
                  <input
                    type="tel"
                    id="walletNumber"
                    value={walletNumber}
                    onChange={(e) => setWalletNumber(e.target.value)}
                    placeholder="مثال: 01XXXXXXXXX"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    dir="ltr"
                  />
                </div>
                
                <button
                  onClick={handleVFCashPayment}
                  disabled={!walletNumber || paymentLoading}
                  className={`w-full flex items-center justify-center px-6 py-3 rounded-lg text-lg font-medium transition-all duration-200 ${!walletNumber || paymentLoading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl'}`}
                >
                  {paymentLoading ? (
                    <span className="flex items-center">
                      <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-3"></span>
                      جاري المعالجة...
                    </span>
                  ) : (
                    'الدفع الآن'
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Page;