import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui';
import {
  FaGraduationCap,
  FaTachometerAlt,
  FaUsers,
  FaClipboardList,
  FaChartBar,
  FaSignOutAlt,
  FaUser,
  FaCog,
} from 'react-icons/fa';
import { cn } from '../../utils/helpers';

const navItems = [
  { path: '/', label: 'Dashboard', icon: FaTachometerAlt, roles: ['admin', 'faculty', 'student'] },
  { path: '/students', label: 'Students', icon: FaUsers, roles: ['admin', 'faculty'] },
  { path: '/results', label: 'Results', icon: FaClipboardList, roles: ['admin', 'faculty', 'student'] },
  { path: '/analytics', label: 'Analytics', icon: FaChartBar, roles: ['admin', 'faculty'] },
];

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();

  const filteredNavItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-navy-mid/95 backdrop-blur-md border-b border-gold/20 h-16">
      <div className="max-w-full mx-auto px-4 h-full">
        <div className="flex items-center justify-between h-full">
          <NavLink to="/" className="flex items-center gap-3" aria-label="ResultPro Home">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold to-gold-light flex items-center justify-center">
              <FaGraduationCap className="text-navy text-xl" />
            </div>
            <span className="font-serif font-bold text-xl text-white">
              Result<span className="text-gold">Pro</span>
            </span>
          </NavLink>

          <div className="hidden md:flex items-center gap-1">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-gold/10 text-gold border border-gold/20'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </NavLink>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated && user && (
              <div className="hidden sm:flex items-center gap-3">
                <NavLink
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <FaUser className="w-5 h-5" />
                  <span className="hidden md:inline">{user.name}</span>
                </NavLink>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<FaSignOutAlt />}
                  onClick={logout}
                >
                  Logout
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};