import type { Metadata } from "next";
import { Geist, Geist_Mono, Tajawal } from "next/font/google";
import {AuthProvider} from '../context/AuthContext'
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Script from 'next/script';

//import { Sidebar } from "react-feather";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  weight: ['200', '300', '400', '500', '700', '800', '900'],
  subsets: ['arabic', 'latin']
});
export const metadata: Metadata = {
  title: "سجل الآن في نظام حجز الملاعب الذكي",
  description: "ادارة حجوزات الملاعب بشكل تلقائي باستخدام الذكاء الاصطناعي",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Google Tag Manager */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-NYJVV8E0Q4"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-NYJVV8E0Q4');
          `}
        </Script>
      </head>
      <AuthProvider>
        <body
          className={`${tajawal.variable}  antialiased`}
        >
          
          {children}
        </body>
      </AuthProvider>
    </html>
  );
}




  
  