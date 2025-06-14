
import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, AlertTriangle, Crown, Zap } from 'lucide-react';
import {getPlanName} from '../utils/subscriptions/pricing'


interface SubscriptionData {
  subscription_end_date: string | null;
  free_trial: boolean;
  subscription_type: string | null;
}

interface ApiResponse {
  success: boolean;
  data?: SubscriptionData;
  error?: string;
}

interface SubscriptionInfo {
  type: 'trial' | 'expired' | 'active' | 'inactive';
  title: string;
  subtitle: string;
  icon: typeof Clock;
  bgColor: string;
  borderColor: string;
  iconColor: string;
  textColor: string;
  badgeColor: string;
}

interface SubscriptionStatusProps {
  groupId: string;
}

const SubscriptionStatus: React.FC<SubscriptionStatusProps> = ({ groupId }) => {
  const [status, setStatus] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubscriptionStatus = async (): Promise<void> => {
      if (!groupId) {
        setError('معرف المجموعة مطلوب');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(`/api/payments/subscriptions/status?groupId=${groupId}`);
        const result: ApiResponse = await response.json();

        if (result.success && result.data) {
          setStatus(result.data);
          setError(null);
        } else {
          setError(result.error || 'خطأ في جلب بيانات الاشتراك');
        }
      } catch (err) {
        setError('فشل في الاتصال بالخادم');
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptionStatus();
  }, [groupId]);

  const getSubscriptionInfo = (): SubscriptionInfo | null => {
    if (!status) return null;

    const now = new Date();
    const endDate = status.subscription_end_date ? new Date(status.subscription_end_date) : null;
    const isExpired = endDate && endDate < now;
    const daysLeft = endDate ? Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : 0;

    // Free trial logic
    if (status.free_trial && !isExpired) {
      return {
        type: 'trial',
        title: 'فترة تجريبية مجانية',
        subtitle: endDate ? `تنتهي خلال ${daysLeft} يوم` : 'نشطة',
        icon: Zap,
        bgColor: 'bg-gradient-to-br from-emerald-50 to-green-50',
        borderColor: 'border-emerald-200',
        iconColor: 'text-emerald-600',
        textColor: 'text-emerald-800',
        badgeColor: 'bg-emerald-100 text-emerald-700'
      };
    }

    // Expired subscription
    if (isExpired) {
      return {
        type: 'expired',
        title: 'انتهت صلاحية الاشتراك',
        subtitle: `انتهى منذ ${Math.abs(daysLeft)} يوم`,
        icon: AlertTriangle,
        bgColor: 'bg-gradient-to-br from-red-50 to-orange-50',
        borderColor: 'border-red-200',
        iconColor: 'text-red-600',
        textColor: 'text-red-800',
        badgeColor: 'bg-red-100 text-red-700'
      };
    }

    // Active subscription
    if (endDate) {
      return {
        type: 'active',
        title: `${getPlanName(status.subscription_type) || status.subscription_type}`,
        subtitle: daysLeft > 0 ? `ينتهي خلال ${daysLeft} يوم` : 'نشط',
        icon: Crown,
        bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50',
        borderColor: 'border-green-200',
        iconColor: 'text-green-600',
        textColor: 'text-green-800',
        badgeColor: 'bg-green-100 text-green-700'
      };
    }

    // No active subscription
    return {
      type: 'inactive',
      title: 'لا يوجد اشتراك نشط',
      subtitle: 'قم بترقية حسابك للاستفادة من المميزات',
      icon: Clock,
      bgColor: 'bg-gradient-to-br from-gray-50 to-slate-50',
      borderColor: 'border-gray-200',
      iconColor: 'text-gray-600',
      textColor: 'text-gray-800',
      badgeColor: 'bg-gray-100 text-gray-700'
    };
  };

  const calculateProgressWidth = (): number => {
    if (!status?.subscription_end_date) return 0;
    
    const now = new Date();
    const endDate = new Date(status.subscription_end_date);
    const thirtyDaysAgo = new Date(endDate.getTime() - (30 * 24 * 60 * 60 * 1000));
    
    const totalDuration = endDate.getTime() - thirtyDaysAgo.getTime();
    const elapsed = now.getTime() - thirtyDaysAgo.getTime();
    
    return Math.max(10, Math.min(90, (elapsed / totalDuration) * 100));
  };

  const getBadgeText = (type: string): string => {
    const badgeTexts: Record<string, string> = {
      'active': 'نشط',
      'trial': 'تجريبي',
      'expired': 'منتهي',
      'inactive': 'غير نشط'
    };
    return badgeTexts[type] || 'غير محدد';
  };

  if (loading) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="animate-pulse">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="text-red-800 font-semibold text-right">خطأ في جلب البيانات</h3>
              <p className="text-red-600 text-sm mt-1 text-right">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const subscriptionInfo = getSubscriptionInfo();
  if (!subscriptionInfo) return null;

  const { title, subtitle, icon: Icon, bgColor, borderColor, iconColor, textColor, badgeColor, type } = subscriptionInfo;

  return (
    <div className="w-full max-w-md mx-auto" dir="rtl">
      <div className={`${bgColor} border-2 ${borderColor} rounded-2xl p-6 shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02]`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 space-x-reverse">
            <div className={`p-3 rounded-full ${iconColor} bg-white shadow-sm`}>
              <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className={`font-bold text-lg ${textColor} leading-tight`}>
                {title}
              </h3>
              <p className={`text-sm ${textColor} opacity-80 mt-1`}>
                {subtitle}
              </p>
            </div>
          </div>
          
          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>
            {getBadgeText(type)}
          </div>
        </div>

        {/* Progress bar for active subscriptions */}
        {(type === 'active' || type === 'trial') && status?.subscription_end_date && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-600 mb-2">
              <span>بداية الاشتراك</span>
              <span>نهاية الاشتراك</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${calculateProgressWidth()}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Action button */}
        <div className="mt-6">
          {type === 'expired' || type === 'active' ? (
            <button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-md hover:shadow-lg">
              تجديد الاشتراك
            </button>
          ) : (
            <button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-md hover:shadow-lg">
              اشتراك
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionStatus;