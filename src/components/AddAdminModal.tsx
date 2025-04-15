'use client';

import { useState } from 'react';

type AddAdminModalProps = {
  groupId: string;
};

export default function AddAdminModal({ groupId }: AddAdminModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, groupId })
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.message || 'حدث خطأ');
      } else {
        setResult(data);
      }
    } catch (err) {
      setError('حدث خطأ أثناء إرسال البيانات');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      alert(`${label} تم نسخه!`);
    });
  };

  return (
    <div className="text-right">
      <button
        onClick={() => setIsOpen(true)}
        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
      >
        إضافة مشرف
      </button>

      {isOpen && (
        <div className="fixed inset-0 p-4 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">إضافة مشرف جديد</h2>

            <div className="mb-4">
              <label className="block mb-1">اسم المشرف</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border px-3 py-2 rounded"
              />
            </div>

            {loading && <p className="text-green-700">جاري الإرسال...</p>}
            {error && <p className="text-red-600">{error}</p>}
            {result && (
              <div className="bg-green-100 text-green-800 p-3 rounded mt-4 text-sm space-y-2">
                <p>تم إنشاء المشرف بنجاح!</p>
                <div>
                  <strong>الاسم:</strong> {result.user.name}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span><strong>البريد:</strong> {result.user.dummy_email}</span>
                  <button
                    onClick={() => copyToClipboard(result.user.dummy_email, 'البريد')}
                    className="text-green-700 hover:underline text-xs"
                  >
                    نسخ
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span><strong>كلمة المرور:</strong> {result.password}</span>
                  <button
                    onClick={() => copyToClipboard(result.password, 'كلمة المرور')}
                    className="text-green-700 hover:underline text-xs"
                  >
                    نسخ
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-between">
              <button
                onClick={handleSubmit}
                className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded"
                disabled={loading}
              >
                إنشاء
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setName('');
                  setResult(null);
                  setError(null);
                }}
                className="text-gray-600 hover:text-black"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
