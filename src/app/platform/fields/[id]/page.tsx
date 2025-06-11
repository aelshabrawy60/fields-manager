'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Field from '@/components/Field';
import FieldSettings from '@/components/FieldSettings';
import { 
  ArrowRight, AlertCircle, Edit, Trash2, 
  Share2, Info, Settings, BookOpen, Clipboard, Check, X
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
  const [deleteError, setDeleteError] = useState<string | null>(null);
  
  // New state for editing
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedName, setEditedName] = useState<string>('');
  const [editedDescription, setEditedDescription] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const tabs: TabData[] = [
    { id: 'details', label: 'التفاصيل', icon: <Info size={18} /> },
    { id: 'settings', label: 'الإعدادات', icon: <Settings size={18} /> },
  ];

  useEffect(() => {
    if (id) {
      fetchFieldData();
    }
  }, [id]);
  
  // Initialize edited values when field data loads
  useEffect(() => {
    if (field) {
      setEditedName(field.name);
      setEditedDescription(field.description || '');
    }
  }, [field]);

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

  const deleteField = async () =>{
    try {
      setIsDeleting(true);
      setDeleteError(null);
      
      const { data, error } = await supabase
        .from('Fields')
        .delete()
        .eq('id', id);

      if (error) {
        // Check for foreign key constraint violation
        if (error.code === '23503') {
          setDeleteError('الملعب لا يمكن حذفه بسبب وجود حجوزات به');
          return;
        }
        throw error;
      }
      
      // If successful, redirect to fields list
      router.push('/platform/fields');
    } catch (err: any) {
      setDeleteError(err.message || 'حدث خطأ أثناء حذف الملعب');
    } finally {
      setIsDeleting(false);
    }
  }

  const handleBackClick = () => {
    router.push('/platform/fields');
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    await deleteField();
  };
  
  // Toggle editing mode
  const toggleEditing = () => {
    if (isEditing && field) {
      // Reset to original values when canceling
      setEditedName(field.name);
      setEditedDescription(field.description || '');
    }
    setIsEditing(!isEditing);
  };
  
  // Save edited field data
  const saveEditedField = async () => {
    if (!field) return;
    
    try {
      setIsSaving(true);
      
      const { data, error } = await supabase
        .from('Fields')
        .update({
          name: editedName,
          description: editedDescription
        })
        .eq('id', id)
        .select();

      if (error) throw error;
      
      // Update local field state with new values
      setField({
        ...field,
        name: editedName,
        description: editedDescription
      });
      
      setIsEditing(false);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء حفظ التغييرات');
    } finally {
      setIsSaving(false);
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
          className="bg-green-600 hover:bg-green-700 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-md"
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
      <div className="bg-green-50 p-6 rounded-full mb-6">
        <AlertCircle size={60} className="text-green-500" />
      </div>
      <h2 className="text-2xl font-bold mb-2">لم يتم العثور على الملعب</h2>
      <p className="text-gray-600 mb-8 max-w-md">الملعب الذي تبحث عنه غير موجود أو تم حذفه</p>
      <button 
        onClick={handleBackClick}
        className="bg-green-600 hover:bg-green-700 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-md"
      >
        العودة إلى القائمة
      </button>
    </div>
  );

  if (loading) return <FieldDetailSkeleton />;
  if (error) return <ErrorState message={error} />;
  if (!field) return <NotFoundState />;

  return (
    <div className="bg-gray-50 min-h-screen " dir="rtl">
      {/* Breadcrumb navigation */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center text-sm">
            <button onClick={() => router.push('/platform/tabels')} className="text-gray-500 hover:text-gray-700">الرئيسية</button>
            <span className="mx-2 text-gray-400">/</span>
            <button onClick={() => router.push('/platform/fields')} className="text-gray-500 hover:text-gray-700">الملاعب</button>
            <span className="mx-2 text-gray-400">/</span>
            <span className="text-green-600 font-medium">{field.name}</span>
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
              {isEditing ? (
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="text-2xl md:text-3xl font-bold mb-2 border-b-2 border-green-400 focus:outline-none focus:border-green-600 w-full"
                  autoFocus
                />
              ) : (
                <h1 className="text-2xl md:text-3xl font-bold mb-2">{field.name}</h1>
              )}
              <div className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                {field.type == "separate" ? "منفصل" : "مجموعة"}
              </div>
            </div>
            
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button 
                    onClick={saveEditedField}
                    disabled={isSaving}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors" 
                    title="حفظ"
                  >
                    {isSaving ? (
                      <div className="w-5 h-5 border-2 border-t-transparent border-green-600 rounded-full animate-spin"></div>
                    ) : (
                      <Check size={20} />
                    )}
                  </button>
                  <button 
                    onClick={toggleEditing}
                    disabled={isSaving}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors" 
                    title="إلغاء"
                  >
                    <X size={20} />
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={toggleEditing}
                    className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors" 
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
                </>
              )}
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
                    ? 'text-green-600 border-green-600'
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
                  <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-4">
                      <BookOpen size={20} className="text-green-600" />
                      <h2 className="text-xl font-bold">تفاصيل الملعب</h2>
                    </div>
                    
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-600 mb-1">الوصف</label>
                      {isEditing ? (
                        <textarea
                          value={editedDescription}
                          onChange={(e) => setEditedDescription(e.target.value)}
                          className="w-full bg-white p-3 rounded-lg border border-gray-300 focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none transition-colors text-gray-700 min-h-[100px]"
                          placeholder="أدخل وصف الملعب هنا..."
                        />
                      ) : (
                        <p className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-gray-700">
                          {field.description || 'لا يوجد وصف متاح.'}
                        </p>
                      )}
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
                          {field.type == "separate" ? "منفصل" : "مجموعة"}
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
                        type={field.type == "separate" ? "منفصل" : "مجموعة"}
                        description={field.description}
                        group_id={field.group_id}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                  <div className="flex items-center gap-2 mb-6">
                    <Settings size={20} className="text-green-600" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full" dir="rtl">
            <h3 className="text-xl font-bold mb-4">تأكيد الحذف</h3>
            {deleteError ? (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-start">
                <AlertCircle size={20} className="mt-0.5 ml-2 flex-shrink-0" />
                <p>{deleteError}</p>
              </div>
            ) : (
              <p className="text-gray-600 mb-6">هل أنت متأكد من رغبتك في حذف هذا الملعب؟ لا يمكن التراجع عن هذا الإجراء.</p>
            )}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {deleteError ? 'إغلاق' : 'إلغاء'}
              </button>
              {!deleteError && (
                <button
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-600 rounded-lg text-white hover:bg-red-700 transition-colors flex items-center justify-center min-w-[64px]"
                >
                  {isDeleting ? (
                    <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                  ) : (
                    'حذف'
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}