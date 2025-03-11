'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AddField from '@/components/AddField';
import { Search, Filter, Sliders, MapPin, Calendar, Users, Layers, AlertCircle } from 'react-feather';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import SignInPage from '../signin/page';


interface Field {
  id: string | number;
  name: string;
  type: string;
  description: string;
  group_id: string | number;
  // Added fields for enhanced UI
  capacity?: number;
  availability?: string;
  location?: string;
  image_url?: string;
}

const groupId = 1

export default function FieldsPage() {
  const [fields, setFields] = useState<Field[]>([]);
  const [loadingF, setLoadingF] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');
  const {user, groupId, loading} = useAuth()
  const router = useRouter();

  useEffect(() => {
    if(!user || loading){
      return
    }
    fetchFields();
  }, [groupId]);

  const fetchFields = async () => {
    try {
      setLoadingF(true);
      const { data, error } = await supabase
        .from('Fields')
        .select('id, name, type, description, group_id')
        .eq("group_id", groupId);

      if (error) throw error;
      
      // Enhance with mock data for UI demonstration
      const enhancedData = (data || []).map(field => ({
        ...field,
        capacity: Math.floor(Math.random() * 50) + 10,
        availability: Math.random() > 0.5 ? 'متاح' : 'محجوز',
        location: 'المنطقة ' + Math.floor(Math.random() * 5 + 1),
        image_url: `https://source.unsplash.com/random/300x200?field,${field.id}`
      }));
      
      setFields(enhancedData);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء تحميل الملاعب');
    } finally {
      setLoadingF(false);
    }
  };

  const filteredFields = useMemo(() => {
    return fields
      .filter(field => {
        // Search filter
        const matchesSearch = field.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              field.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        // Type filter
        const matchesFilter = activeFilter === 'all' || field.type === activeFilter;
        
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        // Sorting
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'type') return a.type.localeCompare(b.type);
        if (sortBy === 'availability') return (a.availability || '').localeCompare(b.availability || '');
        return 0;
      });
  }, [fields, searchQuery, activeFilter, sortBy]);

  const handleFieldClick = (fieldId: string | number) => {
    router.push(`/fields/${fieldId}`);
  };

  // Field types for filter options (would normally come from API)
  const fieldTypes = ['كرة قدم', 'كرة سلة', 'تنس', 'متعدد الاستخدامات'];

  // Loading skeleton component
  const FieldsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
          <div className="h-40 bg-gray-200 rounded-md mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
          <div className="flex justify-between mb-4">
            <div className="h-5 bg-gray-200 rounded w-1/4"></div>
            <div className="h-5 bg-gray-200 rounded w-1/4"></div>
          </div>
          <div className="h-10 bg-gray-200 rounded-md"></div>
        </div>
      ))}
    </div>
  );

  // Empty state component
  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="bg-blue-50 p-6 rounded-full mb-6">
        <MapPin size={60} className="text-[#1db954]" />
      </div>
      <h2 className="text-2xl font-bold mb-2">لا توجد ملاعب متاحة</h2>
      <p className="text-gray-600 mb-8 max-w-md">لم يتم العثور على أي ملاعب. يمكنك إضافة ملعب جديد للبدء.</p>
      <button 
        onClick={() => document.getElementById('add-field-button')?.click()}
        className="bg-[#1db954] hover:bg-[#1ed760] text-white py-3 px-6 rounded-lg font-medium transition-colors shadow-md"
      >
        إضافة ملعب جديد
      </button>
    </div>
  );

  // Error state component
  const ErrorState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="bg-red-50 p-6 rounded-full mb-6">
        <AlertCircle size={60} className="text-red-500" />
      </div>
      <h2 className="text-2xl font-bold mb-2">حدث خطأ</h2>
      <p className="text-gray-600 mb-8 max-w-md">{message}</p>
      <button 
        onClick={() => fetchFields()}
        className="bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium transition-colors shadow-md"
      >
        إعادة المحاولة
      </button>
    </div>
  );

  if(!user && !loading){
    return <SignInPage/>
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-12" dir="rtl">
      {/* Header with stats */}
      <div className="bg-gradient-to-l from-green-600 to-green-800 text-white py-8 px-4 mb-6">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6">
            <h1 className="text-3xl font-bold mb-4 md:mb-0">الملاعب</h1>
            <AddField fieldsData={fields} groupId={groupId}/>
          </div>
          
          {!loading && !error && fields.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div className="bg-white/20 backdrop-blur rounded-lg p-4 shadow-sm">
                <h3 className="text-sm font-medium mb-1">إجمالي الملاعب</h3>
                <p className="text-2xl font-bold">{fields.length}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4">
        {/* Content states */}
        {loadingF ? (
          <FieldsSkeleton />
        ) : error ? (
          <ErrorState message={error} />
        ) : fields.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFields.map((field, index) => (
              <motion.div 
                key={field.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}
                className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col h-full"
              >
                
                
                <div className="p-5 flex-grow">
                  <h3 className="text-xl font-bold mb-2 text-gray-800">{field.name}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{field.description}</p>
                </div>
                
                <div className="px-5 pb-5 mt-auto">
                  <button 
                    onClick={() => handleFieldClick(field.id)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg transition-colors font-medium text-center"
                  >
                    عرض التفاصيل
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}