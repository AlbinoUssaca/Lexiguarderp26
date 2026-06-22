'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Menu, Bell, Search, ChevronDown, Building2 } from 'lucide-react';

interface TopbarProps {
  onMenuClick: () => void;
  companyName?: string;
}

export function Topbar({ onMenuClick, companyName }: TopbarProps) {
  const { data: session } = useSession();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center px-4 sm:px-6 gap-4 sticky top-0 z-30">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-gray-500 hover:text-gray-700"
      >
        <Menu className="w-6 h-6" />
      </button>

      {companyName && (
        <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
          <Building2 className="w-4 h-4" />
          <span className="font-medium text-gray-900">{companyName}</span>
        </div>
      )}

      <div className="flex-1" />

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2 w-56">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Pesquisar..."
            className="bg-transparent text-sm text-gray-600 placeholder:text-gray-400 focus:outline-none w-full"
          />
        </div>

        {/* Notifications */}
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="w-9 h-9 bg-[#1E3A5F] rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">
              {session?.user?.name?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <span className="hidden sm:block text-sm font-medium text-gray-700">
            {session?.user?.name?.split(' ')[0]}
          </span>
          <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
        </div>
      </div>
    </header>
  );
}
