"use client"

import React, { useState } from 'react';
import { Link, Check } from 'lucide-react';

const CopyPageLink = () => {
  const [copied, setCopied] = useState(false);

  const copyCurrentUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy URL:', err);
    }
  };

  return (
    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Link className="h-4 w-4 text-green-500 ml-2 flex-shrink-0" />
          <div>
            <p className="text-green-700 text-sm font-medium">احتفظ بهذا الرابط</p>
            <p className="text-green-600 text-xs">يمكنك تعديل الحجز أو إلغاؤه من هنا.</p>
          </div>
        </div>
        <button
          onClick={copyCurrentUrl}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
            copied
              ? 'bg-green-100 text-green-700 border border-green-200'
              : 'bg-green-100 text-green-700 border border-green-200 hover:bg-green-200'
          }`}
        >
          <div className="flex items-center gap-1">
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                <span>تم النسخ!</span>
              </>
            ) : (
              <span>نسخ الرابط</span>
            )}
          </div>
        </button>
      </div>
    </div>
  );
};

export default CopyPageLink;