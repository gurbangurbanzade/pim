'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

import logo from '/public/machinarium-logo-white.png';

interface IMenuItems {
  name: string;
  path: string;
  children?: IMenuItems[];
}

const menuItems: IMenuItems[] = [
  {
    name: 'dashboard',
    path: '/'
  },
  {
    name: 'productManagement',
    path: '#',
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
    path: '/price-lists'
  },
  {
    name: 'catalogAndBrandManagement',
    path: '#',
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
    name: 'medias',
    path: '/medias'
  },
  {
    name: 'userManagement',
    path: '#',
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
    name: 'settings',
    path: '#',
    children: [
      {
        name: 'languageSettings',
        path: '/language-settings'
      }
    ]
  },
  {
    name: 'tools',
    path: '#',
    children: [
      {
        name: 'permissions',
        path: '/permissions'
      }
    ]
  },

  {
    name: 'merchants',
    path: '/merchants'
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
    <div className="fixed min-w-[240px] bg-[#2b3a4a] text-[#8699ad] min-h-full">
      <Link href="/" className="p-4 pt-6 block">
        <div className="w-full h-[25px] relative overflow-hidden">
          <Image
            src={logo}
            alt="Machinarium Icon"
            className="w-full object-contain h-[25px]"
            fill
          />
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
                  'w-full text-[14px] flex items-center justify-between px-4 py-3 transition-all duration-300',
                  'hover:text-white',
                  isParentActive ? 'bg-[#263442] text-white' : ''
                )}>
                <span className="block max-w-[180px] text-left">
                  {t(item.name)}
                </span>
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
                            'w-full text-start block ps-3 py-2 rounded-lg text-sm transition-all duration-300',
                            'hover:text-white',
                            isActive ? 'text-white' : ''
                          )}>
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
