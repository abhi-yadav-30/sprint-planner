import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  Briefcase,
  CalendarDays,
  Layers,
  BarChart3,
  Settings,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../../store/auth.store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { to: '/projects', label: 'Projects', icon: <Briefcase className="w-5 h-5" /> },
    { to: '/sprints', label: 'Sprint Planning', icon: <CalendarDays className="w-5 h-5" /> },
    { to: '/backlog', label: 'Backlog', icon: <Layers className="w-5 h-5" /> },
    { to: '/analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { to: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 z-30 flex flex-col glass-card border-r border-white/10 dark:border-surface-800/80 bg-white/40 dark:bg-surface-900/30 rounded-none shadow-2xl">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-gray-100 dark:border-surface-800/80">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl gradient-primary text-white shadow-md">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-sm tracking-tight bg-gradient-to-r from-primary-600 to-indigo-600 dark:from-primary-400 dark:to-indigo-400 bg-clip-text text-transparent">
            AI Sprint Planner
          </span>
          <span className="text-[10px] font-semibold text-primary-500 uppercase tracking-widest leading-none">
            Assistant v1.0
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-primary-500',
                isActive
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-surface-800/50 hover:text-gray-900 dark:hover:text-gray-100'
              )
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User Footer Profile */}
      {user && (
        <div className="p-4 border-t border-gray-100 dark:border-surface-800/80 bg-white/20 dark:bg-surface-950/10">
          <div className="flex items-center gap-3 px-2 py-2 mb-3">
            <Avatar name={user.name} size="md" />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                {user.name}
              </span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold tracking-wide truncate">
                {user.role.replace('_', ' ')}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl"
            leftIcon={<LogOut className="w-4 h-4" />}
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        </div>
      )}
    </aside>
  );
};
