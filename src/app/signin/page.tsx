"use client";
import React, { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SignInWithGoogleButton from '@/components/SignInWithGoogleButton';
import { login } from '@/lib/auth-actions';

const SignInPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    // Handle form submission manually
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        
        // Create FormData manually
        const formData = new FormData();
        formData.append('email', email);
        formData.append('password', password);
        
        try {
            // Since the login function redirects on success, 
            // we won't continue executing this code after a successful login
            await login(formData);
            
            // If we reach this point, it means no redirect happened,
            // which could be considered an error case
            // We'll set a timeout to prevent the error message from appearing
            // for successful logins where the redirect is just taking a moment
        } catch (error) {
            // This will only catch client-side errors
            console.error("Login error:", error);
            setLoading(false);
            setErrorMessage("حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.");
        }
        
        // Note: We're not using finally here since we want to keep loading true
        // until redirect happens or timeout completes
    };

    const handleGoogleSignIn = () => {
        setLoading(true);
        // The loading state will remain true until redirect happens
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
                            <SignInWithGoogleButton loading={loading} onClick={handleGoogleSignIn} />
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

                        <form className='text-right' onSubmit={handleSubmit}>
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
                                    disabled={loading}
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
                                    disabled={loading}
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
                                className="w-full bg-[#1db954] text-white py-[15px] px-[30px] rounded-[10px] font-medium text-base transition-all duration-300 hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex justify-center items-center"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        جاري تسجيل الدخول...
                                    </>
                                ) : 'تسجيل الدخول'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignInPage;