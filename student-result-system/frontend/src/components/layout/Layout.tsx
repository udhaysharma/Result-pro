import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { useAuth } from '../../contexts/AuthContext';
import {
  FaTachometerAlt,
  FaUsers,
  FaClipboardList,
  FaChartBar,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaBars,
  FaTimes,
} from 'react-icons/fa';
import { cn } from '../../utils/helpers';
import { Button } from '../ui';

const navItems = [
  { path: '/', label: 'Dashboard', icon: FaTachometerAlt, roles: ['admin', 'faculty', 'student'] },
  { path: '/students', label: 'Students', icon: FaUsers, roles: ['admin', 'faculty'] },
  { path: '/results', label: 'Results', icon: FaClipboardList, roles: ['admin', 'faculty', 'student'] },
  { path: '/analytics', label: 'Analytics', icon: FaChartBar, roles: ['admin', 'faculty'] },
];

export const Layout: React.FC = () => {
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filteredNavItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  return (
    <div className="min-h-screen bg-navy font-sans">
      <Navbar />

      <div className="pt-16 min-h-[calc(100vh-4rem)]">
        <div className="flex">
          {/* Mobile sidebar overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* Sidebar */}
          <aside
            className={cn(
              'fixed lg:static inset-y-0 left-0 z-50 w-64 bg-navy-mid border-r border-white/5',
              'transform transition-transform duration-300 ease-in-out',
              'lg:translate-x-0',
              sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            )}
            aria-label="Sidebar navigation"
          >
            <nav className="p-4 space-y-1" role="navigation" aria-label="Main navigation">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-gold/10 text-gold border border-gold/20'
                        : 'text-white/70 hover:text-white hover:bg-white/5'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            {isAuthenticated && user && (
              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5">
                <div className="flex items-center gap-3 px-3 py-2">
                  <div className="w-9 h-9 rounded-lg bg-gold/20 flex items-center justify-center">
                    <FaUser className="text-gold" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{user.name}</p>
                    <p className="text-xs text-white/50 truncate capitalize">{user.role}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    leftIcon={<FaCog />}
                    onClick={() => { setSidebarOpen(false); }}
                  >
                    Settings
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="flex-1"
                    leftIcon={<FaSignOutAlt />}
                    onClick={logout}
                  >
                    Logout
                  </Button>
                </div>
              </div>
            )}
          </aside>

          {/* Main content */}
          <main
            className="flex-1 lg:ml-0 p-4 lg:p-8 min-w-0"
            role="main"
            tabIndex={-1}
          >
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* Mobile menu button */}
      <button
        className="fixed bottom-6 right-6 lg:hidden z-50 p-3 bg-gold text-navy rounded-full shadow-lg hover:opacity-90 transition-opacity"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-expanded={sidebarOpen}
        aria-controls="sidebar"
        aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
      >
        {sidebarOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
      </button>
    </div>
  );
};