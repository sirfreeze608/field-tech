import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { 
  Home, 
  ClipboardList, 
  Map, 
  MessageSquare, 
  User
} from 'lucide-react';

const navigationItems = [
  {
    name: 'Home',
    href: '/',
    icon: Home,
  },
  {
    name: 'Tickets',
    href: '/tickets',
    icon: ClipboardList,
  },
  {
    name: 'Map',
    href: '/map',
    icon: Map,
  },
  {
    name: 'Chat',
    href: '/chat',
    icon: MessageSquare,
  },
  {
    name: 'Profile',
    href: '/profile',
    icon: User,
  },
];

export const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 mobile-safe-area">
      <div className="flex justify-around items-center h-16">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.href;
          
          return (
            <Link
              key={item.name}
              to={item.href}
              className={`
                flex flex-col items-center justify-center 
                touch-target no-select
                transition-colors duration-200
                ${isActive 
                  ? 'text-primary-600' 
                  : 'text-gray-400 hover:text-gray-600'
                }
              `}
            >
              <Icon 
                size={20} 
                className={isActive ? 'text-primary-600' : 'text-gray-400'}
              />
              <span className="text-xs mt-1 font-medium">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
