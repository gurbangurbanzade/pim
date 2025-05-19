'use client';

import dynamic from 'next/dynamic';
import { LayoutPanelLeft, Menu, PanelLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import LanguageSwitcher from '@/components/shared/language-switcher';

import Rightbar from '../rightbar';

const UserNav = dynamic(() => import('../user-nav'), {
  ssr: false
});

interface IProps {
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
  className?: string;
}

const Header = ({ toggleSidebar, isSidebarOpen, className = '' }: IProps) => {
  const t = useTranslations('dashboard');

  return (
    <header
      className={`flex h-16 shrink-0 items-center border-b-2 border-b-muted justify-between gap-2 transition-all duration-300 ease-in-out px-4 bg-card ${className}`}>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleSidebar}
          className="p-2 ms-2 rounded-lg hover:bg-gray-100 transition-colors">
          <PanelLeft size={20} />
        </button>
      </div>
      <div className="pe-12 flex flex-row items-center gap-x-2">
        <LanguageSwitcher />
        <UserNav />
        <Rightbar />
      </div>
    </header>
  );
};

export default Header;
