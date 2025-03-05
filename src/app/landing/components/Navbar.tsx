"use client"
// components/Navbar.tsx
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Add scroll effect to navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-gray-900/90 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo/Brand */}
          <div className="flex-shrink-0 flex items-center">
            <img src='logo.svg' className='w-20'></img>
          </div>

          {/* Desktop navigation */}
          <div className="hidden md:block">
            <div className="flex items-center gap-8">
              <Link href="#features" className="text-gray-300 hover:text-white transition-colors">
                المميزات
              </Link>
              <Link href="#how-it-works" className="text-gray-300 hover:text-white transition-colors">
                كيف يعمل
              </Link>
              <Link href="#integrations" className="text-gray-300 hover:text-white transition-colors">
                التكامل
              </Link>
              <Link href="#contact" className="text-gray-300 hover:text-white transition-colors">
                تواصل معنا
              </Link>
              <Link 
                href="/register" 
                className="bg-gradient-to-r from-green-500 to-green-800 text-white font-medium py-2 px-5 rounded-full hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 transform hover:-translate-y-1"
              >
                سجل الآن
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 focus:outline-none"
              aria-expanded="false"
            >
              <span className="sr-only">فتح القائمة الرئيسية</span>
              {!isOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu, show/hide based on menu state */}
      <div className={`md:hidden ${isOpen ? 'block' : 'hidden'}`}>
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-900/90 backdrop-blur-md">
          <Link href="#features" className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800">
            المميزات
          </Link>
          <Link href="#how-it-works" className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800">
            كيف يعمل
          </Link>
          <Link href="#integrations" className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800">
            التكامل
          </Link>
          <Link href="#contact" className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800">
            تواصل معنا
          </Link>
          <Link 
            href="/register" 
            className="block w-full text-center bg-gradient-to-r from-green-500 to-green-800 text-white font-medium py-2 px-5 rounded-full mt-4"
          >
            سجل الآن
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;