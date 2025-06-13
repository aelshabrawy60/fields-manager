import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {AuthProvider} from '../../context/AuthContext'
import "../globals.css"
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
  title: "نظام sync لإدارة الحجوزات",
  description: "نظام ادارة حجوزات الملاعب باسهل طريقة",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <AuthProvider>
          <Sidebar
            title="نظام الملاعب"
          />
          <div className="lg:mr-[260px]">
            {children}
          </div>
          
      </AuthProvider>
  );
}