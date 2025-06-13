"use client";
import { useAuth } from '@/context/AuthContext';
import React, { useEffect, useState } from 'react';
import SignInPage from '@/app/signin/page';
import Loading from '@/components/Loading';
import { supabase } from '@/lib/supabase';

function ClubSettingsPage() {
  const [clubName, setClubName] = useState<string>("");
  const [originalName, setOriginalName] = useState<string>("");
  const [primaryColor, setPrimaryColor] = useState<string>("#000000");
  const [originalPrimaryColor, setOriginalPrimaryColor] = useState<string>("#000000");
  const [secondaryColor, setSecondaryColor] = useState<string>("#000000");
  const [originalSecondaryColor, setOriginalSecondaryColor] = useState<string>("#000000");
  const [address, setAddress] = useState<string>("");
  const [originalAddress, setOriginalAddress] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [originalPhone, setOriginalPhone] = useState<string>("");
  const [telegramUsername, setTelegramUsername] = useState<string>("");
  const [originalTelegramUsername, setOriginalTelegramUsername] = useState<string>("");

  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const { user, groupId, loading } = useAuth();

  useEffect(() => {
    async function fetchClubDetails() {
      if (groupId) {
        const { data, error } = await supabase
          .from("Group")
          .select("name, primary_color, secondary_color, address, phone, telegram_username")
          .eq("id", groupId)
          .single();

        if (data && !error) {
          setClubName(data.name);
          setOriginalName(data.name);
          setPrimaryColor(data.primary_color || "#000000");
          setOriginalPrimaryColor(data.primary_color || "#000000");
          setSecondaryColor(data.secondary_color || "#000000");
          setOriginalSecondaryColor(data.secondary_color || "#000000");
          setAddress(data.address || "");
          setOriginalAddress(data.address || "");
          setPhone(data.phone || "");
          setOriginalPhone(data.phone || "");
          setTelegramUsername(data.telegram_username || "");
          setOriginalTelegramUsername(data.telegram_username || "");
        }
      }
    }

    fetchClubDetails();
  }, [groupId]);

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setClubName(e.target.value);
    setStatusMessage(null);
  }

  function handlePrimaryColorChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPrimaryColor(e.target.value);
    setStatusMessage(null);
  }

  function handleSecondaryColorChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSecondaryColor(e.target.value);
    setStatusMessage(null);
  }

  function handleAddressChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setAddress(e.target.value);
    setStatusMessage(null);
  }

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPhone(e.target.value);
    setStatusMessage(null);
  }

  function handleTelegramChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTelegramUsername(e.target.value);
    setStatusMessage(null);
  }

  async function updateClubSettings() {
    if (!clubName?.trim()) {
      setStatusMessage({ type: 'error', text: 'لا يمكن أن يكون اسم النادي فارغًا' });
      return;
    }

    setIsUpdating(true);
    setStatusMessage(null);

    try {
      const { data, error } = await supabase
        .from("Group")
        .update({
          name: clubName,
          primary_color: primaryColor,
          secondary_color: secondaryColor,
          address: address,
          phone: phone,
          telegram_username: telegramUsername
        })
        .eq("id", groupId);

      if (error) {
        setStatusMessage({ type: 'error', text: error.message });
      } else {
        setStatusMessage({ type: 'success', text: 'تم تحديث إعدادات النادي بنجاح!' });
        setOriginalName(clubName);
        setOriginalPrimaryColor(primaryColor);
        setOriginalSecondaryColor(secondaryColor);
        setOriginalAddress(address);
        setOriginalPhone(phone);
        setOriginalTelegramUsername(telegramUsername);
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'حدث خطأ غير متوقع' });
    } finally {
      setIsUpdating(false);
    }
  }

  const isFormChanged =
    clubName !== originalName ||
    primaryColor !== originalPrimaryColor ||
    secondaryColor !== originalSecondaryColor ||
    address !== originalAddress ||
    phone !== originalPhone ||
    telegramUsername !== originalTelegramUsername;

  const isFormValid = clubName?.trim() !== '';

  if (loading) return <Loading />;
  if (!loading && !user) return <SignInPage />;

  return (
    <div className="max-w-2xl mx-auto p-6" dir="rtl">
      <div className="bg-white shadow-md rounded-lg p-6">
        <h2 className="text-xl font-bold mb-6 text-gray-800">إعدادات النادي</h2>
        <div className="space-y-6">
          <div>
            <label htmlFor="clubName" className="block text-sm font-medium mb-1 text-gray-700">
              اسم النادي
            </label>
            <input
              id="clubName"
              type="text"
              value={clubName}
              onChange={handleNameChange}
              placeholder="أدخل اسم النادي"
              className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isUpdating}
            />
            <p className="text-sm text-gray-500 mt-1">
              سيتم عرض هذا الاسم لجميع الأعضاء
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="primaryColor" className="block text-sm font-medium mb-1 text-gray-700">
                اللون الرئيسي
              </label>
              <div className="flex items-center space-x-2">
                <input
                  id="primaryColor"
                  type="color"
                  value={primaryColor}
                  onChange={handlePrimaryColorChange}
                  className="h-10 w-16 rounded-md cursor-pointer border-0"
                  disabled={isUpdating}
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="flex-1 px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="#000000"
                  disabled={isUpdating}
                />
              </div>
            </div>

            <div>
              <label htmlFor="secondaryColor" className="block text-sm font-medium mb-1 text-gray-700">
                لون الخط
              </label>
              <div className="flex items-center space-x-2">
                <input
                  id="secondaryColor"
                  type="color"
                  value={secondaryColor}
                  onChange={handleSecondaryColorChange}
                  className="h-10 w-16 rounded-md cursor-pointer border-0"
                  disabled={isUpdating}
                />
                <input
                  type="text"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="flex-1 px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="#000000"
                  disabled={isUpdating}
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium mb-1 text-gray-700">
              العنوان
            </label>
            <textarea
              id="address"
              value={address}
              onChange={handleAddressChange}
              placeholder="أدخل عنوان النادي"
              className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              disabled={isUpdating}
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium mb-1 text-gray-700">
              رقم الهاتف
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={handlePhoneChange}
              placeholder="أدخل رقم هاتف النادي"
              className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isUpdating}
            />
          </div>

          <div>
            <label htmlFor="telegram" className="block text-sm font-medium mb-1 text-gray-700">
              الاشعارات (Telegram ID)
            </label>
            <input
              id="telegram"
              type="text"
              value={telegramUsername}
              onChange={handleTelegramChange}
              placeholder="أدخل معرف Telegram"
              className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isUpdating}
            />
          </div>

          {statusMessage && (
            <div className={`p-3 rounded-md text-sm ${
              statusMessage.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {statusMessage.text}
            </div>
          )}

          <div className="flex justify-start mt-6">
            <button
              onClick={updateClubSettings}
              disabled={isUpdating || !isFormChanged || !isFormValid}
              className={`px-4 py-2 rounded-md text-white font-medium ${
                isUpdating || !isFormChanged || !isFormValid
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 transition-colors'
              }`}
            >
              {isUpdating ? 'جارِ التحديث...' : 'تحديث إعدادات النادي'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ClubSettingsPage;
