"use client"
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

const RegisterPage = () => {
    const [fieldName, setFieldName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [email, setEmail] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setErrorMessage('');
        setLoading(true);

        const { error } = await supabase
            .from('Owners')
            .insert({
                field_name: fieldName,
                phone: phoneNumber,
                email: email,
            });

        if (error) {
            console.error("Supabase error:", error);
            setErrorMessage('فشل التسجيل. يرجى المحاولة مرة أخرى.');
        } else {
            router.push('/register/success');
        }
    };

    return (
        <div dir="rtl" lang="ar">
            <div className="min-h-screen bg-gradient-to-br from-[#134e5e] to-[#1db954] py-5 flex justify-center items-center font-[Tajawal]">
                <div className="bg-white/95 rounded-2xl w-[95%] max-w-[550px] shadow-xl overflow-hidden relative">
                    <div className="bg-gradient-to-l from-[#1db954] to-[#134e5e] text-white py-6 px-8 text-center relative overflow-hidden">
                        <div className="absolute inset-0 "></div>
                        <h1 className="text-[1.9rem] mb-[10px] font-bold relative z-10">سجل الآن في نظام حجز الملاعب الذكي</h1>
                        <div className="inline-block bg-[#ff9f43] text-white py-2 px-4 rounded-full font-medium text-base shadow-md mt-[10px] scale-animation">
                            تجربة مجانية لمدة 14 يوم!
                        </div>
                    </div>

                    <div className="p-[30px] text-center">
                        <div className="flex justify-center mb-[25px] items-center">
                            <img src='logo.svg' width={150}></img>
                        </div>

                        <div className="mb-[30px] leading-[1.7] text-[#555] text-[1.05rem]">
                            انضم إلى قائمة الانتظار للحصول على نظام الذكاء الاصطناعي المتطور  Sync الذي يقوم بأتمتة عملية حجز الملاعب والرد على العملاء تلقائيًا على مدار الساعة. ستحصل على فترة تجريبية كاملة لمدة 14 يومًا لاختبار جميع مميزات النظام!
                        </div>

                        <div className="flex flex-wrap justify-between mb-[25px]">
                            <div className="flex items-center mb-[15px] w-[48%]">
                                <div className="ml-[10px] text-[#1db954] text-[1.2rem] bg-[rgba(29,185,84,0.1)] w-[30px] h-[30px] flex items-center justify-center rounded-full">✓</div>
                                <div>توفير الوقت والجهد</div>
                            </div>
                            <div className="flex items-center mb-[15px] w-[48%]">
                                <div className="ml-[10px] text-[#1db954] text-[1.2rem] bg-[rgba(29,185,84,0.1)] w-[30px] h-[30px] flex items-center justify-center rounded-full">✓</div>
                                <div>زيادة الحجوزات</div>
                            </div>
                            <div className="flex items-center mb-[15px] w-[48%]">
                                <div className="ml-[10px] text-[#1db954] text-[1.2rem] bg-[rgba(29,185,84,0.1)] w-[30px] h-[30px] flex items-center justify-center rounded-full">✓</div>
                                <div>رد فوري على العملاء</div>
                            </div>
                            <div className="flex items-center mb-[15px] w-[48%]">
                                <div className="ml-[10px] text-[#1db954] text-[1.2rem] bg-[rgba(29,185,84,0.1)] w-[30px] h-[30px] flex items-center justify-center rounded-full">✓</div>
                                <div>انشاء وتحديث الجداول تلقائيًا</div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className='text-right'>
                            <div className="mb-[20px]">
                                <label htmlFor="fieldName" className="block mb-[8px] font-medium text-[#444]">اسم الملعب</label>
                                <input
                                    type="text"
                                    id="fieldName"
                                    placeholder="أدخل اسم الملعب الخاص بك"
                                    required
                                    value={fieldName}
                                    onChange={(e) => setFieldName(e.target.value)}
                                    className="w-full p-[15px] border-2 border-[#eee] rounded-[10px] text-base font-[Tajawal] transition-all duration-300 focus:border-[#1db954] focus:shadow-[0_0_0_3px_rgba(29,185,84,0.2)] focus:outline-none"
                                />
                            </div>

                            <div className="mb-[20px]">
                                <label htmlFor="phoneNumber" className="block mb-[8px] font-medium text-[#444]">رقم الهاتف</label>
                                <input
                                    type="tel"
                                    id="phoneNumber"
                                    required
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    className="w-full p-[15px] border-2 border-[#eee] rounded-[10px] text-base font-[Tajawal] transition-all duration-300 focus:border-[#1db954] focus:shadow-[0_0_0_3px_rgba(29,185,84,0.2)] focus:outline-none"
                                />
                            </div>

                            <button 
                                type="submit" 
                                className="w-full bg-gradient-to-l from-[#1db954] to-[#134e5e] text-white border-none p-[16px] rounded-[10px] cursor-pointer text-[1.1rem] font-bold transition-all duration-300 mt-[10px] font-[Tajawal] relative overflow-hidden hover:translate-y-[-2px] hover:shadow-[0_7px_15px_rgba(19,78,94,0.3)] active:translate-y-0"
                                disabled={loading}
                            >
                                {loading ? 'جاري...' : 'تسجيل'}
                            </button>
                        </form>
                        
                        {errorMessage && !loading && <div className="text-red-500 text-center mt-[10px]">{errorMessage}</div>}
                        
                        <div className="text-center mt-[25px] text-[#777] text-[0.9rem]">
                            سنتواصل معك قريبًا لتفعيل حسابك وبدء فترتك التجريبية المجانية لمدة 14 يومًا
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                :root {
                    --primary-color: #1db954;
                    --secondary-color: #134e5e;
                    --accent-color: #ff9f43;
                    --text-color: #333;
                    --light-color: #fff;
                    --shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                }

                * {
                    box-sizing: border-box;
                    margin: 0;
                    padding: 0;
                }

                @keyframes pulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                    100% { transform: scale(1); }
                }

                .scale-animation {
                    animation: pulse 2s infinite;
                }

                @media (max-width: 600px) {
                    .benefit-item {
                        width: 100% !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default RegisterPage;
