'use client';

import { useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';

import logo from '/public/machinarium-logo-white.png';

interface IMenuItems {
  name: {
    tr: string;
    en: string;
    de: string;
  };
  path: string;
  children?: IMenuItems[];
}

const menuItems: IMenuItems[] = [
  {
    name: {
      tr: 'Dashboard',
      en: 'Dashboard',
      de: 'Armaturenbrett'
    },
    path: '/'
  },
  {
    name: {
      en: 'Product Management',
      tr: 'Ürün Yönetimi',
      de: 'Produktverwaltung'
    },
    path: '#',
    children: [
      {
        name: {
          tr: 'Ürünler',
          en: 'Products',
          de: 'Produkte'
        },
        path: '/products'
      },
      {
        name: {
          tr: 'Ürün Aileleri',
          en: 'Product Families',
          de: 'Produktfamilien'
        },
        path: '/product-families'
      },
      {
        name: {
          tr: 'Nitelik Grupları',
          en: 'Attribute Groups',
          de: 'Attributgruppen'
        },
        path: '/attribute-groups'
      },
      {
        name: {
          tr: 'Nitelikler',
          en: 'Attributes',
          de: 'Attribute'
        },
        path: '/attributes'
      }
    ]
  },

  {
    name: {
      tr: 'Fiyat Listeleri',
      en: 'Price Lists',
      de: 'Preisliste'
    },
    path: '/price-lists'
  },
  {
    name: {
      en: 'Catalog and Brand Management',
      tr: 'Katalog ve Marka Yönetimi',
      de: 'Katalog- und Markenverwaltung'
    },
    path: '#',
    children: [
      {
        name: {
          tr: 'Kataloglar',
          en: 'Catalogs',
          de: 'Kataloge'
        },
        path: '/catalogs'
      },
      {
        name: {
          tr: 'Marka',
          en: 'Brands',
          de: 'Marken'
        },
        path: '/brands'
      }
    ]
  },
  {
    name: {
      tr: 'Medya',
      en: 'Media',
      de: 'Medien'
    },
    path: '/medias'
  },
  {
    name: {
      en: 'User Management',
      tr: 'Kullanıcı Yönetimi',
      de: 'Benutzerverwaltung'
    },
    path: '#',
    children: [
      {
        name: {
          tr: 'Kullanıcılar',
          en: 'Users',
          de: 'Benutzer'
        },
        path: '/users'
      },
      {
        name: {
          tr: 'Roller',
          en: 'Roles',
          de: 'Rollen'
        },
        path: '/roles'
      }
    ]
  },

  {
    name: {
      en: 'Settings',
      tr: 'Ayarlar',
      de: 'Einstellungen'
    },
    path: '#',
    children: [
      {
        name: {
          tr: 'Dil Ayarları',
          en: 'Language Settings',
          de: 'Spracheinstellungen'
        },
        path: '/language-settings'
      }
    ]
  },

  {
    name: {
      en: 'Tools',
      tr: 'Araçlar',
      de: 'Werkzeuge'
    },
    path: '#',
    children: [
      {
        name: {
          tr: 'İzinler',
          en: 'Permissions',
          de: 'Berechtigungen'
        },
        path: '/permissions'
      }
    ]
  }
];

export default function Sidebar() {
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
            <li key={item.name[locale]}>
              <button
                onClick={() => {
                  if (item.children) {
                    toggleMenu(item.name[locale]);
                  } else {
                    handleNavigation(item.path);
                  }
                }}
                className={cn(
                  'w-full text-[14px] flex items-center justify-between px-4 py-3 transition-all duration-300',
                  'hover:text-white',
                  isParentActive ? 'bg-[#263442] text-white' : ''
                )}>
                <span>{item.name[locale]}</span>
                {item.children &&
                  (openMenu === item.name[locale] ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  ))}
              </button>

              {item.children && openMenu === item.name[locale] && (
                <ul className="ml-6 mt-1 space-y-1">
                  {item.children.map(subItem => (
                    <li key={subItem.name[locale]}>
                      <button
                        onClick={() => handleNavigation(subItem.path)}
                        className={cn(
                          'w-full text-start block ps-3 py-2 rounded-lg text-sm transition-all duration-300',
                          'hover:text-white',
                          pathname === subItem.path ? 'text-white' : ''
                        )}>
                        {subItem.name[locale]}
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
