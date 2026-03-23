import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNavigation } from './BottomNavigation';

interface LayoutProps {
  children?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 mobile-safe-area">
      <main className="pb-20">
        {children || <Outlet />}
      </main>
      <BottomNavigation />
    </div>
  );
};
