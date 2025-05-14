'use client';

import { use, useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  getCookieByNameClientSide,
  getCookieByNameServerSide
} from '@/helper/auth-helper';
import { Menu, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const Rightbar = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    const data = getCookieByNameClientSide('projects');
    setProjects(JSON.parse(data || '[]'));
  }, []);

  const data = [
    {
      title: 'Sipariş Yönetimi',
      url: 'https://cms-panel.machinarium.dev/',
      icon: '/images/static/choose-project/SiparisYonetimi.png'
    },
    {
      title: 'Ürün Yönetimi',
      url: 'https://pim-panel.machinarium.dev/',
      icon: '/images/static/choose-project/UrunYonetimi.png'
    },
    {
      title: 'İçerik Yönetimi',
      url: 'https://panel.machinarium.dev/',
      icon: '/images/static/choose-project/IcerikYonetimi.png'
    }
  ];
  const handleCardClick = async (panelName: string, hasAccess?: boolean) => {
    // Only proceed if hasAccess is not true
    if (!hasAccess) return;

    router.push(`https://${panelName}.machinarium.dev`);
  };
  return (
    <div className="relative w-full h-full">
      {/* Toggle Button */}
      <Button
        size={'sm'}
        className="fixed top-4 right-5 z-50"
        onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </Button>
      <div
        className={` fixed top-0 right-[280px] h-screen w-full  z-30 ${
          isOpen ? 'block' : 'hidden'
        }`}
        onClick={() => setIsOpen(false)}>
        {/* Sidebar */}
        <aside
          className={cn(
            'fixed top-0 right-0 h-screen w-[280px] bg-white shadow-lg transition-transform z-90 ',
            isOpen ? 'translate-x-0' : 'translate-x-full'
          )}>
          <Card className="h-full flex flex-col p-0 pt-5 rounded-none">
            <h2 className="text-x font-bold mb-4 ps-[24px]  ">
              Lütfen ürün seçiniz
            </h2>

            <nav className="flex flex-col gap-[42px] overflow-y-auto border-t-[1px] border-[#c7c8cb] p-4 px-[24px]  ">
              {projects &&
                projects.map((item: any, index) => (
                  <div key={index}>
                    <h3 className="text-[15px] font-bold leading-[18px] pb-[14px]">
                      {item.name}
                    </h3>
                    <Card
                      className={`p-0 border-[2px] border-[#7A6FBE] hover:shadow-lg relative overflow-hidden ${
                        !item.hasAccess ? '' : 'cursor-pointer'
                      }`}
                      onClick={() =>
                        handleCardClick(item.slug, item.hasAccess)
                      }>
                      <CardContent className="p-0 w-[233px] h-[175px] relative">
                        <Image
                          src={item?.image || data[index]?.icon || ''}
                          alt={item.name}
                          style={{
                            objectFit: 'cover',
                            objectPosition: 'center'
                          }}
                          fill={true}
                        />
                        {!item.hasAccess && (
                          <div className="absolute inset-0 bg-gray-500 bg-opacity-60 flex items-center justify-center">
                            {/* <span className="text-white font-bold">Erişim Yok</span> */}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                ))}
            </nav>
          </Card>
        </aside>
      </div>
    </div>
  );
};

export default Rightbar;
