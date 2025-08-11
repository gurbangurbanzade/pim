'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';
import CatalogAndBrandManagementIcon from '@/components/icons/catalog-and-brand-management-icon';
import DashboardIcon from '@/components/icons/dashboard-icon';
import DotIcon from '@/components/icons/dot-icon';
import MediasIcon from '@/components/icons/medias-icon';
import PriceListsIcon from '@/components/icons/price-lists-icon';
import ProductManagementIcon from '@/components/icons/product-management-icon';
import SettingsIcon from '@/components/icons/settings-icon';
import ToolsIcon from '@/components/icons/tools-icon';
import UserManagementIcon from '@/components/icons/user-management-icon';

import logo from '/public/images/icons/logo.png';

interface IMenuItems {
  name: string;
  path: string;
  icon: React.ReactNode;
  children?: Omit<IMenuItems, 'icon'>[];
}

const menuItems: IMenuItems[] = [
  {
    name: 'dashboard',
    path: '/',
    icon: <DashboardIcon />
  },
  {
    name: 'productManagement',
    path: '#',
    icon: <ProductManagementIcon />,
    children: [
      {
        name: 'products',
        path: '/products'
      },
      {
        name: 'productFamilies',
        path: '/product-families'
      },
      {
        name: 'attributeGroups',
        path: '/attribute-groups'
      },
      {
        name: 'attributes',
        path: '/attributes'
      }
    ]
  },
  {
    name: 'priceLists',
    path: '/price-lists',
    icon: <PriceListsIcon />
  },
  {
    name: 'catalogAndBrandManagement',
    path: '#',
    icon: <CatalogAndBrandManagementIcon />,
    children: [
      {
        name: 'catalogs',
        path: '/catalogs'
      },
      {
        name: 'brands',
        path: '/brands'
      }
    ]
  },
  {
    name: 'media',
    path: '#',
    icon: <MediasIcon />,
    children: [
      {
        name: 'medias',
        path: '/medias'
      },
      {
        name: 'exports',
        path: '/exports'
      }
    ]
  },
  {
    name: 'userManagement',
    path: '#',
    icon: <UserManagementIcon />,
    children: [
      {
        name: 'users',
        path: '/users'
      },
      {
        name: 'roles',
        path: '/roles'
      }
    ]
  },
  {
    name: 'tools',
    path: '#',
    icon: <ToolsIcon />,
    children: [
      {
        name: 'permissions',
        path: '/permissions'
      }
    ]
  },
  {
    name: 'settings',
    path: '#',
    icon: <SettingsIcon />,
    children: [
      {
        name: 'languageSettings',
        path: '/languages'
      }
    ]
  },
  {
    name: 'merchants',
    path: '/merchants',
    icon: <UserManagementIcon />
  }
];

export default function Sidebar() {
  const t = useTranslations('menu');
  const pathname = usePathname();

  const defaultOpenMenu = useMemo(() => {
    return menuItems.find(
      item =>
        item.children?.some(
          subItem =>
            pathname === subItem.path || pathname.startsWith(subItem.path + '/')
        ) ||
        pathname === item.path ||
        pathname.startsWith(item.path + '/')
    )?.name;
  }, [pathname]);

  const [openMenu, setOpenMenu] = useState<string | null>(
    defaultOpenMenu || null
  );

  const toggleMenu = (name: string) => {
    setOpenMenu(openMenu === name ? null : name);
  };

  return (
    <div className="fixed min-w-[240px] bg-[#2b3a4a] text-[#8699ad] min-h-full  max-h-screen overflow-y-auto z-10">
      <Link href="/" className="p-4 pt-6 block">
        <div className="w-full flex items-center gap-x-4">
          <Image
            src={logo}
            alt="Machinarium Icon"
            className="overflow-visible"
            width={46}
            height={42}
          />
          <p className="text-xs text-[#C2DA64]">
            {t('manage-with-machinarium')}
          </p>
        </div>
      </Link>

      <ul>
        {menuItems.map(item => {
          const isParentActive =
            item.children?.some(
              subItem =>
                pathname === subItem.path ||
                pathname.startsWith(subItem.path + '/')
            ) ||
            pathname === item.path ||
            pathname.startsWith(item.path + '/');

          return (
            <li key={item.name}>
              <Link
                href={item.path}
                onClick={e => {
                  if (item.children) {
                    toggleMenu(item.name);
                    e.preventDefault();
                  }
                }}
                className={cn(
                  'w-full text-xs flex items-center justify-between px-4 py-3 transition-all duration-300 text-steelMuted stroke-steelMuted hover:text-white hover:stroke-white font-medium',
                  isParentActive && 'text-white stroke-white'
                )}>
                <div className="flex items-center gap-x-3.5">
                  <div className="w-5">{item.icon}</div>
                  <span className="block max-w-[160px] text-left">
                    {t(item.name)}
                  </span>
                </div>
                {item.children &&
                  (openMenu === item.name ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  ))}
              </Link>

              {item.children && openMenu === item.name && (
                <ul className="ml-6 mt-1 space-y-1">
                  {item.children.map(subItem => {
                    const isActive =
                      pathname === subItem.path ||
                      pathname.startsWith(subItem.path + '/');

                    return (
                      <li key={subItem.name}>
                        <Link
                          href={subItem.path}
                          className={cn(
                            'w-full text-start ps-8 py-2 rounded-lg text-xs transition-all duration-300 flex items-center gap-x-[7.75px] hover:text-white hover:fill-white',
                            isActive
                              ? 'text-white fill-white '
                              : 'fill-steelMuted'
                          )}>
                          <DotIcon />
                          {t(subItem.name)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
