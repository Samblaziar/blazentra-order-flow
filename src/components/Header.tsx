import { Link, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { Search, Settings, Menu, X, Store, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import blazentraLogo from '@/assets/blazentra-logo.png';

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/order', label: 'Place Order' },
    { path: '/track', label: 'Track Order' },
    { path: '/marketplace', label: 'Shop' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3">
            <img src={blazentraLogo} alt="BLAZENTRA GROUP" className="h-10 w-10 rounded-lg object-cover" />
            <div className="hidden sm:block">
              <span className="font-bold text-lg text-foreground tracking-wide">BLAZENTRA</span>
              <span className="text-xs block text-accent font-semibold -mt-1">GROUP</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'px-4 py-2 rounded-lg font-medium text-sm transition-all',
                  location.pathname === link.path
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/track">
              <Button variant="ghost" size="icon" className="hidden sm:flex">
                <Search className="w-5 h-5" />
              </Button>
            </Link>
            
            {isLoggedIn ? (
              <>
                <Link to="/vendor">
                  <Button variant="ghost" size="icon" title="Vendor Dashboard">
                    <Store className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/admin">
                  <Button variant="ghost" size="icon" title="Admin Dashboard">
                    <Settings className="w-5 h-5" />
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/auth">
                <Button variant="ghost" size="icon" title="Login">
                  <User className="w-5 h-5" />
                </Button>
              </Link>
            )}

            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-border animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'block px-4 py-3 rounded-lg font-medium transition-all',
                  location.pathname === link.path
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to={isLoggedIn ? "/vendor" : "/auth"}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-3 rounded-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              {isLoggedIn ? 'Dashboard' : 'Login'}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}