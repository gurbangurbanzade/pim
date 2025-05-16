'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  deleteClientCookie,
  getCookieByNameClientSide
} from '@/helper/auth-helper';
import { deleteCookie } from 'cookies-next';
import { LogOut } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

const getInitials = (name: string) => {
  const names = name?.split(' ') || ['John', 'Doe'];
  const initials = names.map(name => name.charAt(0).toUpperCase()).join('');
  return initials;
};

const UserNav = () => {
  const router = useRouter();

  const [user, setUser] = useState<{ name?: string; email?: string }>({});

  useEffect(() => {
    const data = getCookieByNameClientSide('user');
    setUser(JSON.parse(data || '{}'));
  }, []);

  const handleLogout = () => {
    deleteCookie('token', { path: '/' });
    deleteClientCookie('token');
    localStorage.removeItem('user');
    if (process.env.NODE_ENV === 'development') {
      router.push('/auth/login');
    } else {
      router.push('https://login.machinarium.dev/logout');
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarFallback>{getInitials(user?.name ?? '')}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user?.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Çıkış Yap</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserNav;
