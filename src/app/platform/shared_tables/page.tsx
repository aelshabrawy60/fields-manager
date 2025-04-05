"use client";
import CreateSharedTabel from '@/components/CreateSharedTabel';
import SharedTablesList from '@/components/SharedTablesList';
import React from 'react';

function SharedTablesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">الجداول المشتركة</h1>
        <CreateSharedTabel />
      </div>
      <SharedTablesList />
    </div>
  );
}

export default SharedTablesPage;
