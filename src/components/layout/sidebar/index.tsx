'use client';

import { useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';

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
  }
];

export default function Sidebar() {
  const t = useTranslations('menu');
  const router = useRouter();
  const { locale } = useLanguage();
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const toggleMenu = (name: string) => {
    setOpenMenu(openMenu === name ? null : name);
  };

  const handleNavigation = (path: string) => {
    if (path !== '#') {
      router.push(path);
    }
  };

  return (
    <div className="fixed  min-w-[240px] bg-[#2b3a4a] text-[#8699ad] min-h-full">
      <div className="text-red-500 text-3xl font-bold p-4 pt-6">
        <div className="w-full h-[25px] relative overflow-hidden">
          <Image
            src={logo}
            alt="Machinarium Icon"
            className="min-w-[full]"
            fill={true}
          />
        </div>
      </div>

      <ul className="">
        {menuItems.map(item => {
          const isParentActive =
            item.children?.some(subItem => pathname === subItem.path) ||
            pathname === item.path;

          return (
            <li key={item.name}>
              <button
                onClick={() => {
                  if (item.children) {
                    toggleMenu(item.name);
                  } else {
                    handleNavigation(item.path);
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
              </button>

              {item.children && openMenu === item.name && (
                <ul className="ml-6 mt-1 space-y-1">
                  {item.children.map(subItem => (
                    <li key={subItem.name}>
                      <button
                        onClick={() => handleNavigation(subItem.path)}
                        className={cn(
                          'w-full text-start block ps-3 py-2 rounded-lg text-sm transition-all duration-300',
                          'hover:text-white',
                          pathname === subItem.path ? 'text-white' : ''
                        )}>
                        {t(subItem.name)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
