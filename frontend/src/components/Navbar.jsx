import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { Menu, X, Sprout } from 'lucide-react';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
  };

  const authLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/predict', label: 'Predict' },
    { to: '/history', label: 'History' },
    { to: '/compare', label: 'Compare' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/profile', label: 'Profile' },
  ];

  const guestLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/login', label: 'Login' },
    { to: '/register', label: 'Register' },
  ];

  const links = isAuthenticated ? authLinks : guestLinks;

  return (
    <nav className="bg-primary-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2 font-bold text-xl hover:text-primary-200">
            <Sprout className="w-7 h-7" />
            FarmProfit
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="px-3 py-2 rounded-md text-sm font-medium hover:bg-primary-600">{l.label}</Link>
            ))}
            {isAuthenticated && (
              <button onClick={handleLogout} className="ml-2 px-3 py-2 rounded-md text-sm font-medium bg-red-500 hover:bg-red-600">
                Logout
              </button>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-primary-800 pb-3 px-4">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-primary-600">{l.label}</Link>
          ))}
          {isAuthenticated && (
            <button onClick={handleLogout} className="w-full text-left mt-1 px-3 py-2 rounded-md text-sm font-medium bg-red-500 hover:bg-red-600">
              Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
