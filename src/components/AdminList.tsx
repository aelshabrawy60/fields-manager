'use client';

import { useEffect, useState } from 'react';

type Admin = {
  id: string;
  full_name: string;
  email: string;
  password: string;
};

type AdminListProps = {
  groupId: string;
};

export default function AdminList({ groupId }: AdminListProps) {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdmins = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin?groupId=${groupId}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'فشل في جلب البيانات');
      }

      setAdmins(data.admins || []);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, [groupId]);

  const handleDelete = async (id: string) => {
    const confirm = window.confirm('هل أنت متأكد من حذف هذا المشرف؟');
    if (!confirm) return;

    try {
      const res = await fetch(`/api/admin?id=${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || 'فشل في الحذف');
      } else {
        setAdmins((prev) => prev.filter((admin) => admin.id !== id));
      }
    } catch (error) {
      alert('حدث خطأ أثناء الحذف');
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      alert(`${label} تم نسخه!`);
    });
  };

  return (
    <div className="mt-6">
      <h2 className="text-2xl font-bold mb-4 text-green-700">قائمة المشرفين</h2>

      {loading && <p>جاري التحميل...</p>}
      {error && <p className="text-red-600">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {admins.map((admin) => (
          <div
            key={admin.id}
            className="bg-green-100 border border-green-400 p-4 rounded shadow text-right relative"
          >
            <button
              onClick={() => handleDelete(admin.id)}
              className="absolute top-2 left-2 text-red-600 hover:text-red-800 text-sm"
            >
              حذف
            </button>
            <p><strong>الاسم:</strong> {admin.full_name}</p>
            <div className="flex items-center justify-between gap-2 mt-1">
              <span><strong>اسم المستخدم:</strong> {admin.email}</span>
              <button
                onClick={() => copyToClipboard(admin.email, 'اسم المستخدم')}
                className="text-green-700 hover:underline text-xs"
              >
                نسخ
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 mt-1">
              <span><strong>كلمة المرور:</strong> {admin.password}</span>
              <button
                onClick={() => copyToClipboard(admin.password, 'كلمة المرور')}
                className="text-green-700 hover:underline text-xs"
              >
                نسخ
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
