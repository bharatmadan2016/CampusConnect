import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  Bell,
  User,
  PlusCircle,
  Building,
  Home,
  Megaphone,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';

export const Navbar = () => {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const location = useLocation();

  // Compute clean breadcrumb from current path
  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentTitle = pathParts.length > 0
    ? pathParts[0].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Dashboard';

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 md:px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm/50">
      {/* Left side: Context / Breadcrumb / Hostel Badge */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
          <Link to="/" className="hover:text-indigo-600 transition-colors">
            Campus
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-bold text-slate-800">{currentTitle}</span>
        </div>

        {user?.hostel && (
          <span className="hidden sm:inline-flex items-center gap-1.5 ml-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <Home className="w-3 h-3 text-indigo-500" />
            <span>{user.hostel}</span>
            {user.block && <span>• {user.block}</span>}
            {user.roomNumber && <span>• Rm {user.roomNumber}</span>}
          </span>
        )}
      </div>

      {/* Right side: Quick Actions, Alerts, Profile */}
      <div className="flex items-center gap-3 md:gap-4">
        {user?.role === 'Student' && (
          <Link
            to="/issues/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-600/20 transition-all hover:-translate-y-0.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Report Issue</span>
          </Link>
        )}

        {['Warden', 'Admin'].includes(user?.role) && (
          <Link
            to="/announcements"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition-colors"
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Circulars</span>
          </Link>
        )}

        {/* Notifications Icon with count */}
        <Link
          to="/notifications"
          className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-extrabold flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* User Profile Pill */}
        <Link
          to="/profile"
          className="flex items-center gap-2.5 pl-3 border-l border-slate-200 hover:opacity-85 transition-opacity"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 border border-indigo-200 flex items-center justify-center text-white font-black text-xs shadow-sm">
            {user?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-bold text-slate-800 leading-tight">
              {user?.name || 'Account'}
            </div>
            <div className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">
              {user?.role || 'Guest'}
            </div>
          </div>
        </Link>
      </div>
    </header>
  );
};
