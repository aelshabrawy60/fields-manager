"use client"
// components/Sidebar.tsx
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Menu, ChevronRight, ChevronLeft, Table } from 'react-feather';
import { Home, Users, Settings, Calendar, FileText, HelpCircle } from 'react-feather';
import { usePathname } from 'next/navigation';
import { GrMoney, GrSchedule } from 'react-icons/gr';
import { RiAdminFill, RiAdminLine, RiBankCard2Fill, RiBankCard2Line, RiRobot2Fill, RiRobot2Line } from 'react-icons/ri';
import { BanknoteIcon, Crown, Share, SubscriptIcon, Table2Icon } from 'lucide-react';
import MessagesCounter from './MessagesCounter';
import { useAuth } from '@/context/AuthContext';
import SignInPage from '@/app/signin/page'
import Loading from '@/components/Loading'
import UnseenCount from './UnseenCount';

// Define types for menu items
export interface SidebarItem {
  title: string;
  path: string;
  icon?: React.ReactNode;
  badge?: string | number;
  children?: SidebarItem[];
}

interface SidebarProps {
  title?: string;
  defaultExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
  className?: string;
  activeItemClassName?: string;
  itemClassName?: string;
  logoClassName?: string;
}

// Define your sidebar items function that filters based on role
const getSidebarItems = (isAdmin: boolean): SidebarItem[] => {
  const allItems: SidebarItem[] = [
    { 
      title: 'الجداول',
      path: '/platform/tabels',
      icon: <Table2Icon size={20} />,
    },
    { 
      title: 'مشاركة الجداول',
      path: '/platform/shared_tables',
      icon: <Share size={20} />,
    },
    {
      title : 'الحجوزات المثبتة',
      path: '/platform/static_slots',
      icon: <GrSchedule size={20}/>
    },
    { 
      title: 'اللاعبين',
      path: '/platform/players',
      icon: <Users size={20} />,
      
    },
    { 
      title: 'الملاعب',
      path: '/platform/fields',
      icon: <Calendar size={20} />,
    },
    { 
      title: 'السجل',
      path: '/platform/records',
      icon: <FileText size={20} />,
      badge: '5',
    },
    // Show these items only if user is not an admin
    ...(isAdmin ? [] : [
      {
        title: "عمليات الدفع",
        path: '/platform/payments',
        icon: <GrMoney size={20}/>
      },
      {
        title: "الأعدادات",
        path: '/platform/clube_name',
        icon: <Settings size={20}/>,
        children: [
          {
            title: "عامة",
            path: '/platform/clube_name',
            icon: <Settings size={20}/>
          },
          {
            title: "بوابات الدفع",
            path: '/platform/gates',
            icon: <RiBankCard2Line size={20}/>
          },
          {
            title: "المشرفين",
            path: '/platform/admins',
            icon: <RiAdminLine/>
          }
        ]
      },
      {
        title: "الأشتراك",
        path: '/platform/subscription',
        icon: <Crown size={20}/>
      }
    ]),
    
  ];

  return allItems;
};

// Custom logo component
const logo = (
  <div className="bg-green-600 text-white p-2 rounded-md">
    <span className="font-bold">نظام</span>
  </div>
);

// Footer content
const footerContent = null

const Sidebar: React.FC<SidebarProps> = ({
  title = 'لوحة التحكم',
  defaultExpanded = true,
  onToggle,
  className = '',
  activeItemClassName = 'bg-green-50 text-green-600 border-r-4 border-[#1db954]',
  itemClassName = 'text-gray-700 hover:bg-gray-100',
  logoClassName = '',
}) => {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<{[key: string]: boolean}>({});
  const [mounted, setMounted] = useState(false);
  const { user, groupId, role, loading } = useAuth();
  
  // Get user role - assuming it's available in the user object
  const isAdmin = role == 'admin';
  
  // Get the filtered sidebar items based on user role
  const items = getSidebarItems(isAdmin);

  // Handle hydration mismatch by only rendering the full component after mounting
  useEffect(() => {
    setMounted(true);
  }, []);

  // Check if we're on mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setExpanded(false);
      } else {
        setExpanded(defaultExpanded);
      }
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, [defaultExpanded]);

  useEffect(()=>{
    console.log("role", role)
  }, [groupId])

  if(loading){
    return(
      <Loading/>
    )
  }
  if(!loading && !user){
    return <SignInPage/>
  }
  // Handle toggle sidebar
  const toggleSidebar = () => {
    const newExpandedState = !expanded;
    setExpanded(newExpandedState);
    
    if (onToggle) {
      onToggle(newExpandedState);
    }
    
    if (isMobile) {
      setMobileOpen(newExpandedState);
    }
  };

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileOpen(!mobileOpen);
    setExpanded(!mobileOpen);
    
    if (onToggle) {
      onToggle(!mobileOpen);
    }
  };

  // Close mobile sidebar when a navigation item is clicked
  const closeMobileSidebar = () => {
    if (isMobile) {
      setMobileOpen(false);
      setExpanded(false);
      
      if (onToggle) {
        onToggle(false);
      }
    }
  };

  // Toggle nested items
  const toggleNestedItem = (title: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
  };

  // Check if a path is active
  const isActiveLink = (path: string) => {
    if (!mounted || !pathname) return false;
    return pathname === path || (pathname.startsWith(`${path}/`) && path !== '/');
  };

  // Check if any child is active for parent highlighting
  const hasActiveChild = (item: SidebarItem): boolean => {
    if (item.children) {
      return item.children.some(child => isActiveLink(child.path) || hasActiveChild(child));
    }
    return false;
  };

  // Render sidebar items
  const renderItems = (items: SidebarItem[], level = 0) => {
    return items.map((item, index) => {
      const isActive = isActiveLink(item.path);
      const hasChildren = item.children && item.children.length > 0;
      const isExpanded = expandedItems[item.title];
      const childActive = hasActiveChild(item);
      
      return (
        <div key={index} className={`${level > 0 ? 'mr-4' : ''}`}>
          {hasChildren ? (
            <div className="flex flex-col">
              <button
                onClick={() => toggleNestedItem(item.title)}
                className={`flex items-center justify-between py-2.5 px-4 rounded-md my-1 transition-colors w-full ${
                  isActive || childActive ? activeItemClassName : itemClassName
                }`}
                aria-expanded={isExpanded}
              >
                <div className="flex items-center">
                  {item.icon && (
                    <div className={`${expanded ? 'ml-3' : 'mx-auto'} text-lg`}>
                      {item.icon}
                    </div>
                  )}
                  {(expanded || isMobile) && (
                    <span className="whitespace-nowrap">{item.title}</span>
                  )}
                </div>
                {(expanded || isMobile) && (
                  <ChevronLeft
                    size={16}
                    className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                  />
                )}
              </button>
              
              {isExpanded && (expanded || isMobile) && (
                <div className="mr-2 border-r pr-2 border-gray-200">
                  {renderItems(item.children!, level + 1)}
                </div>
              )}
            </div>
          ) : (
            <Link 
              href={item.path} 
              prefetch 
              onClick={closeMobileSidebar}
            >
              <div
                className={`flex items-center justify-between py-2.5 px-4 rounded-md my-1 transition-colors cursor-pointer ${
                  isActive ? activeItemClassName : itemClassName
                }`}
              >
                <div className="flex items-center">
                  {item.icon && (
                    <div className={`${expanded ? 'ml-3' : 'mx-auto'} text-lg`}>
                      {item.icon}
                    </div>
                  )}
                  {(expanded || isMobile) && (
                    <span className="whitespace-nowrap">{item.title}</span>
                  )}
                </div>
                {item.badge && (expanded || isMobile) && (
                  <UnseenCount groupId={groupId}/>
                )}
              </div>
            </Link>
          )}
        </div>
      );
    });
  };

  // Only render the full component after mounting to avoid hydration issues
  if (!mounted) {
    return (
      <aside 
        className={`h-screen bg-white fixed top-0 right-0 z-40 w-0 lg:w-20 ${className}`}
        dir="rtl"
      />
    );
  }

  return (
    <>
      {/* Mobile navbar */}
      {isMobile && (
        <nav className="fixed top-0 right-0 left-0 z-50 bg-white shadow-md h-12 flex items-center justify-between px-4 lg:hidden">
          {/* Menu button on right */}
          <div>
            <button
              onClick={toggleMobileMenu}
              className="p-2"
              aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
            >
              <Menu size={24} />
            </button>
          </div>
          
          
          <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'>
            <img src='/logo.svg' width={80}></img>
          </div>
        </nav>
      )}

      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 mt-12"
          onClick={toggleMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          h-screen bg-white fixed top-0 right-0 z-40 flex flex-col transition-all duration-300 overflow-hidden shadow-lg
          ${isMobile ? (mobileOpen ? 'w-64 top-12' : 'w-0') : expanded ? 'w-64' : 'w-20'}
          ${className}
        `}
        dir="rtl"
      >
        {/* Logo and toggle button (only show on desktop) */}
        {!isMobile && (
          <div className="flex items-center justify-between p-4 border-b">
            <div className={`flex items-center ${logoClassName}`}>
              {logo && <div className={`${expanded ? 'ml-3' : 'mx-auto'}`}>{logo}</div>}
              {expanded && <h1 className="text-xl font-bold">{title}</h1>}
            </div>

            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
              aria-label={expanded ? "تصغير القائمة" : "توسيع القائمة"}
            >
              {expanded ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
          </div>
        )}

        {/* Menu items container */}
        <div className="flex-1 overflow-y-auto py-4 px-3">
          {renderItems(items)}
        </div>

        {/* Footer */}
        {footerContent && (
          <div className={`border-t mb-10 md:mb-0 p-4 ${!expanded && !isMobile ? 'text-center' : ''}`}>
            {footerContent}
          </div>
        )}
      </aside>

      {/* Main content area - adds margin when sidebar is expanded and padding-top on mobile for the navbar */}
      <div 
        className={`transition-all duration-300 ${
          isMobile ? 'mr-0 pt-12' : expanded ? 'mr-64' : 'mr-20'
        }`}
      >
        {/* This is where your main content would go */}
      </div>
    </>
  );
};

export default Sidebar;