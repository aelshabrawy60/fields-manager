import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import { createClient } from '@/utils/supabase/client'; // Your Supabase client setup

interface CreateWithdrawProps {
  groupId: number;
}

interface PaymentMethod {
  type: string;
  type_id: number | string; // Adjust type if type_id is not a number
}

const CreateWithdraw: React.FC<CreateWithdrawProps> = ({ groupId }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethodId, setSelectedMethodId] = useState<string>(''); // Store as string from select value
  const [amount, setAmount] = useState<string>('');
  const [loadingMethods, setLoadingMethods] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const supabase = createClient();

  // --- Fetch Payment Methods ---
  const fetchPaymentMethods = useCallback(async () => {
    if (!groupId) return;

    setLoadingMethods(true);
    setError(null);
    setPaymentMethods([]);

    try {
      const { data, error: fetchError } = await supabase
        .from('payment_methodes') // تأكد من اسم الجدول
        .select('type, type_id')
        .eq('group_id', groupId);

      if (fetchError) {
        throw new Error(fetchError.message || 'فشل في جلب طرق الدفع.');
      }

      if (data) {
        setPaymentMethods(data as PaymentMethod[]);
        if (data.length === 0) {
          // Optionally set error or just let the UI indicate no methods
           setError("لم يتم العثور على طرق دفع لهذه المجموعة.");
        }
      }
    } catch (err: any) {
      console.error('خطأ في جلب طرق الدفع:', err);
      setError(err.message || 'حدث خطأ غير متوقع أثناء جلب طرق الدفع.');
    } finally {
      setLoadingMethods(false);
    }
  }, [groupId, supabase]);

  // --- Modal Controls ---
  const openModal = () => {
    setIsModalOpen(true);
    setAmount('');
    setSelectedMethodId('');
    setError(null);
    setSuccessMessage(null);
    setSubmitting(false);
    fetchPaymentMethods();
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  // --- Handle Form Submission ---
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const numericAmount = parseFloat(amount);

    if (!selectedMethodId) {
      setError('الرجاء اختيار طريقة دفع.');
      return;
    }
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('الرجاء إدخال مبلغ صحيح وموجب.');
      return;
    }

    const selectedMethod = paymentMethods.find(
      (method) => String(method.type_id) === selectedMethodId
    );

    if (!selectedMethod) {
      setError('طريقة الدفع المختارة غير موجودة. يرجى التحديث.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/withdraws', { // Your API endpoint
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          groupId: groupId,
          amount: numericAmount,
          methode: selectedMethod.type,
          methodeId: selectedMethod.type_id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `خطأ ${response.status}: ${response.statusText}`);
      }

      setSuccessMessage(result.message || 'تم إنشاء طلب السحب بنجاح!');
      setAmount('');
      setSelectedMethodId('');
      setTimeout(() => {
        closeModal();
      }, 1500);

    } catch (err: any) {
      console.error('خطأ في إنشاء طلب السحب:', err);
      setError(err.message || 'فشل في إنشاء طلب السحب.');
    } finally {
      setSubmitting(false);
    }
  };

  // Common styles for inputs/selects
  const inputSelectStyles = "block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm text-right disabled:bg-gray-100 disabled:cursor-not-allowed";
  const buttonBaseStyles = "py-3 px-4 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const primaryButtonStyles = `${buttonBaseStyles} text-white bg-green-600 hover:bg-green-700 focus:ring-green-500 w-full`;
  const secondaryButtonStyles = `${buttonBaseStyles} text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 focus:ring-indigo-500`; // Using indigo focus for secondary for contrast, adjust if needed


  return (
    <>
      {/* --- Button to open the modal --- */}
      <button
        onClick={openModal}
        className={primaryButtonStyles}
      >
        سحب
      </button>

      {/* --- The Modal --- */}
      {isModalOpen && (
        <div
          className="fixed p-4 inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={closeModal} // Close on overlay click
          dir="rtl" // Set direction to Right-to-Left for Arabic
        >
          <div
            className="relative w-full max-w-md p-6 bg-white rounded-lg shadow-xl"
            onClick={(e) => e.stopPropagation()} // Prevent close when clicking inside
          >
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute text-gray-400 top-3 left-3 hover:text-gray-600 focus:outline-none" // Positioned left for RTL
              aria-label="إغلاق"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>

            <h2 className="mb-6 text-xl font-semibold text-right text-gray-800">
              إنشاء طلب سحب
            </h2>

            {/* Loading State */}
            {loadingMethods && <p className="mb-4 text-right text-gray-600">جاري تحميل طرق الدفع...</p>}

            {/* Error Message */}
            {error && (
                <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 border border-red-300 rounded-md" role="alert">
                    <p className="font-medium text-right">خطأ:</p>
                    <p className="text-right">{error}</p>
                </div>
            )}

            {/* Success Message */}
            {successMessage && (
                <div className="p-4 mb-4 text-sm text-green-700 bg-green-100 border border-green-300 rounded-md" role="alert">
                   <p className="font-medium text-right">نجاح:</p>
                   <p className="text-right">{successMessage}</p>
                </div>
            )}

            {/* Form - Render only when not loading and no success message */}
            {!loadingMethods && !successMessage && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Payment Method Selector */}
                <div>
                  <label htmlFor="paymentMethod" className="block mb-1 text-sm font-medium text-right text-gray-700">
                    طريقة الدفع:
                  </label>
                  <select
                    id="paymentMethod"
                    value={selectedMethodId}
                    onChange={(e) => setSelectedMethodId(e.target.value)}
                    disabled={submitting || paymentMethods.length === 0}
                    required
                    className={inputSelectStyles}
                  >
                    <option value="" disabled>-- اختر طريقة --</option>
                    {paymentMethods.map((method) => (
                      <option key={method.type_id} value={String(method.type_id)}>
                        {method.type} {/* Consider more descriptive Arabic name if available */}
                      </option>
                    ))}
                  </select>
                  {paymentMethods.length === 0 && !error && (
                    <p className="mt-1 text-sm text-right text-yellow-600">لا توجد طرق دفع متاحة.</p>
                  )}
                </div>

                {/* Amount Input */}
                <div>
                  <label htmlFor="amount" className="block mb-1 text-sm font-medium text-right text-gray-700">
                    المبلغ:
                  </label>
                  <input
                    type="number"
                    id="amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="أدخل المبلغ"
                    min="0.01"
                    step="0.01"
                    disabled={submitting}
                    required
                    className={inputSelectStyles}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-start pt-4 space-x-3 space-x-reverse"> {/* space-x-reverse for RTL */}
                  <button
                     type="button"
                     onClick={closeModal}
                     disabled={submitting}
                     className={secondaryButtonStyles}
                   >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || paymentMethods.length === 0}
                    className={primaryButtonStyles}
                  >
                    {submitting ? 'جاري الإرسال...' : 'إرسال طلب السحب'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CreateWithdraw;