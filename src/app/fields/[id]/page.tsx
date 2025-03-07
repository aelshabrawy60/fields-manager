'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Field from '@/components/Field';
import FieldSettings from '@/components/FieldSettings';
import { 
  ArrowRight, AlertCircle, Edit, Trash2, 
  Share2, Info, Settings, BookOpen, Clipboard
} from 'react-feather';
import { motion, AnimatePresence } from 'framer-motion';

interface FieldData {
  id: string | number;
  name: string;
  type: string;
  description: string;
  group_id: string | number;
}

interface TabData {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export default function FieldDetailPage() {
  // Get params using the useParams hook
  const params = useParams();
  const id = params.id as string;
  
  const router = useRouter();
  const [field, setField] = useState<FieldData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('details');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  const tabs: TabData[] = [
    { id: 'details', label: 'التفاصيل', icon: <Info size={18} /> },
    { id: 'settings', label: 'الإعدادات', icon: <Settings size={18} /> },
  ];

  useEffect(() => {
    if (id) {
      fetchFieldData();
    }
  }, [id]);

  const fetchFieldData = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('Fields')
        .select('id, name, type, description, group_id')
        .eq('id', id)
        .single();

      if (error) throw error;
      setField(data);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء تحميل بيانات الملعب');
    } finally {
      setLoading(false);
    }
  };

  const handleBackClick = () => {
    router.push('/fields');
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      // Here you would actually delete the field
      setLoading(true);
      // Simulating an API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      router.push('/fields');
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء حذف الملعب');
      setLoading(false);
    }
  };

  // Loading skeleton component
  const FieldDetailSkeleton = () => (
    <div className="container mx-auto px-4 py-8 animate-pulse" dir="rtl">
      <div className="h-10 w-40 bg-gray-200 rounded-md mb-6"></div>
      
      <div className="bg-gray-100 rounded-xl p-6 mb-8">
        <div className="h-8 w-3/4 bg-gray-200 rounded mb-4"></div>
        <div className="h-4 w-1/2 bg-gray-200 rounded mb-6"></div>
        <div className="h-4 w-2/3 bg-gray-200 rounded"></div>
      </div>
      
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="h-12 w-28 bg-gray-200 rounded-lg"></div>
        <div className="h-12 w-28 bg-gray-200 rounded-lg"></div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gray-200 h-64 rounded-lg"></div>
        <div className="bg-gray-200 h-64 rounded-lg"></div>
      </div>
    </div>
  );

  // Error state component
  const ErrorState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center" dir="rtl">
      <div className="bg-red-50 p-6 rounded-full mb-6">
        <AlertCircle size={60} className="text-red-500" />
      </div>
      <h2 className="text-2xl font-bold mb-2">حدث خطأ</h2>
      <p className="text-gray-600 mb-8 max-w-md">{message}</p>
      <div className="flex gap-4">
        <button 
          onClick={fetchFieldData}
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-md"
        >
          إعادة المحاولة
        </button>
        <button 
          onClick={handleBackClick}
          className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 px-6 rounded-lg font-medium transition-colors shadow-sm"
        >
          العودة للقائمة
        </button>
      </div>
    </div>
  );

  // Not found state component
  const NotFoundState = () => (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center" dir="rtl">
      <div className="bg-blue-50 p-6 rounded-full mb-6">
        <AlertCircle size={60} className="text-blue-500" />
      </div>
      <h2 className="text-2xl font-bold mb-2">لم يتم العثور على الملعب</h2>
      <p className="text-gray-600 mb-8 max-w-md">الملعب الذي تبحث عنه غير موجود أو تم حذفه</p>
      <button 
        onClick={handleBackClick}
        className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-md"
      >
        العودة إلى القائمة
      </button>
    </div>
  );

  if (loading) return <FieldDetailSkeleton />;
  if (error) return <ErrorState message={error} />;
  if (!field) return <NotFoundState />;

  return (
    <div className="bg-gray-50 min-h-screen pb-12" dir="rtl">
      {/* Breadcrumb navigation */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center text-sm">
            <button onClick={() => router.push('/')} className="text-gray-500 hover:text-gray-700">الرئيسية</button>
            <span className="mx-2 text-gray-400">/</span>
            <button onClick={() => router.push('/fields')} className="text-gray-500 hover:text-gray-700">الملاعب</button>
            <span className="mx-2 text-gray-400">/</span>
            <span className="text-blue-600 font-medium">{field.name}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Back button */}
        <button 
          className="mb-6 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-2 px-4 rounded-lg transition-all flex items-center group shadow-sm"
          onClick={handleBackClick}
        >
          <ArrowRight size={16} className="ml-2 transition-transform transform group-hover:translate-x-1" />
          العودة إلى قائمة الملاعب
        </button>
        
        {/* Field header */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 mb-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{field.name}</h1>
              <div className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {field.type}
              </div>
            </div>
            
            <div className="flex gap-2">
              <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="مشاركة">
                <Share2 size={20} />
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" 
                title="تعديل"
              >
                <Edit size={20} />
              </button>
              <button 
                onClick={handleDelete}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors" 
                title="حذف"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs navigation */}
        <div className="mb-8 border-b overflow-x-auto">
          <div className="flex gap-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 flex items-center gap-2 font-medium transition-colors border-b-2 min-w-max ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-blue-600'
                    : 'text-gray-500 border-transparent hover:text-gray-800 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="col-span-1 lg:col-span-2"
            >
              {activeTab === 'details' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <div className="flex items-center gap-2 mb-4">
                      <BookOpen size={20} className="text-blue-600" />
                      <h2 className="text-xl font-bold">تفاصيل الملعب</h2>
                    </div>
                    
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-600 mb-1">الوصف</label>
                      <p className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-gray-700">
                        {field.description || 'لا يوجد وصف متاح.'}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">المعرف</label>
                        <p className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-gray-700">
                          {field.id}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">معرف المجموعة</label>
                        <p className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-gray-700">
                          {field.group_id}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">النوع</label>
                        <p className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-gray-700">
                          {field.type}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">الاسم</label>
                        <p className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-gray-700">
                          {field.name}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-6">
                      <Field 
                        id={field.id}
                        name={field.name}
                        type={field.type}
                        description={field.description}
                        group_id={field.group_id}
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <div className="flex items-center gap-2 mb-4">
                      <Clipboard size={20} className="text-blue-600" />
                      <h2 className="text-xl font-bold">إجراءات سريعة</h2>
                    </div>
                    
                    <div className="space-y-4">
                      <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors shadow-sm">
                        حجز الملعب
                      </button>
                      
                      <button 
                        onClick={() => setActiveTab('settings')}
                        className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 py-3 rounded-lg font-medium transition-colors"
                      >
                        تعديل معلومات الملعب
                      </button>
                      
                      <button className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 py-3 rounded-lg font-medium transition-colors">
                        عرض الحجوزات
                      </button>
                      
                      <button 
                        onClick={handleDelete}
                        className="w-full border border-red-300 hover:bg-red-50 text-red-600 py-3 rounded-lg font-medium transition-colors"
                      >
                        حذف الملعب
                      </button>
                    </div>
                    
                    <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Info size={20} className="text-blue-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-blue-800">معلومات إضافية</h4>
                          <p className="text-blue-700 text-sm mt-1">
                            يمكنك تعديل جميع بيانات الملعب من تبويب الإعدادات. للإطلاع على مزيد من التفاصيل الرجاء مراجعة مدير النظام.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                  <div className="flex items-center gap-2 mb-6">
                    <Settings size={20} className="text-blue-600" />
                    <h2 className="text-xl font-bold">إعدادات الملعب</h2>
                  </div>
                  
                  <FieldSettings fieldId={field.id} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      
      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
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
              هل أنت متأكد من رغبتك في حذف الملعب "{field.name}"؟ هذا الإجراء لا يمكن التراجع عنه.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg font-medium transition-colors"
              >
                إلغاء
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium transition-colors"
              >
                {loading ? 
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
  );
}