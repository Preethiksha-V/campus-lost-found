import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Shield, 
  Search, 
  PlusCircle, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X, 
  CheckCircle2, 
  ChevronDown,
  LayoutDashboard,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setProfileDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo / VIT Branding */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-vit-navy flex items-center justify-center text-white shadow-md group-hover:bg-slate-800 transition-colors">
              <Shield className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base tracking-tight text-slate-900 group-hover:text-vit-blue transition-colors">
                  VIT Lost &amp; Found
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 tracking-wider">
                  CAMPUS
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-none">
                Recovery &amp; Privacy Portal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 text-sm font-medium">
            <Link
              to="/search"
              className={`px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5 ${
                isActive('/search') 
                  ? 'bg-slate-100 text-vit-blue font-semibold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Search Items</span>
            </Link>

            <Link
              to="/report-lost"
              className={`px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5 ${
                isActive('/report-lost') 
                  ? 'bg-rose-50 text-rose-700 font-semibold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Report Lost</span>
            </Link>

            <Link
              to="/report-found"
              className={`px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5 ${
                isActive('/report-found') 
                  ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Report Found</span>
            </Link>

            {isAuthenticated && (
              <Link
                to="/activity"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/activity') 
                    ? 'bg-slate-100 text-vit-blue font-semibold' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                My Activity
              </Link>
            )}

            {/* Staff / Admin Fast Jump */}
            {user?.role === 'SECURITY_STAFF' && (
              <Link
                to="/security"
                className={`px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5 ${
                  isActive('/security') 
                    ? 'bg-blue-100 text-blue-800 font-semibold' 
                    : 'text-blue-700 bg-blue-50 hover:bg-blue-100'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Security Desk</span>
              </Link>
            )}

            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5 ${
                  isActive('/admin') 
                    ? 'bg-purple-100 text-purple-800 font-semibold' 
                    : 'text-purple-700 bg-purple-50 hover:bg-purple-100'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Admin Console</span>
              </Link>
            )}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                {/* Notifications Dropdown */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    type="button"
                    className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg relative transition-colors"
                    aria-label="View notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Popover */}
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="flex items-center justify-between px-4 pb-2 border-b border-slate-100">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-semibold text-slate-800">Notifications</h4>
                          {unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-700 rounded-full">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-vit-blue hover:underline font-medium"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center text-xs text-slate-400">
                            No notifications right now
                          </div>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <div
                              key={n.id}
                              onClick={() => {
                                markAsRead(n.id);
                                if (n.link_url) navigate(n.link_url);
                              }}
                              className={`p-3 text-left hover:bg-slate-50 transition-colors cursor-pointer flex items-start space-x-3 ${
                                !n.is_read ? 'bg-blue-50/40' : ''
                              }`}
                            >
                              <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-blue-600 opacity-80" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-slate-900 truncate">
                                  {n.title}
                                </p>
                                <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                                  {n.message}
                                </p>
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                  {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &bull; {new Date(n.created_at).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="pt-2 px-4 border-t border-slate-100 text-center">
                        <Link
                          to="/activity?tab=claims"
                          onClick={() => setNotificationsOpen(false)}
                          className="text-xs font-medium text-slate-600 hover:text-vit-blue"
                        >
                          View all activity &rarr;
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    type="button"
                    className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-vit-navy text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                      {user.full_name?.charAt(0) || 'U'}
                    </div>
                    <div className="hidden lg:block text-left pr-1">
                      <p className="text-xs font-semibold text-slate-800 truncate max-w-[120px]">
                        {user.full_name}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium leading-none">
                        {user.role}
                      </p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in duration-150">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900">{user.full_name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">{user.email}</p>
                        <div className="mt-1 flex items-center space-x-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700">
                            {user.role}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {user.vit_id}
                          </span>
                        </div>
                      </div>

                      <div className="py-1">
                        <Link
                          to="/dashboard"
                          className="flex items-center px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <LayoutDashboard className="w-4 h-4 mr-2 text-slate-400" />
                          My Dashboard
                        </Link>
                        <Link
                          to="/activity"
                          className="flex items-center px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2 text-slate-400" />
                          Track Reports &amp; Claims
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={handleLogout}
                          type="button"
                          className="w-full flex items-center px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Log Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 rounded-lg transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-xs !py-2 !px-3.5"
                >
                  VIT Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              className="md:hidden p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          <Link
            to="/search"
            className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Search className="w-4 h-4 mr-2 text-slate-400" />
            Search Items
          </Link>
          <Link
            to="/report-lost"
            className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-rose-700 bg-rose-50/50"
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 mr-2" />
            Report Lost Item
          </Link>
          <Link
            to="/report-found"
            className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-emerald-700 bg-emerald-50/50"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
            Report Found Item
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <LayoutDashboard className="w-4 h-4 mr-2 text-slate-400" />
                Dashboard
              </Link>
              <Link
                to="/activity"
                className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <CheckCircle2 className="w-4 h-4 mr-2 text-slate-400" />
                My Activity
              </Link>
              {user?.role === 'SECURITY_STAFF' && (
                <Link
                  to="/security"
                  className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-blue-700 bg-blue-50"
                >
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  Security Desk
                </Link>
              )}
              {user?.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-purple-700 bg-purple-50"
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  Admin Console
                </Link>
              )}
              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Log Out ({user.full_name})
                </button>
              </div>
            </>
          ) : (
            <div className="pt-3 border-t border-slate-100 flex flex-col space-y-2">
              <Link to="/login" className="btn-secondary w-full text-center">
                Log In
              </Link>
              <Link to="/register" className="btn-primary w-full text-center">
                Create Account with VIT Email
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
