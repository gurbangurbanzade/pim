'use client';

import dynamic from 'next/dynamic';
import { PanelLeft } from 'lucide-react';

import LanguageSwitcher from '@/components/shared/language-switcher';

import Rightbar from '../rightbar';

const UserNav = dynamic(() => import('../user-nav'), {
  ssr: false
});

interface IProps {
  toggleSidebar: () => void;
  className?: string;
}

const Header = ({ toggleSidebar, className = '' }: IProps) => {
  return (
    <header
      className={`flex pt-[16px] pb-[39px] shrink-0 items-center  justify-between gap-2 transition-all duration-300 ease-in-out px-4 bg-card ${className}`}>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleSidebar}
          className="p-2 ms-2 rounded-lg hover:bg-gray-100 transition-colors">
          <PanelLeft size={20} />
        </button>
      </div>
      <div className=" flex flex-row items-center gap-[16px]">
        <LanguageSwitcher />
        <UserNav />
        <Rightbar />
      </div>
    </header>
  );
};

export default Header;
