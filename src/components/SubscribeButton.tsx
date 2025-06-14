import React, { useState } from 'react';
import { Pricing } from '@/utils/subscriptions/pricing';

interface SubscribeButtonProps {
  name: string;
  groupId: string;
  subscriptionType: number;
  duration?: string;
}

interface ApiResponse {
  message: string;
  link?: string;
  error?: string;
  details?: string;
}

interface PricingOption {
  duration: number;
  price: number;
}

function SubscribeButton({ name, groupId, subscriptionType, duration }: SubscribeButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDurationPopup, setShowDurationPopup] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState<string | null>(duration || null);

  // Get pricing options for the current subscription type
  const subscriptionPlan = Pricing.find(plan => plan.id === subscriptionType);
  const durationOptions = subscriptionPlan?.price || [];

  const handleSubscribe = async (durationToUse?: string) => {
    const finalDuration = durationToUse || selectedDuration;
    
    // If no duration is provided and none is selected, show popup
    if (!finalDuration) {
      setShowDurationPopup(true);
      return;
    }

    // Validate required props
    if (!groupId || subscriptionType === undefined) {
      setError('Missing required subscription parameters');
      return;
    }

    setIsLoading(true);
    setError(null);
    setShowDurationPopup(false);

    try {
      const response = await fetch('/api/payments/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          groupId,
          subscriptionType,
          duration: finalDuration
        })
      });

      const data: ApiResponse = await response.json();

      if (response.ok) {
        // Redirect to the payment link
        if (data.link) {
          window.location.href = data.link;
        } else {
          setError('Payment link not received');
        }
      } else {
        // Handle API errors
        setError(data.details || data.error || 'Subscription failed');
      }
    } catch (err: unknown) {
      console.error('Subscription error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Network error. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (days: number): string => {
    if (days === 30) return 'شهر واحد';
    if (days === 365) return 'سنة واحدة';
    if (days < 30) return `${days} يوم`;
    if (days < 365) return `${Math.round(days / 30)} أشهر`;
    return `${Math.round(days / 365)} سنة`;
  };

  const formatPrice = (price: number): string => {
    return `${price.toLocaleString()} جنيه`;
  };

  return (
    <div className="w-full">
      <button 
        onClick={() => handleSubscribe()}
        disabled={isLoading}
        className={`w-full font-semibold py-3 px-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg ${
          isLoading 
            ? 'bg-gray-400 text-gray-700 cursor-not-allowed' 
            : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
        }`}
      >
        {isLoading ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>جاري المعالجة...</span>
          </div>
        ) : (
          name
        )}
      </button>
      
      {error && (
        <div className="mt-2 p-2 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Duration Selection Popup */}
      {showDurationPopup && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">اختر مدة الاشتراك</h3>
                <button
                  onClick={() => setShowDurationPopup(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {subscriptionPlan && (
                <p className="text-sm text-gray-600 mt-2">{subscriptionPlan.name}</p>
              )}
            </div>

            {/* Duration Options */}
            <div className="p-6 space-y-3">
              {durationOptions.map((option: PricingOption, index: number) => (
                <button
                  key={index}
                  onClick={() => handleSubscribe(option.duration.toString())}
                  disabled={isLoading}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all duration-200 text-right group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-right">
                      <div className="font-semibold text-gray-900 group-hover:text-green-700">
                        {formatDuration(option.duration)}
                      </div>
                      <div className="text-sm text-gray-600">
                        {formatPrice(option.price)}
                      </div>
                    </div>
                    <div className="w-6 h-6 border-2 border-gray-300 rounded-full group-hover:border-green-500 group-hover:bg-green-500 transition-all duration-200 flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                    </div>
                  </div>
                  
                  {/* Price per day calculation */}
                  <div className="text-xs text-gray-500 mt-2 text-right">
                    {(option.price / option.duration).toFixed(2)} جنيه / يوم
                  </div>
                </button>
              ))}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowDurationPopup(false)}
                className="w-full py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SubscribeButton;