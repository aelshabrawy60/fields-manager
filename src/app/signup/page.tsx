"use client";
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

const SignUpPage = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleGoogleSignUp = async () => {
        setLoading(true);
        setErrorMessage('');

        try {
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/fields`
                }
            });

            if (error) throw error;
        } catch (error: any) {
            setErrorMessage('فشل التسجيل باستخدام جوجل. يرجى المحاولة مرة أخرى.');
            console.error('Google Sign Up Error:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setErrorMessage('');

        if (password !== confirmPassword) {
            setErrorMessage('كلمات المرور غير متطابقة');
            return;
        }

        if (password.length < 6) {
            setErrorMessage('يجب أن تكون كلمة المرور 6 أحرف على الأقل');
            return;
        }

        setLoading(true);

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        name: name,
                    }
                }
            });

            if (error) throw error;

            if (data.user) {
                // Create a profile entry in your users table
                const { error: profileError } = await supabase
                    .from('users')
                    .insert([{
                        id: data.user.id,
                        name: name,
                        email: email
                    }]);

                if (profileError) throw profileError;

                router.push('/signin?message=تم إنشاء حسابك بنجاح! يمكنك الآن تسجيل الدخول.');
            }
        } catch (error: any) {
            if (error?.message && error.message.includes('already registered')) {
                setErrorMessage('هذا البريد الإلكتروني مسجل بالفعل');
            } else {
                setErrorMessage('حدث خطأ أثناء إنشاء الحساب. يرجى المحاولة مرة أخرى.');
            }
            console.error('Error:', error?.message || 'Unknown error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div dir="rtl" lang="ar">
            <div className="min-h-screen bg-gradient-to-br from-[#134e5e] to-[#1db954] py-5 flex justify-center items-center font-[Tajawal]">
                <div className="bg-white/95 rounded-2xl w-[95%] max-w-[550px] shadow-xl overflow-hidden relative">
                    <div className="bg-gradient-to-l from-[#1db954] to-[#134e5e] text-white py-6 px-8 text-center relative overflow-hidden">
                        <h1 className="text-[1.9rem] mb-[10px] font-bold relative z-10">إنشاء حساب جديد</h1>
                        <p className="text-white/90">انضم إلى نظام حجز الملاعب الذكي</p>
                    </div>

                    <div className="p-[30px] text-center">
                        <div className="flex justify-center mb-[25px] items-center">
                            <img src='logo.svg' width={150} alt="Logo" />
                        </div>

                        <form onSubmit={handleSubmit} className='text-right'>
                            <div className="mb-[20px]">
                                <label htmlFor="name" className="block mb-[8px] font-medium text-[#444]">الاسم</label>
                                <input
                                    type="text"
                                    id="name"
                                    placeholder="أدخل اسمك الكامل"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full p-[15px] border-2 border-[#eee] rounded-[10px] text-base font-[Tajawal] transition-all duration-300 focus:border-[#1db954] focus:shadow-[0_0_0_3px_rgba(29,185,84,0.2)] focus:outline-none"
                                />
                            </div>

                            <div className="mb-[20px]">
                                <label htmlFor="email" className="block mb-[8px] font-medium text-[#444]">البريد الإلكتروني</label>
                                <input
                                    type="email"
                                    id="email"
                                    placeholder="أدخل بريدك الإلكتروني"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full p-[15px] border-2 border-[#eee] rounded-[10px] text-base font-[Tajawal] transition-all duration-300 focus:border-[#1db954] focus:shadow-[0_0_0_3px_rgba(29,185,84,0.2)] focus:outline-none"
                                />
                            </div>

                            <div className="mb-[20px]">
                                <label htmlFor="password" className="block mb-[8px] font-medium text-[#444]">كلمة المرور</label>
                                <input
                                    type="password"
                                    id="password"
                                    placeholder="أدخل كلمة المرور"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full p-[15px] border-2 border-[#eee] rounded-[10px] text-base font-[Tajawal] transition-all duration-300 focus:border-[#1db954] focus:shadow-[0_0_0_3px_rgba(29,185,84,0.2)] focus:outline-none"
                                />
                            </div>

                            <div className="mb-[20px]">
                                <label htmlFor="confirmPassword" className="block mb-[8px] font-medium text-[#444]">تأكيد كلمة المرور</label>
                                <input
                                    type="password"
                                    id="confirmPassword"
                                    placeholder="أعد إدخال كلمة المرور"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full p-[15px] border-2 border-[#eee] rounded-[10px] text-base font-[Tajawal] transition-all duration-300 focus:border-[#1db954] focus:shadow-[0_0_0_3px_rgba(29,185,84,0.2)] focus:outline-none"
                                />
                            </div>

                            {errorMessage && (
                                <div className="mb-[20px] p-[15px] bg-red-100 text-red-700 rounded-[10px] text-sm">
                                    {errorMessage}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#1db954] text-white py-[15px] px-[30px] rounded-[10px] font-medium text-base transition-all duration-300 hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                            >
                                {loading ? 'جاري إنشاء الحساب...' : 'إنشاء حساب'}
                            </button>

                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-300"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white text-gray-500">أو</span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleGoogleSignUp}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 py-[15px] px-[30px] rounded-[10px] font-medium text-base transition-all duration-300 hover:bg-gray-50 border-2 border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                            >
                                <img
                                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                                    alt="Google"
                                    className="w-5 h-5"
                                />
                                {loading ? 'جاري التسجيل...' : 'التسجيل باستخدام جوجل'}
                            </button>

                            <div className="mt-[20px] text-sm text-gray-600">
                                لديك حساب بالفعل؟{' '}
                                <Link href="/signin" className="text-[#1db954] hover:underline">
                                    تسجيل الدخول
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUpPage;