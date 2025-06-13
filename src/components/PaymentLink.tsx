import React, { useState, useEffect } from 'react';
import { ExternalLink, Copy, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

interface PaymentLinkProps {
  slotId: string;
}

function PaymentLink({ slotId }: PaymentLinkProps) {
  const [paymentUrl, setPaymentUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slotId) return;
    
    const fetchPaymentLink = async () => {
      setLoading(true);
      setError('');
      
      try {
        const response = await fetch(`/api/payments/link?slotId=${slotId}`);
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch payment link');
        }
        
        setPaymentUrl(data.url);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentLink();
  }, [slotId]);

  const copyToClipboard = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(paymentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <div>
            <p className="text-sm font-medium text-gray-900">رابط الدفع</p>
            <p className="text-xs text-gray-500">جاري التحميل...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 rounded-lg p-4 border border-red-200">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-900">رابط الدفع</p>
            <p className="text-xs text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!paymentUrl) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-gray-400" />
          <div>
            <p className="text-sm font-medium text-gray-900">رابط الدفع</p>
            <p className="text-xs text-gray-500">لا يوجد رابط متاح</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <ExternalLink className="w-5 h-5 text-blue-600" />
          <p className="text-sm font-medium text-blue-900">رابط الدفع</p>
        </div>
        
        <div className="bg-white rounded-md p-3 border border-blue-200 cursor-pointer hover:bg-blue-50 transition-colors"
             onClick={() => window.open(paymentUrl, '_blank', 'noopener,noreferrer')}>
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-600 truncate" title={paymentUrl}>
                {paymentUrl}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  copyToClipboard();
                }}
                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-100 rounded transition-colors"
                title="نسخ الرابط"
              >
                {copied ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              <a
                href={paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-100 rounded transition-colors"
                title="فتح الرابط"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
        
        {copied && (
          <p className="text-xs text-green-600 font-medium">تم نسخ الرابط!</p>
        )}
      </div>
    </div>
  );
}

export default PaymentLink;