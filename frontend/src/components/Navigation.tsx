import { Link, useRouterState } from '@tanstack/react-router';
import { Car, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const navLinks = [
    { to: '/', label: 'Browse Cars' },
    { to: '/bookings', label: 'My Bookings' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-surface-2 border-b border-border backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-amber flex items-center justify-center shadow-amber-glow group-hover:scale-105 transition-transform">
              <Car className="w-5 h-5 text-surface-1" strokeWidth={2.5} />
            </div>
            <span className="font-display text-xl font-700 tracking-wide text-foreground">
              Drive<span className="text-amber">Easy</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = currentPath === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-amber bg-amber/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-surface-3'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-surface-3 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border py-3 space-y-1">
            {navLinks.map((link) => {
              const isActive = currentPath === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-4 py-2.5 rounded-md text-sm font-medium transition-all ${
                    isActive
                      ? 'text-amber bg-amber/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-surface-3'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}
