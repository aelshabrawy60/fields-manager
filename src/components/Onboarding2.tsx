import React, { useState } from 'react';
import { FaCheckCircle, FaDownload, FaLink, FaCopy } from 'react-icons/fa';
import { HiArrowRight } from 'react-icons/hi';
import { supabase } from '@/lib/supabase';
import { redirect } from "next/navigation";

interface OnboardingProps {
  link: string;
  groupId: number;
}

const Onboarding2: React.FC<OnboardingProps> = ({ link, groupId }) => {
  const [copied, setCopied] = useState(false);

  async function handleGoToMain() {
    const { error } = await supabase
      .from("profiles")
      .update({
        onboarding_step: null, 
      })
      .eq("group_id", groupId);
      
      window.location.href = "/platform/tabels";
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadGuide = () => {
    // Create link to the PDF file
    const pdfUrl = "/sync-guide.pdf"; // Update this with your actual PDF path
    
    // Create an invisible link element
    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = "user-guide.pdf"; // The filename that will appear when downloaded
    
    // Append to the document, click it, and remove it
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="py-2 flex justify-center items-center">
      <div className="max-w-3xl w-full bg-white py-4 px-4 rounded-xl shadow-lg text-right rtl">
        {/* Success Banner */}
        <div className="flex items-center justify-center gap-4 mb-8 p-6 bg-green-50 rounded-xl border border-green-100">
          <FaCheckCircle className="text-green-500 text-4xl flex-shrink-0" />
          <h1 className="text-xl font-bold text-gray-800 m-0">
            عظيم! أنت الآن جاهز لإدارة ملعبك بشكل آلي
          </h1>
        </div>
        
        {/* Share Link Section */}
        <div className="mb-8">
          <div className="text-md text-center text-gray-700 font-medium mb-4">
            قم بمشاركة هذا الرابط مع عملائك أو وضعه على صفحتك لتبدأ باستقبال الحجوزات
          </div>
          
          <div className="flex items-center bg-gray-50 p-2 rounded-lg border border-gray-200 mb-2">
            <div className="flex-1 text-gray-600 truncate font-mono text-sm ml-2">
              {link}
            </div>
            <button 
              onClick={copyToClipboard} 
              className="bg-gray-400 hover:bg-green-600 text-white p-2 rounded-md flex items-center transition duration-200"
            >
              <FaCopy className="mr-2" />
              {copied ? 'تم النسخ!' : 'نسخ الرابط'}
            </button>
          </div>
          
          <div className="flex items-center text-sm text-gray-500 mb-6">
            <FaLink className="ml-2 text-green-500" />
            يمكنك مشاركة هذا الرابط في أي وقت من لوحة التحكم
          </div>
        </div>

        {/* Continue Button */}
        <button 
          onClick={handleGoToMain}
          className="bg-green-500 mb-5 hover:bg-green-600 text-white px-2 py-3 rounded-lg w-full flex items-center justify-center text-md font-medium transition duration-200"
        >
            الانتقال الي لوحة التحكم
          <HiArrowRight className="mr-2 text-xl" />
        </button>

        {/* User Guide Section */}
        <div className="mb-10 bg-green-50 p-6 rounded-xl border border-green-100">
          <h2 className="text-xl font-bold text-gray-800 mb-3">دليل الاستخدام</h2>
          <p className="text-gray-600 mb-4">
            اضغط هنا لتحميل دليل الاستخدام لشرح كل مميزات النظام وكيفية استخدامها بالتفصيل
          </p>
          <button
            onClick={downloadGuide}
            className="bg-gray-400 hover:bg-green-600 text-white px-4 py-3 rounded-lg w-full flex items-center justify-center transition duration-200"
          >
            <FaDownload className="ml-2" />
            تحميل الدليل
          </button>
        </div>
        
        
      </div>
    </div>
  );
};

export default Onboarding2;