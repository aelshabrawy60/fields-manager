"use client";
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import SignInWithGoogleButton from '@/components/SignInWithGoogleButton';
import { login } from '@/lib/auth-actions';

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
                    <div className="bg-white text-white py-6 px-8 text-center relative overflow-hidden">
                        <div className="flex justify-center items-center">
                            <img src='logo.svg' width={150} alt="Logo" />
                        </div>
                    </div>

                    <div className="p-[30px] text-center">
                        <div className="mb-[20px] relative z-10">قم بادارة حجوزات ملعبك بكل سهولة</div>

                        {/* Compact User Instructions */}
                        <div className="mb-5 flex flex-col text-xs text-gray-600 py-2 px-3 rounded-md">
                            <span className="text-green-600 font-bold">ملعب جديد؟</span> سجل الدخول بجوجل لبدء التجربة المجانية  
                        </div>

                        {/* Make Google Button More Prominent */}
                        <div className="mb-5 transform scale-105">
                            <SignInWithGoogleButton loading={loading}/>
                        </div>


                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-gray-500">أو</span>
                            </div>
                        </div>

                        {/* Compact User Instructions */}
                        <div className="mb-5 flex flex-col text-xs text-gray-600 py-2 px-3 rounded-md">
                        <span className="text-blue-600 font-bold">مشرف في ملعب؟</span> استخدم البريد وكلمة المرور من مالك الملعب

                        </div>

                        <form className='text-right' action="">
                            <div className="mb-[20px]">
                                <label htmlFor="email" className="block mb-[8px] font-medium text-[#444]">البريد الإلكتروني</label>
                                <input
                                    type="email"
                                    id="email"
                                    name='email'
                                    placeholder="أدخل بريدك الإلكتروني"
                                    required
                                    className="w-full p-[15px] border-2 border-[#eee] rounded-[10px] text-base font-[Tajawal] transition-all duration-300 focus:border-[#1db954] focus:shadow-[0_0_0_3px_rgba(29,185,84,0.2)] focus:outline-none"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>

                            <div className="mb-[20px]">
                                <label htmlFor="password" className="block mb-[8px] font-medium text-[#444]">كلمة المرور</label>
                                <input
                                    type="password"
                                    id="password"
                                    name='password'
                                    placeholder="أدخل كلمة المرور"
                                    required
                                    className="w-full p-[15px] border-2 border-[#eee] rounded-[10px] text-base font-[Tajawal] transition-all duration-300 focus:border-[#1db954] focus:shadow-[0_0_0_3px_rgba(29,185,84,0.2)] focus:outline-none"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>

                            <div className="flex items-center justify-between mb-[20px]">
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
                                formAction={login}
                                className="w-full bg-[#1db954] text-white py-[15px] px-[30px] rounded-[10px] font-medium text-base transition-all duration-300 hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                            >
                                {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignInPage;