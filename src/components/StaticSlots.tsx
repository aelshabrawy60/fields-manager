"use client";
import React, { useEffect, useState } from 'react';
import StaticSlot from './StaticSlot/StaticSlot';
import AddStaticSlot from './StaticSlot/AddStaticSlot';

interface StaticSlotData {
  id: number;
  name: string;
  phone: string;
  start_date: string;
  group_id: number;
  field_id: number;
  from: string;
  to: string;
  day: number;
}

const StaticSlots: React.FC = () => {
  const [slots, setSlots] = useState<StaticSlotData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    fetchStaticSlots();
  }, []);

  const fetchStaticSlots = async () => {
    try {
      const response = await fetch('/api/static_slots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          groupId: 1,
          fieldId: 1
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to fetch static slots');
      }
      const data = await response.json();
      setSlots(data.message || []);
    } catch (err) {
      setError('Failed to load static slots. Please try again.');
      console.error('Error fetching static slots:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch('/api/remove_static_slot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: id }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete static slot');
      }

      setSlots(slots.filter(slot => slot.id !== id));
    } catch (err) {
      console.error('Error deleting static slot:', err);
      setError('Failed to delete static slot. Please try again.');
    }
  };

  if (loading) {
    return <div className="text-center p-4">Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center p-4">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">الحجوزات المثبتة</h2>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          إضافة حجز جديد
        </button>
      </div>
      <div className="space-y-4">
        {slots.length === 0 ? (
          <div className="text-center text-gray-500">لا توجد حجوزات مثبتة</div>
        ) : (
          slots.map((slot) => (
            <StaticSlot
              key={slot.id}
              id={slot.id}
              name={slot.name}
              phone={slot.phone}
              startDate={slot.start_date}
              groupId={slot.group_id}
              fieldId={slot.field_id}
              from={slot.from}
              to={slot.to}
              day={slot.day}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <AddStaticSlot
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          fetchStaticSlots();
          setIsAddModalOpen(false);
        }}
      />
    </div>
  );
};

export default StaticSlots;