"use client";
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

const SignInPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleGoogleSignIn = async () => {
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
            setErrorMessage('فشل تسجيل الدخول باستخدام جوجل. يرجى المحاولة مرة أخرى.');
            console.error('Google Sign In Error:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setErrorMessage('');
        setLoading(true);

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            if (data.user) {
                router.push('/fields'); // Redirect to fields page after successful login
            }
        } catch (error: any) {
            setErrorMessage('فشل تسجيل الدخول. يرجى التحقق من بريدك الإلكتروني وكلمة المرور.');
            console.error('Error:', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div dir="rtl" lang="ar">
            <div className="min-h-screen bg-gradient-to-br from-[#134e5e] to-[#1db954] py-5 flex justify-center items-center font-[Tajawal]">
                <div className="bg-white/95 rounded-2xl w-[95%] max-w-[550px] shadow-xl overflow-hidden relative">
                    <div className="bg-gradient-to-l from-[#1db954] to-[#134e5e] text-white py-6 px-8 text-center relative overflow-hidden">
                        <h1 className="text-[1.9rem] mb-[10px] font-bold relative z-10">تسجيل الدخول إلى نظام حجز الملاعب الذكي</h1>
                    </div>

                    <div className="p-[30px] text-center">
                        <div className="flex justify-center mb-[25px] items-center">
                            <img src='logo.svg' width={150} alt="Logo" />
                        </div>

                        <form onSubmit={handleSubmit} className='text-right'>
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

                            <div className="flex items-center justify-between mb-[20px]">
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="rememberMe"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="ml-2"
                                    />
                                    <label htmlFor="rememberMe" className="text-sm text-gray-600">تذكرني</label>
                                </div>
                                <Link href="/forgot-password" className="text-sm text-[#1db954] hover:underline">
                                    نسيت كلمة المرور؟
                                </Link>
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
                                {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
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
                                onClick={handleGoogleSignIn}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 py-[15px] px-[30px] rounded-[10px] font-medium text-base transition-all duration-300 hover:bg-gray-50 border-2 border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                            >
                                <img
                                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                                    alt="Google"
                                    className="w-5 h-5"
                                />
                                {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول باستخدام جوجل'}
                            </button>

                            <div className="mt-[20px] text-sm text-gray-600">
                                ليس لديك حساب؟{' '}
                                <Link href="/signup" className="text-[#1db954] hover:underline">
                                    سجل الآن
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignInPage;