import { useEffect, useState } from "react"
import { 
     AlertCircle, Edit, Trash2, 
     X, Clock, User, Phone, Calendar, CheckCircle, CreditCard, DollarSign
} from 'react-feather';
import { motion, AnimatePresence } from 'framer-motion';
import { convertTo12HourFormat, decimalToTime } from "./Tabel/tableHelpers";
import axios from 'axios';
import EditSlotAdmin from "./EditSlot/EditSlotAdmin";
import PaymentLink from "./PaymentLink";
import EditSlotClient from "./EditSlot/EditSlotClient";

interface ClosedSlotCardProps {
    name: string
    phone: string
    from: string
    to: string
    slotId: number
    status?: string
    isClient?: boolean
    onDelete: () => void
    onClose: () => void
    isDeletingSlot: boolean
    onSuccess?: () => void
    isFullDay?: boolean
    groupId: number,
    fieldId: number,
    minUnit: number,
    deposit: boolean,
    deposit_price: number,
    total_price: number
}

const ClosedSlotCard: React.FC<ClosedSlotCardProps> = ({
    name, 
    phone, 
    from, 
    to, 
    slotId, 
    status, 
    deposit, 
    deposit_price,
    total_price,
    isClient = false,
    onDelete, 
    onClose, 
    isDeletingSlot,
    onSuccess,
    isFullDay= false,
    minUnit = 60,
    groupId,
    fieldId
}) => {
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [fromTime, setFromTime] = useState<string>()
    const [toTime, setToTime] = useState<string>()
    const [dayDate, setDayDate] = useState<string>()
    const [isConfirming, setIsConfirming] = useState<boolean>(false);

    function timeToDecimal(dateTimeString: string) {
        const date = new Date(dateTimeString);
        const hours = date.getHours();
        const minutes = date.getMinutes();
        return {"hours" : hours, "minutes": minutes}
    }

    function formatDate(dateTimeString:string) {
        const date = new Date(dateTimeString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    // Calculate payment status
    const getPaymentStatus = () => {
        if (!deposit) {
            return {
                type: 'unpaid',
                paidAmount: 0,
                remainingAmount: total_price,
                statusText: 'لم يتم الدفع',
                statusColor: 'red'
            };
        } else if (status === 'pending') {
            return {
                type: 'pending',
                paidAmount: 0,
                remainingAmount: total_price,
                statusText: 'في انتظار الدفع',
                statusColor: 'yellow'
            };
        } else if (deposit_price < total_price) {
            return {
                type: 'partial',
                paidAmount: deposit_price,
                remainingAmount: total_price - deposit_price,
                statusText: 'مدفوع جزئياً',
                statusColor: 'blue'
            };
        } else {
            return {
                type: 'paid',
                paidAmount: total_price,
                remainingAmount: 0,
                statusText: 'مدفوع بالكامل',
                statusColor: 'green'
            };
        }
    };

    const paymentInfo = getPaymentStatus();

    useEffect(()=>{
        const fromTime = timeToDecimal(from)
        setFromTime(convertTo12HourFormat(fromTime.hours, fromTime.minutes))

        const toTime = timeToDecimal(to)
        setToTime(convertTo12HourFormat(toTime.hours, toTime.minutes))

        setDayDate(formatDate(from))
    },[])

    const handleDelete = () => {
        setIsDeleteModalOpen(true);
    };

    return(
        <>
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50 p-5">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto"
                >
                    {/* Header with close button */}
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-800">تفاصيل الحجز</h2>
                        <button 
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            aria-label="Close"
                        >
                            <X size={20} className="text-gray-500" />
                        </button>
                    </div>
                    
                    {/* Status badge */}
                    <div className="mb-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            paymentInfo.statusColor === 'red' ? 'bg-red-100 text-red-800' :
                            paymentInfo.statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                            paymentInfo.statusColor === 'blue' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                        }`}>
                            {paymentInfo.statusText}
                        </span>
                    </div>
                    
                    {/* Card content */}
                    <div className="space-y-6">
                        {/* User info section */}
                        <div className="flex items-start space-x-4 rtl:space-x-reverse">
                            <div className="bg-blue-50 rounded-full p-3">
                                <User size={24} className="text-blue-600" />
                            </div>
                            <div className="flex-1">
                                <div className="font-semibold text-lg text-gray-800">{name}</div>
                                <div className="flex items-center text-gray-600 mt-1">
                                    <Phone size={14} className="mr-1 rtl:ml-1" />
                                    <span>{phone}</span>
                                </div>
                            </div>
                        </div>
                        
                        {isFullDay ? 
                            <></>
                            :
                            <div className="flex items-start space-x-4 rtl:space-x-reverse">
                                <div className="bg-green-50 rounded-full p-3">
                                    <Clock size={24} className="text-green-600" />
                                </div>
                                <div className="flex-1">
                                    <div className="font-semibold text-gray-800">وقت الحجز</div>
                                    <div className="text-gray-600 mt-1">{fromTime} - {toTime}</div>
                                </div>
                            </div>
                        }
                        
                        {/* Day info section */}
                        <div className="flex items-start space-x-4 rtl:space-x-reverse">
                            <div className="bg-purple-50 rounded-full p-3">
                                <Calendar size={24} className="text-purple-600" />
                            </div>
                            <div className="flex-1">
                                <div className="font-semibold text-gray-800">اليوم</div>
                                <div className="text-gray-600 mt-1">{dayDate}</div>
                            </div>
                        </div>

                        {/* Payment Status Section */}
                        <div className="flex items-start space-x-4 rtl:space-x-reverse">
                            <div className={`rounded-full p-3 ${
                                paymentInfo.statusColor === 'red' ? 'bg-red-50' :
                                paymentInfo.statusColor === 'yellow' ? 'bg-yellow-50' :
                                paymentInfo.statusColor === 'blue' ? 'bg-blue-50' :
                                'bg-green-50'
                            }`}>
                                <CreditCard size={24} className={
                                    paymentInfo.statusColor === 'red' ? 'text-red-600' :
                                    paymentInfo.statusColor === 'yellow' ? 'text-yellow-600' :
                                    paymentInfo.statusColor === 'blue' ? 'text-blue-600' :
                                    'text-green-600'
                                } />
                            </div>
                            <div className="flex-1">
                                <div className="font-semibold text-gray-800">حالة الدفع</div>
                                <div className="space-y-2 mt-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600">السعر الإجمالي:</span>
                                        <span className="font-medium text-gray-800">{total_price} ج.م</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600">المدفوع:</span>
                                        <span className={`font-medium ${
                                            paymentInfo.paidAmount > 0 ? 'text-green-600' : 'text-gray-500'
                                        }`}>
                                            {paymentInfo.paidAmount} ج.م
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600">المتبقي:</span>
                                        <span className={`font-medium ${
                                            paymentInfo.remainingAmount > 0 ? 'text-red-600' : 'text-green-600'
                                        }`}>
                                            {paymentInfo.remainingAmount} ج.م
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {status == "pending" && isClient ? <PaymentLink slotId={slotId.toString()}/>: null}
                    </div>
                    
                    {/* Action buttons */}
                    <div className="mt-8 flex justify-end gap-3">
                        <button 
                            onClick={handleDelete}
                            className="flex items-center bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg transition-colors"
                        >
                            <Trash2 size={18} className="mr-1 rtl:ml-1" />
                            <span>حذف</span>
                        </button>

                        <div>
                            {isClient? 
                            <EditSlotClient minUnit={minUnit} groupId={groupId} initialData={{slotId: slotId, phone: phone, day: extractDay(from), from: extractTime(from), to: extractTime(to), tableId: fieldId.toString()}} />
                            : 
                            <EditSlotAdmin minUnit={minUnit} groupId={groupId} initialData={{slotId: slotId, phone: phone, day: extractDay(from), from: extractTime(from), to: extractTime(to), tableId: fieldId.toString()}} />
                            }
                        </div>
                    </div>
                </motion.div>

                {/* Delete confirmation modal */}
                {isDeleteModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-xl shadow-lg max-w-md w-full p-6"
                    >
                        <div className="flex justify-center mb-4">
                        <div className="bg-red-100 p-3 rounded-full">
                            <AlertCircle size={32} className="text-red-600" />
                        </div>
                        </div>
                        <h3 className="text-xl font-bold text-center mb-2">تأكيد الحذف</h3>
                        <p className="text-gray-600 text-center mb-6">
                            هل أنت متأكد من رغبتك في حذف حجز "{name}"؟ هذا الإجراء لا يمكن التراجع عنه.
                        </p>
                        <div className="flex gap-4">
                        <button 
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg font-medium transition-colors"
                        >
                            إلغاء
                        </button>
                        <button 
                            onClick={onDelete}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium transition-colors"
                        >
                            {isDeletingSlot ? 
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    جاري الحذف...
                                </span> : 
                                'حذف'
                            }
                        </button>
                        </div>
                    </motion.div>
                    </div>
                )}
            </div>
        </>
    )
}

export default ClosedSlotCard

function extractDay(timestamp: string) {
  console.log("dtaa",timestamp.split('T')[0])
  return timestamp.split('T')[0];
}

function extractTime(datetime: string) {
  const timePart = datetime.split("T")[1];
  if (!timePart) return "";
  const [hours, minutes] = timePart.split(":");
  return `${hours}:${minutes}`;
}