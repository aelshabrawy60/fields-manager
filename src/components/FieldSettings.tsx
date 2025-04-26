import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface FieldSettingsData {
  id: string | number;
  available_to: number;
  min_charge: number;
  max_charge: number;
  min_unit: number;
  min_to_cancel: number;
  min_to_edit: number;
  working_from: string;
  working_to: string;
  hour_price: string;
  need_deposit: boolean;
  hour_deposit_amount: number;
  depoist_wait_duration: number;
  // New fields for deposit type and allowed cancel count (for "some")
  deposit_rule: 'all' | 'some';
  deposit_start_count: number;
  // New fields for manual deposit
  manual_deposit: boolean;
  manual_deposit_message: string;
}

interface FieldSettingsProps {
  fieldId: string | number;
}

const FieldSettings: React.FC<FieldSettingsProps> = ({ fieldId }) => {
  const [settings, setSettings] = useState<FieldSettingsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetchFieldSettings();
  }, [fieldId]);

  const fetchFieldSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('Fields')
        .select(`
          id, 
          available_to, 
          min_charge, 
          max_charge, 
          min_unit, 
          min_to_cancel, 
          min_to_edit, 
          working_from, 
          working_to, 
          hour_price, 
          need_deposit, 
          hour_deposit_amount, 
          depoist_wait_duration,
          deposit_rule,
          deposit_start_count,
          manual_deposit,
          manual_deposit_message
        `)
        .eq('id', fieldId)
        .single();

      if (error) throw error;
      setSettings(data);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء تحميل الإعدادات');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!settings) return;
    const { name, value, type } = e.target;

    let parsedValue: any = value;

    if (type === 'checkbox') {
      parsedValue = (e.target as HTMLInputElement).checked;
    } else if (name === 'working_from' || name === 'working_to' || name === 'hour_price' || name === 'deposit_rule' || name === 'manual_deposit_message') {
      // For select, textarea, and time/text inputs we keep the value as is.
      parsedValue = value;
    } else {
      parsedValue = parseFloat(value);
    }

    // Update settings based on field name.
    // If the deposit_rule is changed to "all", you can optionally reset deposit_start_count or leave it.
    if (name === 'deposit_rule' && parsedValue === 'all') {
      setSettings({
        ...settings,
        deposit_rule: parsedValue,
        deposit_start_count: 0, // or keep the previous value if that suits your use case
      });
    } else {
      setSettings({
        ...settings,
        [name]: parsedValue
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    // Validate deposit fields when need_deposit is true
    if (settings.need_deposit) {
      if (settings.hour_deposit_amount < 10) {
        setError('سعر العربون للساعة يجب أن يكون 10 على الأقل');
        return;
      }
      if (settings.depoist_wait_duration < 5) {
        setError('مدة انتظار العربون يجب أن تكون 5 دقائق على الأقل');
        return;
      }
      // Validate additional field when deposit_rule is "some"
      if (settings.deposit_rule === 'some') {
        if (settings.deposit_start_count <= 1) {
          setError('عدد مرات السماح بالاغاء يجب أن يكون أكبر من 1');
          return;
        }
      }
      // Validate manual deposit message when manual_deposit is true
      if (settings.manual_deposit && (!settings.manual_deposit_message || settings.manual_deposit_message.trim() === '')) {
        setError('يجب إدخال رسالة للعميل عند اختيار العربون اليدوي');
        return;
      }
    }

    try {
      setSaving(true);
      const { error } = await supabase
        .from('Fields')
        .update({
          available_to: settings.available_to,
          min_charge: settings.min_charge,
          max_charge: settings.max_charge,
          min_unit: settings.min_unit,
          min_to_cancel: settings.min_to_cancel,
          min_to_edit: settings.min_to_edit,
          working_from: settings.working_from,
          working_to: settings.working_to,
          hour_price: settings.hour_price,
          need_deposit: settings.need_deposit,
          hour_deposit_amount: settings.hour_deposit_amount,
          depoist_wait_duration: settings.depoist_wait_duration,
          deposit_rule: settings.deposit_rule,
          deposit_start_count: settings.deposit_rule === 'some' ? settings.deposit_start_count : 0,
          manual_deposit: settings.manual_deposit || false,
          manual_deposit_message: settings.manual_deposit_message || ''
        })
        .eq('id', fieldId);

      if (error) throw error;
      setError(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64 text-xl" dir="rtl">جاري التحميل...</div>;
  if (error && !settings) return <div className="text-red-600 p-4" dir="rtl">{error}</div>;
  if (!settings) return <div className="text-red-600 p-4" dir="rtl">لم يتم العثور على إعدادات</div>;

  return (
    <div className="w-full bg-white rounded-lg shadow-sm p-6" dir="rtl">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">قواعد الملعب</h2>
      
      {error && (
        <div className="bg-red-100 border-r-4 border-red-500 text-red-700 px-4 py-3 rounded mb-4" role="alert">
          <p className="font-bold">خطأ</p>
          <p>{error}</p>
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border-r-4 border-green-500 text-green-700 px-4 py-3 rounded mb-4" role="alert">
          <p className="font-bold">تم بنجاح</p>
          <p>تم حفظ الإعدادات بنجاح</p>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Other Input Fields */}

        <div className="space-y-1">
          <label htmlFor="hour_price" className="block text-gray-700 font-medium">
            سعر الساعة
          </label>
          <div className="relative">
            <input
              type="text"
              id="hour_price"
              name="hour_price"
              value={settings.hour_price}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="available_to" className="block text-gray-700 font-medium">
            متاح للحجز حتي
          </label>
          <div className="relative">
            <input
              type="number"
              id="available_to"
              name="available_to"
              value={settings.available_to}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="absolute inset-y-0 left-0 flex items-center px-3 pointer-events-none text-gray-500 border-r border-gray-300">
              أيام
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="min_charge" className="block text-gray-700 font-medium">
            اقل مدة للحجز
          </label>
          <div className="relative">
            <input
              type="number"
              id="min_charge"
              name="min_charge"
              value={settings.min_charge}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="absolute inset-y-0 left-0 flex items-center px-3 pointer-events-none text-gray-500 border-r border-gray-300">
              دقائق
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="max_charge" className="block text-gray-700 font-medium">
            اكبر مدة للحجز
          </label>
          <div className="relative">
            <input
              type="number"
              id="max_charge"
              name="max_charge"
              value={settings.max_charge}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="absolute inset-y-0 left-0 flex items-center px-3 pointer-events-none text-gray-500 border-r border-gray-300">
              دقائق
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="min_unit" className="block text-gray-700 font-medium">
            اقل وحدة للحجز
          </label>
          <div className="relative">
            <input
              type="number"
              id="min_unit"
              name="min_unit"
              value={settings.min_unit}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="absolute inset-y-0 left-0 flex items-center px-3 pointer-events-none text-gray-500 border-r border-gray-300">
              دقائق
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="min_to_cancel" className="block text-gray-700 font-medium">
            المده المسموحة للاغاء الحجز قبل بدءه
          </label>
          <div className="relative">
            <input
              type="number"
              id="min_to_cancel"
              name="min_to_cancel"
              value={settings.min_to_cancel}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="absolute inset-y-0 left-0 flex items-center px-3 pointer-events-none text-gray-500 border-r border-gray-300">
              ساعات
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="min_to_edit" className="block text-gray-700 font-medium">
            المده المسموحة للتعديل الحجز قبل بدءه
          </label>
          <div className="relative">
            <input
              type="number"
              id="min_to_edit"
              name="min_to_edit"
              value={settings.min_to_edit}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="absolute inset-y-0 left-0 flex items-center px-3 pointer-events-none text-gray-500 border-r border-gray-300">
              ساعات
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="working_hours" className="block text-gray-700 font-medium">
            ساعات العمل
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="working_from" className="block text-sm text-gray-600 mb-1">
                من
              </label>
              <input
                type="time"
                id="working_from"
                name="working_from"
                value={settings.working_from}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label htmlFor="working_to" className="block text-sm text-gray-600 mb-1">
                إلى
              </label>
              <input
                type="time"
                id="working_to"
                name="working_to"
                value={settings.working_to}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </div>

        {/* Other settings fields … */}
        {/* Deposit Section */}
        <div className="space-y-5 border-t pt-4 mt-4">
          <div className="flex items-center mb-3">
            <input
              type="checkbox"
              id="need_deposit"
              name="need_deposit"
              checked={settings.need_deposit || false}
              onChange={handleChange}
              className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            />
            <label htmlFor="need_deposit" className="mr-2 block text-gray-700 font-medium">
              يتطلب عربون
            </label>
          </div>

          {settings.need_deposit && (
            <>
              <div className="space-y-1 mt-3">
                <label htmlFor="hour_deposit_amount" className="block text-gray-700 font-medium">
                  سعر العربون للساعة
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="hour_deposit_amount"
                    name="hour_deposit_amount"
                    value={settings.hour_deposit_amount}
                    onChange={handleChange}
                    className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">الحد الأدنى 10</p>
              </div>

              <div className="space-y-1 mt-3">
                <label htmlFor="depoist_wait_duration" className="block text-gray-700 font-medium">
                  مدة انتظار العربون قبل الغاء الحجز
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="depoist_wait_duration"
                    name="depoist_wait_duration"
                    value={settings.depoist_wait_duration}
                    onChange={handleChange}
                    className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center px-3 pointer-events-none text-gray-500 border-r border-gray-300">
                    دقائق
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-1">الحد الأدنى 5 دقائق</p>
              </div>

              {/* New Deposit Type Selection */}
              <div className="space-y-1 mt-3">
                <label htmlFor="deposit_rule" className="block text-gray-700 font-medium">
                  نوع العربون
                </label>
                <select
                  id="deposit_rule"
                  name="deposit_rule"
                  value={settings.deposit_rule}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">علي كل اللاعبين</option>
                  <option value="some">علي بعض اللاعبين</option>
                </select>
              </div>

              {/* Conditional Field for "some" */}
              {settings.deposit_rule === 'some' && (
                <div className="space-y-1 mt-3">
                  <label htmlFor="deposit_start_count" className="block text-gray-700 font-medium">
                    عدد مرات السماح بالاغاء
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      id="deposit_start_count"
                      name="deposit_start_count"
                      value={settings.deposit_start_count}
                      onChange={handleChange}
                      min="2"
                      className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">يجب أن يكون الرقم أكبر من 1</p>
                </div>
              )}

              {/* New Manual Deposit Option */}
              <div className="flex items-center mt-10">
                <input
                  type="checkbox"
                  id="manual_deposit"
                  name="manual_deposit"
                  checked={settings.manual_deposit || false}
                  onChange={handleChange}
                  className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                />
                <label htmlFor="manual_deposit" className="mr-2 block text-gray-700 font-medium">
                  عربون يدوي
                </label>
              </div>

              {/* Conditional Field for Manual Deposit Message */}
              {settings.manual_deposit && (
                <div className="space-y-1 mt-3">
                  <label htmlFor="manual_deposit_message" className="block text-gray-700 font-medium">
                    رسالة للعميل
                  </label>
                  <textarea
                    id="manual_deposit_message"
                    name="manual_deposit_message"
                    value={settings.manual_deposit_message || ''}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="أدخل رسالة العربون اليدوي للعميل هنا..."
                  />
                  <p className="text-sm text-gray-500 mt-1">يظهر للعميل عند الحجز</p>
                </div>
              )}
            </>
          )}
        </div>
        
        <div className="pt-4">
          <button 
            type="submit" 
            className={`w-full py-3 px-4 rounded-md text-white font-medium transition-colors ${
              saving 
                ? 'bg-green-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 shadow-sm'
            }`}
            disabled={saving}
          >
            {saving ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                جاري الحفظ...
              </div>
            ) : 'حفظ الإعدادات'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FieldSettings;