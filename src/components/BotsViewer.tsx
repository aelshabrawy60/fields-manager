"use client"
// components/BotsViewer.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import BotCard from './BotCard';
import { PlusIcon, RefreshCcw, AlertTriangle, Search } from 'lucide-react'; // Assuming you're using lucide-react for icons

interface FieldType {
  id: string | number;
  name: string;
  value: React.ReactNode;
}

interface BotData {
  id: string | number;
  name: string;
  type: string;
  active: boolean;
  fields: FieldType[];
}

interface BotsViewerProps {
  groupId: number;
  title?: string;
}

interface FieldName{
    id: number,
    name: string
}

const BotsViewer: React.FC<BotsViewerProps> = ({ groupId, title = "الرد الالي" }) => {
  const [botsData, setBotsData] = useState<BotData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isError, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [fieldsNames, setFieldsNames] = useState<FieldName[]>()

  async function fetchFieldsNames(){
    const {data, error} = await supabase.from("Fields").select("id, name").eq("group_id", groupId)

    setLoading(true)
    if(error){
      console.log(error)
      return
    }
    setFieldsNames(data) 
    setLoading(false)
  }

  async function fetchBotsData() {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from("Bots")
        .select("name, id, type, active, fields")
        .eq("group_id", groupId);
      
      if (error) {
        throw new Error(error.message);
      }
  
      setBotsData(data || []);
    } catch (err) {
      setError('فشل في تحميل الروبوتات');
      console.error('Error fetching bots:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFieldsNames();
    fetchBotsData();
  }, [groupId]); // Added groupId as a dependency

  const filteredBots = botsData.filter(bot => 
    bot.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    bot.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBotDetails = (botId: string | number) => {
    // Handle navigation to bot details or open modal
    console.log(`Viewing details for bot ${botId}`);
  };

  return (
    <div className=" p-6" dir="rtl">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
      </div>

      {/* Search and Filters */}
      <div className="mb-6">
        
      </div>

      {/* Error Message */}
      {isError && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
          <div className="flex items-center">
            <AlertTriangle size={20} className="text-red-500 ml-3" />
            <p className="text-red-700">{isError}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && !isError && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((placeholder) => (
            <div key={placeholder} className="bg-gray-100 rounded-lg h-60 animate-pulse"></div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !isError && botsData.length === 0 && (
        <div className="text-center py-12">
          <div className="bg-gray-100 p-6 inline-block rounded-full mb-4">
            <PlusIcon size={32} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">لا توجد روبوتات</h3>
          <p className="text-gray-500 mb-4">لم يتم إضافة أي روبوتات لهذه المجموعة بعد.</p>
          <button className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md">
            إضافة روبوت جديد
          </button>
        </div>
      )}

      {/* Bots Grid */}
      {!loading && !isError && filteredBots.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBots.map((bot) => (
            <BotCard 
              key={bot.id}
              id={bot.id} 
              activeFields={bot.fields} 
              allFieldsNames={fieldsNames || []}
              name={bot.name} 
              active={bot.active} 
              type={bot.type}
              onDetailsClick={() => handleBotDetails(bot.id)}
            />
          ))}
        </div>
      )}

      {/* No Search Results */}
      {!loading && !isError && searchTerm && filteredBots.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">لا توجد نتائج لـ "{searchTerm}"</p>
        </div>
      )}
    </div>
  );
};

export default BotsViewer;