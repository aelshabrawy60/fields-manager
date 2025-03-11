import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {AuthProvider} from '../context/AuthContext'
import "./globals.css";
import Sidebar from "@/components/Sidebar";
//import { Sidebar } from "react-feather";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
      <AuthProvider>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased lg:mr-[260px]`}
        >
          <Sidebar
            title="نظام الملاعب"
          />
          {children}
        </body>
      </AuthProvider>
    </html>
  );
}




  
  