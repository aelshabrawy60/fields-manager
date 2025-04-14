import React, { useState, useEffect } from 'react';

// Define the structure of a single deposit record based on your API
interface Deposit {
    created_at: string; // ISO date string from Supabase
    amount: number;
    client_phone: string | null;
    slot_id: number | string | null;
    // Add a unique ID if available from your DB, e.g., id: number;
}

interface DepositsListProps {
    groupId: number;
}

const DepositsList: React.FC<DepositsListProps> = ({ groupId }) => {
    const [deposits, setDeposits] = useState<Deposit[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDeposits = async () => {
            if (!groupId) {
                setError("معرف المجموعة غير متوفر.");
                setLoading(false);
                return;
            }
            setLoading(true);
            setError(null);
            setDeposits([]);

            try {
                // Ensure the path is correct for your API route
                const response = await fetch(`/api/deposits?groupId=${groupId}`);

                if (!response.ok) {
                    let errorMsg = `فشل في جلب البيانات (الحالة: ${response.status})`;
                    try {
                        const errorData = await response.json();
                        errorMsg = errorData.error || errorMsg;
                    } catch { /* Ignore parsing error */ }
                    throw new Error(errorMsg);
                }

                const data = await response.json();
                if (data && Array.isArray(data.deposits)) {
                    // Add a unique key if possible, otherwise we rely on index later
                    setDeposits(data.deposits);
                } else {
                    console.warn("API response structure might be unexpected:", data);
                    setDeposits([]);
                    setError("تم استلام بيانات غير متوقعة من الخادم.");
                }

            } catch (err: any) {
                console.error("Error fetching deposits:", err);
                setError(err.message || "حدث خطأ غير متوقع أثناء جلب الإيداعات.");
            } finally {
                setLoading(false);
            }
        };

        fetchDeposits();
    }, [groupId]);

    // Formatting helpers (consider moving to a utils file if used elsewhere)
    const formatDate = (dateString: string) => {
        try {
            return new Date(dateString).toLocaleDateString('ar-EG', {
                year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
            });
        } catch { return "تاريخ غير صالح"; }
    };

    const formatCurrency = (value: number) => {
        try {
            return `${value} جنية`;
        } catch { return `${value}`; } // Fallback to plain number
    };

    // --- Render Logic ---

    const renderContent = () => {
        if (loading) {
            return (
                <div className="flex justify-center items-center py-10">
                    <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                </div>
            );
        }

        if (error) {
            return (
                <div className="p-4 my-4 text-sm text-red-800 bg-red-100 border border-red-300 rounded-lg text-right" role="alert">
                    <p className="font-bold">حدث خطأ</p>
                    <p>{error}</p>
                </div>
            );
        }

        if (deposits.length === 0) {
            return (
                <div className="text-center py-10">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">لا توجد إيداعات</h3>
                    <p className="mt-1 text-sm text-gray-500">لم يتم العثور على أي إيداعات مسجلة لهذه المجموعة حتى الآن.</p>
                </div>
            );
        }

        // Data exists - Render the list/table
        return (
            <div className="flow-root"> {/* Needed for overflow containment */}
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                        {/* Using <table> for semantics, but styling rows as blocks on mobile */}
                        <table className="min-w-full border-separate border-spacing-0">
                            {/* Table Header (Hidden on mobile, shown on md+) */}
                            <thead className="hidden md:table-header-group bg-gray-50">
                                <tr>
                                    <th scope="col" className="sticky top-0 z-10 border-b border-gray-300 bg-gray-50 bg-opacity-75 py-3.5 pr-4 pl-3 text-right text-sm font-semibold text-gray-900 backdrop-blur backdrop-filter sm:pr-6 lg:pr-8">تاريخ الإنشاء</th>
                                    <th scope="col" className="sticky top-0 z-10 hidden border-b border-gray-300 bg-gray-50 bg-opacity-75 px-3 py-3.5 text-right text-sm font-semibold text-gray-900 backdrop-blur backdrop-filter sm:table-cell">المبلغ</th>
                                    <th scope="col" className="sticky top-0 z-10 hidden border-b border-gray-300 bg-gray-50 bg-opacity-75 px-3 py-3.5 text-right text-sm font-semibold text-gray-900 backdrop-blur backdrop-filter lg:table-cell">هاتف العميل</th>
                                </tr>
                            </thead>

                            {/* Table Body */}
                            <tbody className="bg-white">
                                {deposits.map((deposit, index) => (
                                    // Use a unique ID from deposit if available, e.g., deposit.id
                                    <tr key={deposit.created_at + '-' + index} className="block md:table-row border-b border-gray-200 md:border-none last:border-b-0 mb-4 md:mb-0 bg-white hover:bg-gray-50 md:hover:bg-transparent transition-colors duration-150 shadow-sm md:shadow-none rounded-md md:rounded-none overflow-hidden md:overflow-visible">
                                        {/* Date Cell */}
                                        <td className="block md:table-cell px-4 py-3 md:py-4 md:pr-4 md:pl-3 text-sm md:text-right md:whitespace-nowrap font-medium text-gray-900 md:sticky md:top-0 md:border-b md:border-gray-200 sm:pr-6 lg:pr-8">
                                           <span className="md:hidden font-semibold mr-2 ml-2">التاريخ:</span>
                                           {formatDate(deposit.created_at)}
                                        </td>
                                        {/* Amount Cell */}
                                        <td className="block md:table-cell px-4 py-3 md:py-4 md:px-3 text-sm text-gray-700 md:text-right md:whitespace-nowrap md:border-b md:border-gray-200">
                                            <span className="md:hidden font-semibold mr-2 ml-2">المبلغ:</span>
                                            <span className="text-lg font-bold text-green-700">{formatCurrency(deposit.amount)}</span>
                                        </td>
                                        {/* Client Phone Cell */}
                                        <td className="block md:table-cell px-4 py-3 md:py-4 md:px-3 text-sm text-gray-500 md:text-right md:whitespace-nowrap md:border-b md:border-gray-200">
                                            <span className="md:hidden font-semibold mr-2 ml-2">هاتف العميل:</span>
                                            {deposit.client_phone || <span className="italic text-gray-400">غير متوفر</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };


    return (
        <div className="bg-white shadow-md rounded-lg p-4 sm:p-6 my-6" dir="rtl">
            <div className="sm:flex sm:items-center sm:justify-between mb-6 pb-4 border-b border-gray-200">

                 {/* Optional: Add Action Button Here e.g., Export */}
                 {/*
                 <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                     <button type="button" className="...">زر إجراء</button>
                 </div>
                 */}
            </div>

            {renderContent()}

        </div>
    );
};

export default DepositsList;