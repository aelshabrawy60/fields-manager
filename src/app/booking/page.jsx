import React from 'react';
import { PaymentRedirectFlow } from '../../utils/payments/payments';
import { confirmDeposit } from '@/utils/payments/helpers';
import { fetchPaymentsOptions } from "@/utils/group/group";
import { supabaseAdmin } from '@/utils/supabase/service';
import { Check, Calendar, Clock, Phone, CreditCard, Info, MapPin, User } from 'lucide-react';
import EditSlotClient from '@/components/EditSlot/EditSlotClient';
import CopyPageLink from '@/components/CopyPageLink'
import DeleteSlot from '@/components/DeleteSlot/DeletSlotClient';
import DeleteSlotClient from '@/components/DeleteSlot/DeletSlotClient';

// Fetch slot booking data from Supabase
async function fetchSlotData(id) {
  const { data, error } = await supabaseAdmin
    .from("Slots")
    .select(`
      *,
      Fields!field_id(name, min_unit)
    `)
    .eq("id", id)
    .single();

    console.log("fetched slotdata", error)
  return data;
}

async function fetchBookId(paymentId) {
  const { data, error } = await supabaseAdmin
    .from("deposits")
    .select("slot_id")
    .eq("payment_id", paymentId)
    .single();
  return data?.slot_id;
}

// Receipt component for confirmed field slot bookings
const ConfirmationReceipt = ({ slotData }) => {
  // Format date and time nicely
  const formatDateTime = (dateString) => {
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    };
    return new Date(dateString).toLocaleDateString('ar-EG', options);
  };

  const formatTime = (dateString) => {
    const options = { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true
    };
    return new Date(dateString).toLocaleTimeString('ar-EG', options);
  };

  const getDuration = (from, to) => {
    const fromTime = new Date(from);
    const toTime = new Date(to);
    const diffMs = toTime - fromTime;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours} ساعة${diffMinutes > 0 ? ` و ${diffMinutes} دقيقة` : ''}`;
    }
    return `${diffMinutes} دقيقة`;
  };

  return (
    <div className='p-4'>
      <div className="max-w-2xl mx-auto my-4 md:my-8 bg-white rounded-xl shadow-xl">
        {/* Success header */}
        <div className="bg-green-500 p-6 text-white">
          <div className="flex items-center justify-center space-x-2 gap-2">
            <h1 className="text-2xl font-bold">تم تأكيد الحجز !</h1>
            <div className="bg-white rounded-full p-1 mr-2">
              <Check className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </div>

        <div className='py-4 px-2'>
          <CopyPageLink/>
        </div>
        {/* Field details */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center mb-4">
            <MapPin className="h-5 w-5 ml-2 text-green-500" />
            <h2 className="text-xl font-bold text-gray-800">
              {slotData?.Fields?.name || 'الملعب'}
            </h2>
          </div>
          
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start">
              <Calendar className="h-5 w-5 ml-3 text-green-400 mt-1 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-700">التاريخ</p>
                <p className="text-black-600 font-bold">{formatDateTime(slotData?.from)}</p>
              </div>
            </div>
            <div className="flex items-start">
              <Clock className="h-5 w-5 ml-3 text-green-400 mt-1 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-700">الوقت</p>
                <p className="text-black-600 font-bold">
                  من {formatTime(slotData?.from)} إلى {formatTime(slotData?.to)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Customer details */}
        <div className="p-6 border-gray-200 border-b">
          <h3 className="text-lg font-bold text-gray-800 mb-4">بيانات العميل</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start">
              <User className="h-5 w-5 ml-3 text-green-400 mt-1 flex-shrink-0" />
              <div>
                <p className="text-gray-500">الاسم</p>
                <p className="font-medium text-gray-800">{slotData?.name}</p>
              </div>
            </div>
            <div className="flex items-start">
              <Phone className="h-5 w-5 ml-3 text-green-400 mt-1 flex-shrink-0" />
              <div>
                <p className="text-gray-500">رقم الهاتف</p>
                <p className="font-medium text-gray-800 ltr:text-left rtl:text-right" dir="ltr">
                  {slotData?.phone}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment summary */}
        <div className="p-6 border-gray-200 bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800 mb-4">ملخص الدفع</h3>
          <div className="space-y-3">
            {slotData?.deposit && slotData?.deposite_price > 0 && (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-600">المبلغ المدفوع (العربون)</span>
                  <span className="font-medium">{slotData.deposite_price.toFixed(2)} جنيه</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">المبلغ المتبقي</span>
                  <span className="font-medium">
                    {((slotData?.total_price || slotData?.price) - slotData?.deposite_price).toFixed(2)} جنيه
                  </span>
                </div>
              </>
            )}
            <div className="flex justify-between pt-3 border-t border-gray-200 font-bold text-gray-800">
              <span>السعر الإجمالي</span>
              <span>{(slotData.total_price || slotData.price).toFixed(2)} جنيه</span>
            </div>
          </div>
          
          {!slotData.deposit && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center">
                <Info className="h-5 w-5 text-blue-500 ml-2 flex-shrink-0" />
                <p className="text-blue-700 text-sm">
                  سيتم دفع كامل المبلغ عند الوصول للملعب
                </p>
              </div>
            </div>
          )}
          <div className='mt-5'>
            <EditSlotClient minUnit={slotData.Fields.min_unit} groupId={slotData.group_id} initialData={{slotId: slotData.id, phone: slotData.phone, day: extractDay(slotData.from), from: extractTime(slotData.from), to: extractTime(slotData.to), tableId: slotData.field_id}}/>
          </div>

          <div className='mt-5'>
            <DeleteSlotClient name={slotData.name} phone={slotData.phone} groupId={slotData.group_id} slotId={slotData.id}/>
          </div>
        </div>
      </div>
    </div>
  );
};

// Error component for when something goes wrong
const ErrorDisplay = ({title = "خطأ في معالجة الدفع", message }) => (
  <div className="max-w-md mx-auto my-8 p-6 bg-white rounded-xl shadow-xl" dir="rtl">
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mb-4">
        <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </div>
      <h2 className="text-xl font-bold text-red-600 mb-2">{title}</h2>
      <p className="text-gray-600 mb-6">{message || "حدث خطأ أثناء معالجة عملية الدفع الخاصة بك."}</p>
    </div>
  </div>
);

export default async function Page({ searchParams }) {
  if (!searchParams || (!searchParams.merchantOrderId && !searchParams.paymentId)) {
    return <ErrorDisplay message="المعلمات المطلوبة مفقودة" />;
  }

  try {
    // Case 1: Called with paymentId (usually after redirect)
    if (searchParams.paymentId) {
      const paymentId = searchParams.paymentId;
      const bookId = await fetchBookId(paymentId);

      if(!bookId){
        return <ErrorDisplay title="الحجز غير موجود" message="هذا الحجز غير موجود او تم إلغاءه" />;
      } 
      const slotData = await fetchSlotData(bookId);

      if (!slotData) {
        return <ErrorDisplay title="الحجز غير موجود" message="هذا الحجز غير موجود او تم إلغاءه" />;
      }

      return <ConfirmationReceipt slotData={slotData} />;
    }

    // Case 2: Called with merchantOrderId
    const merchantOrderId = typeof searchParams.merchantOrderId === 'string'
      ? JSON.parse(searchParams.merchantOrderId)
      : searchParams.merchantOrderId;

    const slotData = await fetchSlotData(merchantOrderId);

    if (!slotData) {
       return <ErrorDisplay title="الحجز غير موجود" message="هذا الحجز غير موجود أو تم إلغاءه." />;
    }

    const groupId = slotData.group_id;
    const paymentConfig = await fetchPaymentsOptions(groupId);
    const paymentService = new PaymentRedirectFlow(paymentConfig);

    const verf = await paymentService.verifyPaymentReturn(paymentConfig.name, searchParams);

    if (verf.success) {
      await confirmDeposit(merchantOrderId);
      return <ConfirmationReceipt slotData={slotData} />;
    } else {
      return <ErrorDisplay message="فشل التحقق من الدفع. يرجى الاتصال بخدمة العملاء." />;
    }

  } catch (error) {
    console.error("Error in slot booking page:", error);
    return <ErrorDisplay message="حدث خطأ غير متوقع. يرجى المحاولة لاحقًا." />;
  }
}


function extractDay(timestamp) {
  console.log("dtaa",timestamp.split('T')[0])
  return timestamp.split('T')[0];
}

function extractTime(datetime) {
  const timePart = datetime.split("T")[1];
  if (!timePart) return "";
  const [hours, minutes] = timePart.split(":");
  return `${hours}:${minutes}`;
}




