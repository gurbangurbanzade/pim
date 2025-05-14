'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';

import Container from '@/components/ui/container';
import Header from '@/components/layout/header';
import Sidebar from '@/components/layout/sidebar';

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [manualOverride, setManualOverride] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      const smallScreen = window.innerWidth < 992;
      setIsSmallScreen(smallScreen);
      setManualOverride(false);
      if (smallScreen) {
        setIsSidebarOpen(false);
      } else {
        const sidebarState = Cookies.get('sidebar:state');
        if (sidebarState !== undefined) {
          setIsSidebarOpen(sidebarState === 'true');
        }
      }
    };
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const toggleSidebar = () => {
    const newState = !isSidebarOpen;
    setIsSidebarOpen(newState);

    if (isSmallScreen) {
      setManualOverride(newState);
    }

    Cookies.set('sidebar:state', String(newState), { path: '/' });
  };

  const showSidebar = isSidebarOpen && (!isSmallScreen || manualOverride);

  return (
    <main id="content" className="w-full flex">
      {showSidebar && <Sidebar />}

      <div
        className={`flex flex-col flex-1 ${showSidebar ? 'pl-[240px]' : ''}`}>
        <Header
          toggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
          className={showSidebar ? 'pl-0' : ''}
        />
        <Container className="py-4 md:py-8">{children}</Container>
      </div>
    </main>
  );
}
